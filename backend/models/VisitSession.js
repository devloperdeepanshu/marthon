const mongoose = require('mongoose');

const visitSessionSchema = new mongoose.Schema({
  sessionKey: {
    type: String,
    required: true,
    unique: true
  },
  visitedSite: {
    type: Boolean,
    default: false
  },
  visitedRegistration: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400 // Expire session records automatically after 24 hours
  }
});

module.exports = mongoose.model('VisitSession', visitSessionSchema);
