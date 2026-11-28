import AppError from '../../utils/AppError.js';
import Portfolio from '../portfolios/portfolio.model.js';
import Analytics from './analytics.model.js';

const BOT_USER_AGENT_REGEX =
  /(bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|slackbot|discordbot|linkedinbot|twitterbot|applebot|headlesschrome|puppeteer|playwright|lighthouse|pagespeed|curl|wget|python-requests|httpx)/i;

function getUtcDayStart(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function normalizeReferrer(rawReferrer) {
  if (!rawReferrer || typeof rawReferrer !== 'string') {
    return 'direct';
  }

  try {
    const parsed = new URL(rawReferrer);
    return parsed.hostname.toLowerCase().slice(0, 255) || 'direct';
  } catch {
    return 'direct';
  }
}

export function isBotUserAgent(userAgent) {
  if (!userAgent || typeof userAgent !== 'string') {
    return false;
  }
  return BOT_USER_AGENT_REGEX.test(userAgent);
}

export async function recordPortfolioView({
  portfolio,
  viewerUserId = null,
  userAgent = '',
  referrerHeader = '',
}) {
  if (!portfolio || !portfolio._id) {
    return false;
  }

  // Prevent authenticated owner previews from inflating public analytics
  if (viewerUserId && portfolio.userId && portfolio.userId.toString() === String(viewerUserId)) {
    return false;
  }

  if (isBotUserAgent(userAgent)) {
    return false;
  }

  const today = getUtcDayStart();
  const referrer = normalizeReferrer(referrerHeader);

  await Analytics.findOneAndUpdate(
    {
      portfolioId: portfolio._id,
      date: today,
      referrer,
    },
    {
      $inc: { views: 1 },
    },
    {
      upsert: true,
      new: true,
    }
  );

  return true;
}

export async function getPortfolioAnalytics(userId, days = 30) {
  const portfolio = await Portfolio.findOne({ userId }).select('_id username status').lean();
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const startDate = getUtcDayStart(new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000));

  const records = await Analytics.find({
    portfolioId: portfolio._id,
    date: { $gte: startDate },
  })
    .sort({ date: -1, views: -1 })
    .select('date views referrer')
    .lean();

  return {
    portfolioId: portfolio._id.toString(),
    username: portfolio.username,
    days,
    records,
  };
}

export async function getPortfolioAnalyticsOverview(userId) {
  const portfolio = await Portfolio.findOne({ userId })
    .select('_id username status publishedAt')
    .lean();

  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const now = new Date();
  const last7DaysStart = getUtcDayStart(new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000));
  const last30DaysStart = getUtcDayStart(new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000));

  const [totalsAgg, last7Agg, last30Agg, topReferrers] = await Promise.all([
    Analytics.aggregate([
      { $match: { portfolioId: portfolio._id } },
      { $group: { _id: null, totalViews: { $sum: '$views' } } },
    ]),
    Analytics.aggregate([
      { $match: { portfolioId: portfolio._id, date: { $gte: last7DaysStart } } },
      { $group: { _id: null, views: { $sum: '$views' } } },
    ]),
    Analytics.aggregate([
      { $match: { portfolioId: portfolio._id, date: { $gte: last30DaysStart } } },
      { $group: { _id: null, views: { $sum: '$views' } } },
    ]),
    Analytics.aggregate([
      { $match: { portfolioId: portfolio._id, date: { $gte: last30DaysStart } } },
      { $group: { _id: '$referrer', views: { $sum: '$views' } } },
      { $sort: { views: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, referrer: '$_id', views: 1 } },
    ]),
  ]);

  return {
    portfolioId: portfolio._id.toString(),
    username: portfolio.username,
    status: portfolio.status,
    publishedAt: portfolio.publishedAt,
    totalViews: totalsAgg[0]?.totalViews || 0,
    viewsLast7Days: last7Agg[0]?.views || 0,
    viewsLast30Days: last30Agg[0]?.views || 0,
    topReferrers,
  };
}
