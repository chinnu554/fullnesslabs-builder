import crypto from 'node:crypto';
import { getCloudinaryClient } from '../../config/cloudinary.js';
import AppError from '../../utils/AppError.js';
import Portfolio from '../portfolios/portfolio.model.js';
import Media from './media.model.js';

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function hasValidImageMagicBytes(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  switch (mimeType) {
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case 'image/gif':
      return buffer.subarray(0, 4).toString('ascii') === 'GIF8';
    case 'image/webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    default:
      return false;
  }
}

function uploadBufferToCloudinary(cloudinary, buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        return reject(error || new Error('Empty response from Cloudinary'));
      }
      return resolve(result);
    });

    stream.end(buffer);
  });
}

export async function uploadMediaImage({ userId, file, purpose = 'general' }) {
  if (!file) {
    throw new AppError('Image file is required', 400);
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
    throw new AppError('Unsupported image type. Allowed types: JPEG, PNG, WEBP, GIF', 400);
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new AppError('Image file size exceeds the 5MB limit', 413);
  }

  if (!hasValidImageMagicBytes(file.buffer, file.mimetype)) {
    throw new AppError('File content does not match a valid image format', 400);
  }

  const portfolio = await Portfolio.findOne({ userId }).select('_id').lean();
  if (!portfolio) {
    throw new AppError('Portfolio not found. Create a portfolio before uploading media.', 404);
  }

  const cloudinary = getCloudinaryClient();
  const uniqueId = crypto.randomUUID();
  const folder = `fullness-labs/portfolios/${portfolio._id.toString()}/${purpose}`;

  let uploadResult;
  try {
    uploadResult = await uploadBufferToCloudinary(cloudinary, file.buffer, {
      folder,
      public_id: uniqueId,
      resource_type: 'image',
      overwrite: false,
      unique_filename: false,
    });
  } catch {
    throw new AppError('Failed to upload image to media storage', 502);
  }

  const media = await Media.create({
    userId,
    portfolioId: portfolio._id,
    publicId: uploadResult.public_id,
    url: uploadResult.secure_url,
    purpose,
    mimeType: file.mimetype,
    bytes: uploadResult.bytes || file.size,
    width: uploadResult.width || null,
    height: uploadResult.height || null,
  });

  return media.toJSON();
}

export async function listUserMedia(userId) {
  const portfolio = await Portfolio.findOne({ userId }).select('_id').lean();
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  return Media.find({ portfolioId: portfolio._id, userId })
    .sort({ createdAt: -1 })
    .lean();
}

export async function deleteUserMedia(userId, mediaId) {
  const portfolio = await Portfolio.findOne({ userId }).select('_id').lean();
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const media = await Media.findOne({
    _id: mediaId,
    userId,
    portfolioId: portfolio._id,
  });

  if (!media) {
    throw new AppError('Media asset not found', 404);
  }

  const cloudinary = getCloudinaryClient();
  try {
    await cloudinary.uploader.destroy(media.publicId, { resource_type: 'image' });
  } catch {
    throw new AppError('Failed to delete image from media storage', 502);
  }

  await Media.deleteOne({ _id: media._id });
}
