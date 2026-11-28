import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { getUserProfile, listUsers, updateUserProfile } from './users.service.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await getUserProfile(req.user.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'User profile retrieved successfully',
    data: { user },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'User profile updated successfully',
    data: { user },
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const result = await listUsers({ page, limit });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Users retrieved successfully',
    data: result,
  });
});
