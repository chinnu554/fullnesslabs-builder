import crypto from 'node:crypto';
import env from '../config/environment.js';
import AppError from '../utils/AppError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const LOCAL_DEV_ORIGIN_REGEX = /^http:\/\/(?:[a-z0-9-]+\.)?(?:localhost|127\.0\.0\.1)(?::\d+)?$/i;

export function getAllowedOrigins() {
  return [env.CLIENT_URL, env.DASHBOARD_URL, env.API_URL].filter(Boolean);
}

export function isOriginAllowed(origin) {
  if (!origin) return false;
  if (getAllowedOrigins().includes(origin)) {
    return true;
  }
  if (env.isDevelopment && LOCAL_DEV_ORIGIN_REGEX.test(origin)) {
    return true;
  }
  return false;
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Enforces CSRF protection on state-changing requests authenticated via cookies.
 * Requests carrying an explicit Bearer token are immune to browser cookie CSRF.
 */
export function verifyCsrfForCookies(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  const hasAuthCookies = Boolean(req.cookies?.accessToken || req.cookies?.refreshToken);
  if (!hasAuthCookies) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && !isOriginAllowed(origin)) {
    return next(new AppError('CSRF validation failed: origin not allowed', 403));
  }

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || !safeEqual(cookieToken, String(headerToken))) {
    return next(new AppError('CSRF token missing or invalid', 403));
  }

  return next();
}

export default verifyCsrfForCookies;
