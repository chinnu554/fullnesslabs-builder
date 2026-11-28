import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Template name is required'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: [true, 'Template slug is required'],
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    thumbnail: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    category: {
      type: String,
      trim: true,
      default: 'general',
      maxlength: 60,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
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

templateSchema.index({ slug: 1 }, { unique: true });

const Template = mongoose.models.Template || mongoose.model('Template', templateSchema);

export default Template;
