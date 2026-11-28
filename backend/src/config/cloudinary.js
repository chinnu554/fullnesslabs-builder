import { v2 as cloudinary } from 'cloudinary';
import env from './environment.js';
import AppError from '../utils/AppError.js';

export function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return true;
}

export function getCloudinaryClient() {
  if (!isCloudinaryConfigured()) {
    throw new AppError('Media storage service is not configured', 503);
  }
  configureCloudinary();
  return cloudinary;
}

configureCloudinary();

export default cloudinary;
