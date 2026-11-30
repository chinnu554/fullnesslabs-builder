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

const blockSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 80 },
    type: {
      type: String,
      required: true,
      enum: [
        'section',
        'hero',
        'navbar',
        'heading',
        'text',
        'image',
        'carousel',
        'button',
        'links',
        'stats',
        'projects',
        'skills',
        'experience',
        'education',
        'socials',
        'footer',
        'divider',
      ],
    },
    colSpan: { type: Number, enum: [1, 2], default: 2 },
    hidden: { type: Boolean, default: false },
    parentId: { type: String, trim: true, default: null, maxlength: 80 },
    frame: {
      x: { type: Number, default: 0, min: 0, max: 2000 },
      y: { type: Number, default: 0, min: 0, max: 10000 },
      w: { type: Number, default: 480, min: 40, max: 1000 },
      h: { type: Number, default: 180, min: 24, max: 3000 },
      z: { type: Number, default: 1, min: 0, max: 1000 },
      locked: { type: Boolean, default: false },
    },
    props: { type: mongoose.Schema.Types.Mixed, default: {} },
    style: {
      align: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
      padding: { type: String, enum: ['sm', 'md', 'lg'], default: 'md' },
      paddingX: { type: Number, min: 0, max: 120, default: null },
      paddingY: { type: Number, min: 0, max: 120, default: null },
      marginX: { type: Number, min: 0, max: 120, default: null },
      marginY: { type: Number, min: 0, max: 120, default: null },
      variant: {
        type: String,
        enum: ['default', 'card', 'accent', 'minimal'],
        default: 'card',
      },
      radius: { type: String, enum: ['none', 'md', 'xl', '2xl'], default: 'xl' },
      opacity: { type: Number, min: 10, max: 100, default: 100 },
      backgroundColor: { type: String, trim: true, default: '', maxlength: 20 },
      textColor: { type: String, trim: true, default: '', maxlength: 20 },
      fontFamily: {
        type: String,
        enum: ['', 'sans', 'heading', 'serif', 'mono'],
        default: '',
      },
      fontWeight: {
        type: String,
        enum: ['', 'normal', 'medium', 'semibold', 'bold'],
        default: '',
      },
      italic: { type: Boolean, default: false },
      fontSize: { type: Number, min: 10, max: 96, default: null },
      slots: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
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
    blocks: {
      type: [blockSchema],
      default: [],
    },
    layoutMode: {
      type: String,
      enum: ['bento', 'canvas'],
      default: 'canvas',
    },
    canvasHeight: {
      type: Number,
      default: 1200,
      min: 600,
      max: 6000,
    },
    canvasBackgroundColor: {
      type: String,
      trim: true,
      default: '',
      maxlength: 20,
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
