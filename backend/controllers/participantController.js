const Participant = require('../models/Participant');
const Analytics = require('../models/Analytics');
const { ensureDefaultEvent, ensureDefaultAnalytics } = require('../utils/ensureDefaults');
const { validateParticipantPayload } = require('../utils/validators');

const getDateKey = (date = new Date()) => date.toISOString().slice(0, 10);

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const recordSubmissionMetric = async () => {
  const analytics = await ensureDefaultAnalytics();
  const todayKey = getDateKey();

  const existingDay = analytics.dailyStats.find((d) => d.date === todayKey);
  if (existingDay) {
    existingDay.submissions += 1;
  } else {
    analytics.dailyStats.push({
      date: todayKey,
      visits: 0,
      registrationVisits: 0,
      submissions: 1
    });
    if (analytics.dailyStats.length > 90) {
      analytics.dailyStats = analytics.dailyStats.slice(-90);
    }
  }

  analytics.successfulSubmissions += 1;
  analytics.visitTimestamps.push({ type: 'submission', timestamp: new Date() });
  if (analytics.visitTimestamps.length > 500) {
    analytics.visitTimestamps = analytics.visitTimestamps.slice(-500);
  }

  await analytics.save();
};

const registerParticipant = async (req, res, next) => {
  try {
    const event = await ensureDefaultEvent();

    if (event.status !== 'Registration Open') {
      return res.status(403).json({
        success: false,
        message: `Registration is currently not open (Event status: ${event.status}).`
      });
    }

    const { isValid, errors, cleanedData } = validateParticipantPayload(req.body, event);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please review the highlighted fields and fix the validation errors.',
        errors
      });
    }

    if (!event.registrationSettings?.allowDuplicateMobile) {
      const existing = await Participant.findOne({ mobile: cleanedData.mobile }).lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'A registration with this mobile number has already been submitted.'
        });
      }
    }

    const participant = await Participant.create(cleanedData);

    await recordSubmissionMetric();

    // Intentionally NO participant/registration/serial number returned.
    res.status(201).json({
      success: true,
      message: 'Your registration has been submitted successfully!',
      registration: {
        fullName: participant.fullName,
        gender: participant.gender,
        category: participant.category,
        city: participant.city,
        submittedAt: participant.createdAt
      },
      eventSummary: {
        eventName: event.eventName,
        tagline: event.tagline,
        displayDate: event.displayDate,
        displayTime: event.displayTime,
        venue: event.venue,
        startingPoint: event.startingPoint,
        endingPoint: event.endingPoint
      }
    });
  } catch (error) {
    next(error);
  }
};

const getParticipants = async (req, res, next) => {
  try {
    const {
      search = '',
      gender = '',
      category = '',
      date = '',
      startDate = '',
      endDate = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = '1',
      limit = '15',
      all = 'false'
    } = req.query;

    const filter = {};

    if (search && String(search).trim()) {
      const safeRegex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ fullName: safeRegex }, { mobile: safeRegex }, { city: safeRegex }];
    }

    if (gender && ['Male', 'Female', 'Other'].includes(gender)) {
      filter.gender = gender;
    }

    if (category && String(category).trim()) {
      filter.category = String(category).trim();
    }

    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      if (!Number.isNaN(start.getTime())) {
        filter.createdAt = { $gte: start, $lte: end };
      }
    } else if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        const s = new Date(`${startDate}T00:00:00.000Z`);
        if (!Number.isNaN(s.getTime())) filter.createdAt.$gte = s;
      }
      if (endDate) {
        const e = new Date(`${endDate}T23:59:59.999Z`);
        if (!Number.isNaN(e.getTime())) filter.createdAt.$lte = e;
      }
      if (Object.keys(filter.createdAt).length === 0) delete filter.createdAt;
    }

    const allowedSortFields = ['createdAt', 'fullName', 'age', 'city', 'gender', 'category'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const order = sortOrder === 'asc' ? 1 : -1;
    const sortObj = { [sortField]: order };

    const total = await Participant.countDocuments(filter);

    if (all === 'true') {
      const participants = await Participant.find(filter).sort(sortObj).lean();
      return res.json({
        success: true,
        participants,
        pagination: {
          total,
          page: 1,
          limit: total || 1,
          totalPages: 1
        }
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const participants = await Participant.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean();

    res.json({
      success: true,
      participants,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getParticipantById = async (req, res, next) => {
  try {
    const participant = await Participant.findById(req.params.id).lean();
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'Participant record not found.'
      });
    }

    res.json({
      success: true,
      participant
    });
  } catch (error) {
    next(error);
  }
};

const updateParticipant = async (req, res, next) => {
  try {
    const existing = await Participant.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Participant record not found.'
      });
    }

    const event = await ensureDefaultEvent();
    const { isValid, errors, cleanedData } = validateParticipantPayload(req.body, event, {
      isAdminUpdate: true
    });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check the fields.',
        errors
      });
    }

    if (!event.registrationSettings?.allowDuplicateMobile && cleanedData.mobile !== existing.mobile) {
      const conflict = await Participant.findOne({
        mobile: cleanedData.mobile,
        _id: { $ne: existing._id }
      }).lean();
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: 'Another participant is already registered with this mobile number.'
        });
      }
    }

    Object.assign(existing, cleanedData);
    await existing.save();

    res.json({
      success: true,
      message: 'Participant details updated successfully.',
      participant: existing
    });
  } catch (error) {
    next(error);
  }
};

const deleteParticipant = async (req, res, next) => {
  try {
    const participant = await Participant.findByIdAndDelete(req.params.id);
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'Participant record not found.'
      });
    }

    res.json({
      success: true,
      message: 'Participant record deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerParticipant,
  getParticipants,
  getParticipantById,
  updateParticipant,
  deleteParticipant
};
