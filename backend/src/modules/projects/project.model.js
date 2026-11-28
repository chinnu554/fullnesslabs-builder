import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 3000,
    },
    image: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    technologies: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    liveUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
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

projectSchema.index({ portfolioId: 1, displayOrder: 1, createdAt: 1 });

const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);

export default Project;
