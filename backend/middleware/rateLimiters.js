const rateLimit = require('express-rate-limit');

const createLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message
    }
  });

const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests from this IP. Please try again shortly.'
});

const registrationLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many registration attempts from this device. Please wait a few minutes and try again.'
});

const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please wait 15 minutes before trying again.'
});

const analyticsLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: 'Rate limit reached for analytics.'
});

module.exports = {
  apiLimiter,
  registrationLimiter,
  loginLimiter,
  analyticsLimiter
};
