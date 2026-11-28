import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/environment.js';
import AppError from './AppError.js';

export function parseDurationToMs(duration) {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const match = String(duration).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    throw new AppError(`Invalid duration format: ${duration}`, 500);
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}

export function generateAccessToken({ userId, role }) {
  return jwt.sign(
    {
      sub: String(userId),
      role,
      type: 'access',
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      issuer: env.API_URL,
    }
  );
}

export function generateRefreshToken({ userId, sessionId }) {
  return jwt.sign(
    {
      sub: String(userId),
      sid: String(sessionId),
      jti: crypto.randomUUID(),
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      issuer: env.API_URL,
    }
  );
}

export function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: env.API_URL,
    });
    if (decoded.type !== 'access' || !decoded.sub) {
      throw new AppError('Invalid access token', 401);
    }
    return decoded;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Access token has expired', 401);
    }
    throw new AppError('Invalid access token', 401);
  }
}

export function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
      issuer: env.API_URL,
    });
    if (decoded.type !== 'refresh' || !decoded.sub || !decoded.sid) {
      throw new AppError('Invalid refresh token', 401);
    }
    return decoded;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Refresh token has expired', 401);
    }
    throw new AppError('Invalid refresh token', 401);
  }
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
