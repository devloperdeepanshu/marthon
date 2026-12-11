const mongoose = require('mongoose');

const dailyStatSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // YYYY-MM-DD
    visits: { type: Number, default: 0 },
    registrationVisits: { type: Number, default: 0 },
    submissions: { type: Number, default: 0 }
  },
  { _id: false }
);

const visitTimestampSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['site', 'registration', 'submission'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const analyticsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true
    },
    totalVisits: {
      type: Number,
      default: 0
    },
    registrationPageVisits: {
      type: Number,
      default: 0
    },
    successfulSubmissions: {
      type: Number,
      default: 0
    },
    dailyStats: {
      type: [dailyStatSchema],
      default: []
    },
    visitTimestamps: {
      type: [visitTimestampSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Analytics', analyticsSchema);
