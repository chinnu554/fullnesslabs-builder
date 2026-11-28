import mongoose from 'mongoose';
import {
  PORTFOLIO_STATUS,
  RESERVED_USERNAMES,
  USERNAME_REGEX,
} from '../../config/constants.js';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: 60,
    },
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    degree: { type: String, required: true, trim: true, maxlength: 160 },
    fieldOfStudy: { type: String, trim: true, default: '', maxlength: 160 },
    startYear: { type: String, trim: true, default: '', maxlength: 20 },
    endYear: { type: String, trim: true, default: '', maxlength: 20 },
    description: { type: String, trim: true, default: '', maxlength: 1500 },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 160 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 160 },
    employmentType: { type: String, trim: true, default: 'Full-time', maxlength: 60 },
    startDate: { type: String, trim: true, default: '', maxlength: 40 },
    endDate: { type: String, trim: true, default: '', maxlength: 40 },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
  },
  { _id: false }
);

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      lowercase: true,
      trim: true,
      validate: [
        {
          validator: (val) => USERNAME_REGEX.test(val) && !val.includes('--'),
          message:
            'Username must be 3-30 lowercase alphanumeric characters or single hyphens, and cannot start or end with a hyphen',
        },
        {
          validator: (val) => !RESERVED_USERNAMES.includes(val),
          message: 'This username is reserved',
        },
      ],
    },
    status: {
      type: String,
      enum: Object.values(PORTFOLIO_STATUS),
      default: PORTFOLIO_STATUS.DRAFT,
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template',
      default: null,
    },
    personalInfo: {
      name: { type: String, trim: true, default: '', maxlength: 120 },
      occupation: { type: String, trim: true, default: '', maxlength: 120 },
      bio: { type: String, trim: true, default: '', maxlength: 2000 },
      profileImage: { type: String, trim: true, default: '', maxlength: 1000 },
      location: { type: String, trim: true, default: '', maxlength: 120 },
      email: { type: String, trim: true, lowercase: true, default: '', maxlength: 254 },
      skills: {
        type: [skillSchema],
        default: [],
      },
    },
    socialLinks: {
      github: { type: String, trim: true, default: '', maxlength: 500 },
      linkedin: { type: String, trim: true, default: '', maxlength: 500 },
      instagram: { type: String, trim: true, default: '', maxlength: 500 },
      twitter: { type: String, trim: true, default: '', maxlength: 500 },
      website: { type: String, trim: true, default: '', maxlength: 500 },
    },
    seo: {
      title: { type: String, trim: true, default: '', maxlength: 120 },
      description: { type: String, trim: true, default: '', maxlength: 320 },
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    experience: {
      type: [experienceSchema],
      default: [],
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

portfolioSchema.index({ userId: 1 }, { unique: true });
portfolioSchema.index({ username: 1 }, { unique: true });
portfolioSchema.index({ username: 1, status: 1 });

const Portfolio = mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema);

export default Portfolio;
