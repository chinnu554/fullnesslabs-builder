import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  createPortfolio,
  deleteMyPortfolio,
  getMyPortfolio,
  selectPortfolioTemplate,
  updateMyPortfolio,
} from './portfolios.service.js';

export const create = asyncHandler(async (req, res) => {
  const portfolio = await createPortfolio(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Portfolio created successfully',
    data: { portfolio },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const portfolio = await getMyPortfolio(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio retrieved successfully',
    data: { portfolio },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const portfolio = await updateMyPortfolio(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio updated successfully',
    data: { portfolio },
  });
});

export const updateTemplate = asyncHandler(async (req, res) => {
  const result = await selectPortfolioTemplate(req.user.id, req.body.templateId);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio template updated successfully',
    data: result,
  });
});

export const removeMe = asyncHandler(async (req, res) => {
  await deleteMyPortfolio(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio deleted successfully',
    data: {},
  });
});
