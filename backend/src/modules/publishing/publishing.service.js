import env from '../../config/environment.js';
import {
  DOMAIN_TYPES,
  PORTFOLIO_STATUS,
  RESERVED_USERNAMES,
  USERNAME_REGEX,
} from '../../config/constants.js';
import AppError from '../../utils/AppError.js';
import { getCache, invalidatePortfolioCache, setCache } from '../../utils/cache.js';
import Portfolio from '../portfolios/portfolio.model.js';
import Project from '../projects/project.model.js';
import Template from '../templates/template.model.js';
import Domain from './domain.model.js';

function buildPortfolioUrl(username) {
  return `https://${username}.${env.MAIN_DOMAIN}`;
}

function getMissingPublishRequirements(portfolio, template) {
  const missing = [];

  if (
    !portfolio.username ||
    !USERNAME_REGEX.test(portfolio.username) ||
    portfolio.username.includes('--') ||
    RESERVED_USERNAMES.includes(portfolio.username)
  ) {
    missing.push('Valid non-reserved username is required');
  }

  if (!portfolio.personalInfo?.name || portfolio.personalInfo.name.trim().length < 2) {
    missing.push('Personal info name (at least 2 characters) is required');
  }

  if (!portfolio.templateId || !template || !template.isActive) {
    missing.push('An active template must be selected');
  }

  return missing;
}

export async function publishPortfolio(userId) {
  const portfolio = await Portfolio.findOne({ userId });
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const template = portfolio.templateId
    ? await Template.findById(portfolio.templateId).lean()
    : null;

  const missing = getMissingPublishRequirements(portfolio, template);
  if (missing.length > 0) {
    throw new AppError(
      'Portfolio is missing required information for publishing',
      400,
      missing.map((message) => ({ field: 'portfolio', message }))
    );
  }

  const hostname = `${portfolio.username}.${env.MAIN_DOMAIN}`;
  await Domain.findOneAndUpdate(
    { portfolioId: portfolio._id, type: DOMAIN_TYPES.SUBDOMAIN },
    {
      portfolioId: portfolio._id,
      hostname,
      type: DOMAIN_TYPES.SUBDOMAIN,
      verified: true,
    },
    { upsert: true, new: true }
  );

  portfolio.status = PORTFOLIO_STATUS.PUBLISHED;
  portfolio.publishedAt = new Date();
  await portfolio.save();

  invalidatePortfolioCache(portfolio.username);

  return {
    username: portfolio.username,
    url: buildPortfolioUrl(portfolio.username),
    status: portfolio.status,
    publishedAt: portfolio.publishedAt,
  };
}

export async function unpublishPortfolio(userId) {
  const portfolio = await Portfolio.findOne({ userId });
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  portfolio.status = PORTFOLIO_STATUS.UNPUBLISHED;
  await portfolio.save();

  invalidatePortfolioCache(portfolio.username);

  return {
    username: portfolio.username,
    url: buildPortfolioUrl(portfolio.username),
    status: portfolio.status,
  };
}

export async function getPublishingStatus(userId) {
  const portfolio = await Portfolio.findOne({ userId }).lean();
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const template = portfolio.templateId
    ? await Template.findById(portfolio.templateId).lean()
    : null;

  const missingRequirements = getMissingPublishRequirements(portfolio, template);

  return {
    username: portfolio.username,
    url: buildPortfolioUrl(portfolio.username),
    status: portfolio.status,
    publishedAt: portfolio.publishedAt,
    isReadyToPublish: missingRequirements.length === 0,
    missingRequirements,
  };
}

export async function getPublishedPortfolioByUsername(username) {
  const normalized = String(username || '').trim().toLowerCase();
  const cacheKey = `tenant:${normalized}`;
  let portfolio = getCache(cacheKey);

  if (!portfolio) {
    portfolio = await Portfolio.findOne({
      username: normalized,
      status: PORTFOLIO_STATUS.PUBLISHED,
    })
      .populate('templateId', 'name slug description thumbnail category isActive')
      .lean();

    if (portfolio) {
      setCache(cacheKey, portfolio);
    }
  }

  if (!portfolio || portfolio.status !== PORTFOLIO_STATUS.PUBLISHED) {
    throw new AppError('Portfolio not found', 404);
  }

  return portfolio;
}

export async function getPublicPortfolioPayload(portfolio) {
  const projects = await Project.find({ portfolioId: portfolio._id })
    .sort({ displayOrder: 1, createdAt: 1 })
    .select('title description image technologies githubUrl liveUrl displayOrder createdAt')
    .lean();

  return {
    username: portfolio.username,
    url: buildPortfolioUrl(portfolio.username),
    template: portfolio.templateId || null,
    personalInfo: portfolio.personalInfo || {},
    socialLinks: portfolio.socialLinks || {},
    seo: portfolio.seo || {},
    education: portfolio.education || [],
    experience: portfolio.experience || [],
    blocks: portfolio.blocks || [],
    layoutMode: portfolio.layoutMode || 'canvas',
    canvasHeight: portfolio.canvasHeight || 1200,
    canvasBackgroundColor: portfolio.canvasBackgroundColor || '',
    projects,
    publishedAt: portfolio.publishedAt,
  };
}
