const Event = require('../models/Event');
const Analytics = require('../models/Analytics');
const Admin = require('../models/Admin');

const ensureDefaultEvent = async () => {
  let event = await Event.findOne({ key: 'primary' });
  if (!event) {
    event = await Event.create({ key: 'primary' });
  }
  return event;
};

const ensureDefaultAnalytics = async () => {
  let analytics = await Analytics.findOne({ key: 'global' });
  if (!analytics) {
    analytics = await Analytics.create({ key: 'global' });
  }
  return analytics;
};

const ensureDefaultAdmin = async () => {
  const count = await Admin.countDocuments();
  if (count === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const passwordHash = await Admin.hashPassword(process.env.ADMIN_PASSWORD);
    await Admin.create({
      name: process.env.ADMIN_NAME || 'Event Administrator',
      email: process.env.ADMIN_EMAIL.toLowerCase().trim(),
      passwordHash
    });
    console.log(`Initial admin account created for ${process.env.ADMIN_EMAIL}`);
  }
};

module.exports = {
  ensureDefaultEvent,
  ensureDefaultAnalytics,
  ensureDefaultAdmin
};
