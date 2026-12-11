const Participant = require('../models/Participant');
const VisitSession = require('../models/VisitSession');
const { ensureDefaultAnalytics, ensureDefaultEvent } = require('../utils/ensureDefaults');

const getDateKey = (date = new Date()) => date.toISOString().slice(0, 10);

const trackVisit = async (req, res, next) => {
  try {
    const { type = 'site', sessionId = '' } = req.body || {};
    if (!['site', 'registration'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid visit type.'
      });
    }

    const cleanSession = String(sessionId || '').trim().slice(0, 80);
    if (!cleanSession) {
      return res.status(400).json({
        success: false,
        message: 'Session identifier is required.'
      });
    }

    const todayKey = getDateKey();
    const sessionKey = `${todayKey}:${cleanSession}`;

    let session = await VisitSession.findOne({ sessionKey });
    if (!session) {
      session = await VisitSession.create({
        sessionKey,
        visitedSite: false,
        visitedRegistration: false
      });
    }

    let incrementSite = false;
    let incrementReg = false;

    if (type === 'site' && !session.visitedSite) {
      session.visitedSite = true;
      incrementSite = true;
    } else if (type === 'registration') {
      if (!session.visitedSite) {
        session.visitedSite = true;
        incrementSite = true;
      }
      if (!session.visitedRegistration) {
        session.visitedRegistration = true;
        incrementReg = true;
      }
    }

    if (incrementSite || incrementReg) {
      await session.save();
      const analytics = await ensureDefaultAnalytics();

      let dayBucket = analytics.dailyStats.find((d) => d.date === todayKey);
      if (!dayBucket) {
        analytics.dailyStats.push({
          date: todayKey,
          visits: 0,
          registrationVisits: 0,
          submissions: 0
        });
        if (analytics.dailyStats.length > 90) {
          analytics.dailyStats = analytics.dailyStats.slice(-90);
        }
        dayBucket = analytics.dailyStats[analytics.dailyStats.length - 1];
      }

      if (incrementSite) {
        analytics.totalVisits += 1;
        dayBucket.visits += 1;
        analytics.visitTimestamps.push({ type: 'site', timestamp: new Date() });
      }
      if (incrementReg) {
        analytics.registrationPageVisits += 1;
        dayBucket.registrationVisits += 1;
        analytics.visitTimestamps.push({ type: 'registration', timestamp: new Date() });
      }

      if (analytics.visitTimestamps.length > 500) {
        analytics.visitTimestamps = analytics.visitTimestamps.slice(-500);
      }

      await analytics.save();
    }

    res.json({
      success: true,
      counted: incrementSite || incrementReg
    });
  } catch (error) {
    // Gracefully handle duplicate session race conditions
    if (error.code === 11000) {
      return res.json({ success: true, counted: false });
    }
    next(error);
  }
};

const getPublicVisitCount = async (req, res, next) => {
  try {
    const analytics = await ensureDefaultAnalytics();
    res.json({
      success: true,
      totalVisits: analytics.totalVisits
    });
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const [analytics, event] = await Promise.all([
      ensureDefaultAnalytics(),
      ensureDefaultEvent()
    ]);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalRegistrations,
      todayRegistrations,
      genderAgg,
      categoryAgg,
      dailyRegAgg,
      topCitiesAgg,
      recentRegistrations
    ] = await Promise.all([
      Participant.countDocuments(),
      Participant.countDocuments({ createdAt: { $gte: todayStart } }),
      Participant.aggregate([
        { $group: { _id: '$gender', count: { $sum: 1 } } }
      ]),
      Participant.aggregate([
        { $match: { category: { $ne: '' } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Participant.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Participant.aggregate([
        { $match: { city: { $ne: '' } } },
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 }
      ]),
      Participant.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('fullName gender city category createdAt')
        .lean()
    ]);

    const genderCounts = { Male: 0, Female: 0, Other: 0 };
    genderAgg.forEach((item) => {
      if (item._id && genderCounts[item._id] !== undefined) {
        genderCounts[item._id] = item.count;
      }
    });

    // Merge event categories with actual counts so configured categories with 0 still appear
    const categoryMap = new Map();
    if (Array.isArray(event.categories)) {
      event.categories.forEach((cat) => {
        if (cat.name) categoryMap.set(cat.name, 0);
      });
    }
    categoryAgg.forEach((item) => {
      if (item._id) {
        categoryMap.set(item._id, item.count);
      }
    });
    const categoryStats = Array.from(categoryMap.entries()).map(([name, count]) => ({
      name,
      count
    }));

    // Build continuous 14-day series combining visits + registrations
    const regByDay = new Map(dailyRegAgg.map((d) => [d._id, d.count]));
    const analyticsByDay = new Map(
      (analytics.dailyStats || []).map((d) => [d.date, d])
    );

    const trendSeries = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = getDateKey(d);
      const aDay = analyticsByDay.get(dateKey);
      trendSeries.push({
        date: dateKey,
        label: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        registrations: regByDay.get(dateKey) || 0,
        visits: aDay?.visits || 0,
        registrationVisits: aDay?.registrationVisits || 0
      });
    }

    const conversionRate =
      analytics.registrationPageVisits > 0
        ? Number(
            ((analytics.successfulSubmissions / analytics.registrationPageVisits) * 100).toFixed(1)
          )
        : 0;

    res.json({
      success: true,
      stats: {
        totalRegistrations,
        todayRegistrations,
        maleCount: genderCounts.Male,
        femaleCount: genderCounts.Female,
        otherCount: genderCounts.Other,
        categoryStats,
        topCities: topCitiesAgg.map((c) => ({ city: c._id, count: c.count })),
        recentRegistrations,
        trendSeries,
        visitorAnalytics: {
          totalVisits: analytics.totalVisits,
          registrationPageVisits: analytics.registrationPageVisits,
          successfulSubmissions: analytics.successfulSubmissions,
          conversionRate
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  trackVisit,
  getPublicVisitCount,
  getDashboardStats
};
