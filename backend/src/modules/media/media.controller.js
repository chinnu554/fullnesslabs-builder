import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  deleteUserMedia,
  listUserMedia,
  uploadMediaImage,
} from './media.service.js';

export const uploadImage = asyncHandler(async (req, res) => {
  const media = await uploadMediaImage({
    userId: req.user.id,
    file: req.file,
    purpose: req.body?.purpose || 'general',
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Image uploaded successfully',
    data: { media },
  });
});

export const getMyMedia = asyncHandler(async (req, res) => {
  const media = await listUserMedia(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Media assets retrieved successfully',
    data: { media },
  });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  await deleteUserMedia(req.user.id, req.params.mediaId);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Image deleted successfully',
    data: {},
  });
});
