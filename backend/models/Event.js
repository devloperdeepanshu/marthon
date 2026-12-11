const mongoose = require('mongoose');

const fieldConfigSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    required: { type: Boolean, default: true },
    label: { type: String, trim: true }
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true
    },
    eventName: {
      type: String,
      required: true,
      trim: true,
      default: 'MARATHON'
    },
    collaborators: {
      introLabel: { type: String, default: 'COLLABORATING TO BRING YOU' },
      primaryName: { type: String, default: 'weserveas.oneee' },
      primaryTagline: { type: String, default: 'for you. for all of us.' },
      secondaryName: { type: String, default: 'Hopesforall' },
      secondaryTagline: { type: String, default: 'together for a better tomorrow' }
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Run for a Cause, Run for a Better Tomorrow'
    },
    bottomBannerText: {
      type: String,
      trim: true,
      default: "LET'S RUN TOGETHER FOR A HEALTHIER, HAPPIER AND KINDER COMMUNITY"
    },
    description: {
      type: String,
      trim: true,
      default:
        'weserveas.oneee and Hopesforall are collaborating to bring our community together for an inspiring morning run. Lace up your shoes and join neighbors, students, families, and fitness enthusiasts as we run from HaU GT No. 4 to Mahavir Stadium in support of a healthier, happier, and kinder community.'
    },
    purpose: {
      type: String,
      trim: true,
      default:
        'Designed to promote physical wellness, civic unity, and purposeful community action, this marathon welcomes runners of every pace—whether you sprint for the podium or jog to support the cause.'
    },
    eventDate: {
      type: Date,
      default: () => new Date('2026-12-20T05:30:00+05:30')
    },
    displayDate: {
      type: String,
      trim: true,
      default: '20 DEC'
    },
    displayTime: {
      type: String,
      trim: true,
      default: '5:30 AM'
    },
    venue: {
      type: String,
      trim: true,
      default: 'Starting Point: HaU GT No. 4 → Mahavir Stadium'
    },
    startingPoint: {
      type: String,
      trim: true,
      default: 'HaU GT No. 4'
    },
    endingPoint: {
      type: String,
      trim: true,
      default: 'Mahavir Stadium'
    },
    city: {
      type: String,
      trim: true,
      default: 'Hisar'
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Registration Open', 'Registration Closed', 'Completed'],
      default: 'Registration Open'
    },
    highlights: {
      type: [
        {
          title: { type: String, required: true, trim: true },
          description: { type: String, trim: true, default: '' },
          icon: { type: String, trim: true, default: 'award' }
        }
      ],
      default: [
        {
          title: 'Participation Certificate for Everyone',
          description: 'Every registered runner receives an official participation certificate recognizing their contribution.',
          icon: 'certificate'
        },
        {
          title: 'Top 3 Winners will get Medals',
          description: 'Podium finishers will be honored with commemorative marathon medals at Mahavir Stadium.',
          icon: 'medal'
        },
        {
          title: 'Refreshments for Everyone',
          description: 'Hydration stations and healthy post-run refreshments provided for all participants.',
          icon: 'refreshments'
        }
      ]
    },
    esteemedGuests: {
      type: [
        {
          name: { type: String, required: true, trim: true },
          designation: { type: String, trim: true, default: '' }
        }
      ],
      default: [
        { name: 'Mohit Arora', designation: 'Advocate' },
        { name: 'Mrs. Nishi Bhatnagar', designation: 'Palladium Principal' },
        { name: 'Mrs. Ritu Anchal', designation: "Principal of St. Joseph's" }
      ]
    },
    // Empty by default because the official poster does not list distance categories.
    // Admin can add/remove categories anytime from Event Management.
    categories: {
      type: [
        {
          name: { type: String, required: true, trim: true },
          distance: { type: String, trim: true, default: '' },
          description: { type: String, trim: true, default: '' }
        }
      ],
      default: []
    },
    registrationSettings: {
      allowDuplicateMobile: { type: Boolean, default: false },
      termsText: {
        type: String,
        default:
          'I hereby declare that I am medically fit to participate in the marathon event organized by weserveas.oneee and Hopesforall. I agree to follow all event safety instructions, marshal directions, and route guidelines, and understand that participation is voluntary.'
      },
      fields: {
        fullName: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Full Name' }) },
        fatherName: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: "Father's Name" }) },
        dateOfBirth: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Date of Birth' }) },
        gender: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Gender' }) },
        mobile: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Mobile Number' }) },
        email: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Email Address' }) },
        address: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Full Address' }) },
        city: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'City' }) },
        state: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'State' }) },
        pinCode: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'PIN Code' }) },
        category: { type: fieldConfigSchema, default: () => ({ enabled: true, required: true, label: 'Marathon Category' }) },
        emergencyContact: {
          type: fieldConfigSchema,
          default: () => ({ enabled: true, required: true, label: 'Emergency Contact Number' })
        },
        additionalInfo: {
          type: fieldConfigSchema,
          default: () => ({ enabled: true, required: false, label: 'Additional Information (Optional)' })
        }
      }
    },
    posterImage: {
      type: String,
      trim: true,
      default: '/uploads/official-poster.jpg'
    },
    bannerImage: {
      type: String,
      trim: true,
      default: ''
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: ''
    },
    contactEmail: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Event', eventSchema);
