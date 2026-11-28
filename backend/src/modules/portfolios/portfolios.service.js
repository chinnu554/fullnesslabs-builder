import env from '../../config/environment.js';
import { DOMAIN_TYPES } from '../../config/constants.js';
import AppError from '../../utils/AppError.js';
import { invalidatePortfolioCache } from '../../utils/cache.js';
import Template from '../templates/template.model.js';
import Project from '../projects/project.model.js';
import Domain from '../publishing/domain.model.js';
import Analytics from '../analytics/analytics.model.js';
import Media from '../media/media.model.js';
import Portfolio from './portfolio.model.js';

function applyNestedUpdates(targetDoc, field, updates) {
  if (!updates || typeof updates !== 'object') {
    return;
  }

  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      targetDoc[field][key] = value;
    }
  }
}

export async function createPortfolio(userId, payload) {
  const existingUserPortfolio = await Portfolio.findOne({ userId }).lean();
  if (existingUserPortfolio) {
    throw new AppError('User already owns a portfolio', 409);
  }

  const normalizedUsername = payload.username.trim().toLowerCase();
  const existingUsername = await Portfolio.findOne({ username: normalizedUsername }).lean();
  if (existingUsername) {
    throw new AppError('This portfolio username is already taken', 409);
  }

  let validatedTemplateId = null;
  if (payload.templateId) {
    const template = await Template.findOne({
      _id: payload.templateId,
      isActive: true,
    }).lean();
    if (!template) {
      throw new AppError('Selected template is not available', 400);
    }
    validatedTemplateId = template._id;
  }

  const hostname = `${normalizedUsername}.${env.MAIN_DOMAIN}`;
  const existingDomain = await Domain.findOne({ hostname }).lean();
  if (existingDomain) {
    throw new AppError('This subdomain is already registered', 409);
  }

  const portfolio = await Portfolio.create({
    userId,
    username: normalizedUsername,
    templateId: validatedTemplateId,
    personalInfo: payload.personalInfo || {},
    socialLinks: payload.socialLinks || {},
    seo: payload.seo || {},
    education: payload.education || [],
    experience: payload.experience || [],
    blocks: payload.blocks || [],
    layoutMode: payload.layoutMode || 'canvas',
    canvasHeight: payload.canvasHeight || 1200,
    canvasBackgroundColor: payload.canvasBackgroundColor || '',
  });

  try {
    await Domain.create({
      portfolioId: portfolio._id,
      hostname,
      type: DOMAIN_TYPES.SUBDOMAIN,
      verified: true,
    });
  } catch (error) {
    await Portfolio.deleteOne({ _id: portfolio._id });
    throw error;
  }

  return portfolio.toJSON();
}

export async function getMyPortfolio(userId) {
  const portfolio = await Portfolio.findOne({ userId })
    .populate('templateId', 'name slug description thumbnail category isActive')
    .lean();

  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const domains = await Domain.find({ portfolioId: portfolio._id })
    .select('hostname type verified createdAt')
    .lean();

  return {
    ...portfolio,
    domains,
  };
}

export async function updateMyPortfolio(userId, payload) {
  const portfolio = await Portfolio.findOne({ userId });
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const previousUsername = portfolio.username;

  if (payload.username && payload.username !== portfolio.username) {
    const nextUsername = payload.username.trim().toLowerCase();
    const conflict = await Portfolio.findOne({
      username: nextUsername,
      _id: { $ne: portfolio._id },
    }).lean();

    if (conflict) {
      throw new AppError('This portfolio username is already taken', 409);
    }

    const nextHostname = `${nextUsername}.${env.MAIN_DOMAIN}`;
    const domainConflict = await Domain.findOne({
      hostname: nextHostname,
      portfolioId: { $ne: portfolio._id },
    }).lean();

    if (domainConflict) {
      throw new AppError('This subdomain is already registered', 409);
    }

    portfolio.username = nextUsername;

    await Domain.findOneAndUpdate(
      { portfolioId: portfolio._id, type: DOMAIN_TYPES.SUBDOMAIN },
      { hostname: nextHostname, verified: true },
      { upsert: true, new: true }
    );
  }

  applyNestedUpdates(portfolio, 'personalInfo', payload.personalInfo);
  applyNestedUpdates(portfolio, 'socialLinks', payload.socialLinks);
  applyNestedUpdates(portfolio, 'seo', payload.seo);

  if (Array.isArray(payload.education)) {
    portfolio.education = payload.education;
  }
  if (Array.isArray(payload.experience)) {
    portfolio.experience = payload.experience;
  }
  if (Array.isArray(payload.blocks)) {
    portfolio.blocks = payload.blocks;
  }
  if (payload.layoutMode) {
    portfolio.layoutMode = payload.layoutMode;
  }
  if (typeof payload.canvasHeight === 'number') {
    portfolio.canvasHeight = payload.canvasHeight;
  }
  if (typeof payload.canvasBackgroundColor === 'string') {
    portfolio.canvasBackgroundColor = payload.canvasBackgroundColor;
  }

  await portfolio.save();

  invalidatePortfolioCache(previousUsername);
  invalidatePortfolioCache(portfolio.username);

  return portfolio.toJSON();
}

export async function selectPortfolioTemplate(userId, templateId) {
  const [portfolio, template] = await Promise.all([
    Portfolio.findOne({ userId }),
    Template.findOne({ _id: templateId, isActive: true }).lean(),
  ]);

  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  if (!template) {
    throw new AppError('Selected template is not found or inactive', 404);
  }

  portfolio.templateId = template._id;
  await portfolio.save();

  invalidatePortfolioCache(portfolio.username);

  return {
    portfolioId: portfolio._id.toString(),
    templateId: template._id.toString(),
    template,
  };
}

export async function deleteMyPortfolio(userId) {
  const portfolio = await Portfolio.findOne({ userId });
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const portfolioId = portfolio._id;
  const username = portfolio.username;

  await Promise.all([
    Project.deleteMany({ portfolioId }),
    Domain.deleteMany({ portfolioId }),
    Analytics.deleteMany({ portfolioId }),
    Media.deleteMany({ portfolioId }),
    Portfolio.deleteOne({ _id: portfolioId }),
  ]);

  invalidatePortfolioCache(username);
}
