const { ensureDefaultEvent } = require('../utils/ensureDefaults');

const getPublicEvent = async (req, res, next) => {
  try {
    const event = await ensureDefaultEvent();
    res.json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await ensureDefaultEvent();
    const allowedFields = [
      'eventName',
      'collaborators',
      'tagline',
      'bottomBannerText',
      'description',
      'purpose',
      'eventDate',
      'displayDate',
      'displayTime',
      'venue',
      'startingPoint',
      'endingPoint',
      'city',
      'status',
      'highlights',
      'esteemedGuests',
      'categories',
      'registrationSettings',
      'posterImage',
      'bannerImage',
      'whatsappNumber',
      'contactEmail'
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    await event.save();

    res.json({
      success: true,
      message: 'Event settings updated successfully.',
      event
    });
  } catch (error) {
    next(error);
  }
};

const uploadEventImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image file to upload.'
      });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const targetField = req.body.targetField;

    if (targetField === 'posterImage' || targetField === 'bannerImage') {
      const event = await ensureDefaultEvent();
      event[targetField] = imageUrl;
      await event.save();
    }

    res.json({
      success: true,
      message: 'Image uploaded successfully.',
      imageUrl
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicEvent,
  updateEvent,
  uploadEventImage
};
