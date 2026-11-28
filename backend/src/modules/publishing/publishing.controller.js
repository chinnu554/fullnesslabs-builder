import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { recordPortfolioView } from '../analytics/analytics.service.js';
import {
  getPublicPortfolioPayload,
  getPublishedPortfolioByUsername,
  getPublishingStatus,
  publishPortfolio,
  unpublishPortfolio,
} from './publishing.service.js';

export const publish = asyncHandler(async (req, res) => {
  const data = await publishPortfolio(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio published successfully',
    data,
  });
});

export const unpublish = asyncHandler(async (req, res) => {
  const data = await unpublishPortfolio(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Portfolio unpublished successfully',
    data,
  });
});

export const status = asyncHandler(async (req, res) => {
  const data = await getPublishingStatus(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Publishing status retrieved successfully',
    data,
  });
});

export const getPublicPortfolio = asyncHandler(async (req, res) => {
  const data = await getPublicPortfolioPayload(req.portfolio);

  await recordPortfolioView({
    portfolio: req.portfolio,
    viewerUserId: req.user?.id || null,
    userAgent: req.get('user-agent') || '',
    referrerHeader: req.get('referer') || req.get('referrer') || '',
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Published portfolio retrieved successfully',
    data: { portfolio: data },
  });
});

export const getPublicPortfolioByUsername = asyncHandler(async (req, res) => {
  const portfolio = await getPublishedPortfolioByUsername(req.params.username);
  const data = await getPublicPortfolioPayload(portfolio);

  await recordPortfolioView({
    portfolio,
    viewerUserId: req.user?.id || null,
    userAgent: req.get('user-agent') || '',
    referrerHeader: req.get('referer') || req.get('referrer') || '',
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Published portfolio retrieved successfully',
    data: { portfolio: data },
  });
});
