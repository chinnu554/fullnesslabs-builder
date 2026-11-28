import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    referrer: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'direct',
      maxlength: 255,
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

analyticsSchema.index({ portfolioId: 1, date: 1, referrer: 1 }, { unique: true });

const Analytics = mongoose.models.Analytics || mongoose.model('Analytics', analyticsSchema);

export default Analytics;
