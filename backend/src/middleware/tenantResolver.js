import env from '../config/environment.js';
import {
  PORTFOLIO_STATUS,
  RESERVED_USERNAMES,
  USERNAME_REGEX,
} from '../config/constants.js';
import Portfolio from '../modules/portfolios/portfolio.model.js';
import AppError from '../utils/AppError.js';
import { getCache, setCache } from '../utils/cache.js';

export function extractTenantUsername(rawHost, mainDomain = env.MAIN_DOMAIN) {
  if (!rawHost || typeof rawHost !== 'string') {
    return null;
  }

  // Reject multi-value host headers
  if (rawHost.includes(',') || rawHost.includes(' ')) {
    return null;
  }

  // Strip optional port (only valid host:port)
  const hostWithoutPort = rawHost.trim().toLowerCase().replace(/:\d+$/, '');
  const allowedDomains = [mainDomain.toLowerCase()];
  if (env.isDevelopment) {
    allowedDomains.push('localhost');
  }

  let subdomain = null;
  for (const domain of allowedDomains) {
    const suffix = `.${domain}`;
    if (hostWithoutPort.endsWith(suffix)) {
      subdomain = hostWithoutPort.slice(0, -suffix.length);
      break;
    }
  }

  if (subdomain === null) {
    return null;
  }

  // Enforce strictly one-level subdomain (no nested dots)
  if (!subdomain || subdomain.includes('.')) {
    return null;
  }

  if (!USERNAME_REGEX.test(subdomain) || subdomain.includes('--')) {
    return null;
  }

  if (RESERVED_USERNAMES.includes(subdomain)) {
    return null;
  }

  return subdomain;
}

export async function tenantResolver(req, _res, next) {
  try {
    // Express computes req.hostname according to `trust proxy` configuration.
    // Also inspect raw Host header to reject spoofed multi-host values.
    const rawHostHeader = req.get('host');
    if (rawHostHeader && rawHostHeader.includes(',')) {
      return next(new AppError('Invalid host header', 400));
    }

    const hostname = req.hostname;
    const username = extractTenantUsername(hostname);

    if (!username) {
      return next(new AppError('Unknown or invalid portfolio host', 404));
    }

    const cacheKey = `tenant:${username}`;
    let portfolio = getCache(cacheKey);

    if (!portfolio) {
      portfolio = await Portfolio.findOne({
        username,
        status: PORTFOLIO_STATUS.PUBLISHED,
      })
        .populate('templateId', 'name slug description thumbnail category isActive')
        .lean();

      if (portfolio) {
        setCache(cacheKey, portfolio);
      }
    }

    if (!portfolio || portfolio.status !== PORTFOLIO_STATUS.PUBLISHED) {
      return next(new AppError('Portfolio not found', 404));
    }

    req.tenantUsername = username;
    req.portfolio = portfolio;

    return next();
  } catch (error) {
    return next(error);
  }
}

export default tenantResolver;
