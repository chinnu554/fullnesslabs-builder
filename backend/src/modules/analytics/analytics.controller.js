import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  getPortfolioAnalytics,
  getPortfolioAnalyticsOverview,
} from './analytics.service.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const days = req.query.days ?? 30;
  const data = await getPortfolioAnalytics(req.user.id, days);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio analytics retrieved successfully',
    data,
  });
});

export const getOverview = asyncHandler(async (req, res) => {
  const data = await getPortfolioAnalyticsOverview(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio analytics overview retrieved successfully',
    data,
  });
});
