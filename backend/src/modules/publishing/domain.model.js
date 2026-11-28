import mongoose from 'mongoose';
import { DOMAIN_TYPES } from '../../config/constants.js';

const domainSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      index: true,
    },
    hostname: {
      type: String,
      required: [true, 'Hostname is required'],
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(DOMAIN_TYPES),
      default: DOMAIN_TYPES.SUBDOMAIN,
    },
    verified: {
      type: Boolean,
      default: false,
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

domainSchema.index({ hostname: 1 }, { unique: true });
domainSchema.index({ portfolioId: 1, type: 1 });

const Domain = mongoose.models.Domain || mongoose.model('Domain', domainSchema);

export default Domain;
