const mongoose = require('mongoose');

// Intentionally contains NO participant number, registration number, serial number, or token ID fields.
const participantSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name cannot exceed 120 characters']
    },
    fatherName: {
      type: String,
      trim: true,
      maxlength: [120, "Father's name cannot exceed 120 characters"],
      default: ''
    },
    dateOfBirth: {
      type: Date
    },
    age: {
      type: Number,
      min: [5, 'Minimum age is 5 years'],
      max: [110, 'Please enter a valid age']
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: [true, 'Gender is required']
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters'],
      default: ''
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters'],
      default: ''
    },
    state: {
      type: String,
      trim: true,
      maxlength: [100, 'State cannot exceed 100 characters'],
      default: ''
    },
    pinCode: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      trim: true,
      default: ''
    },
    emergencyContact: {
      type: String,
      trim: true,
      default: ''
    },
    additionalInfo: {
      type: String,
      trim: true,
      maxlength: [500, 'Additional information cannot exceed 500 characters'],
      default: ''
    },
    termsAccepted: {
      type: Boolean,
      required: [true, 'You must accept the event terms and conditions'],
      validate: {
        validator: (val) => val === true,
        message: 'You must accept the event terms and conditions'
      }
    }
  },
  {
    timestamps: true
  }
);

participantSchema.index({ mobile: 1 });
participantSchema.index({ createdAt: -1 });
participantSchema.index({ gender: 1 });
participantSchema.index({ category: 1 });
participantSchema.index({ fullName: 'text', mobile: 'text', city: 'text' });

module.exports = mongoose.model('Participant', participantSchema);
