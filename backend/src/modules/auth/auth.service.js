import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import env from '../../config/environment.js';
import AppError from '../../utils/AppError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  parseDurationToMs,
  verifyRefreshToken,
} from '../../utils/generateToken.js';
import User from '../users/user.model.js';
import Session from './session.model.js';

const BCRYPT_ROUNDS = 12;

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'user',
  });

  return toSafeUser(user);
}

export async function loginUser({ email, password, userAgent = '', ipAddress = '' }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const sessionId = new mongoose.Types.ObjectId();
  const accessToken = generateAccessToken({
    userId: user._id,
    role: user.role,
  });
  const refreshToken = generateRefreshToken({
    userId: user._id,
    sessionId,
  });

  const refreshDurationMs = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);
  const accessDurationMs = parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN);

  await Session.create({
    _id: sessionId,
    userId: user._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshDurationMs),
    userAgent: String(userAgent).slice(0, 512),
    ipAddress: String(ipAddress).slice(0, 100),
  });

  const csrfToken = crypto.randomBytes(24).toString('hex');

  return {
    user: toSafeUser(user),
    accessToken,
    refreshToken,
    csrfToken,
    accessDurationMs,
    refreshDurationMs,
  };
}

export async function refreshAuthSession({ refreshToken, userAgent = '', ipAddress = '' }) {
  if (!refreshToken) {
    throw new AppError('Refresh token is required', 401);
  }

  const decoded = verifyRefreshToken(refreshToken);
  const incomingHash = hashToken(refreshToken);

  const existingSession = await Session.findOne({
    _id: decoded.sid,
    userId: decoded.sub,
  });

  if (!existingSession) {
    throw new AppError('Session not found or expired', 401);
  }

  // Reuse detection: if session was already revoked or token hash mismatches,
  // revoke all active sessions for this user immediately.
  if (existingSession.isRevoked || existingSession.refreshTokenHash !== incomingHash) {
    await Session.updateMany(
      { userId: decoded.sub, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() }
    );
    throw new AppError('Refresh token has been revoked', 401);
  }

  if (existingSession.expiresAt <= new Date()) {
    existingSession.isRevoked = true;
    existingSession.revokedAt = new Date();
    await existingSession.save();
    throw new AppError('Refresh token has expired', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User account no longer exists', 401);
  }

  const newSessionId = new mongoose.Types.ObjectId();
  const newAccessToken = generateAccessToken({
    userId: user._id,
    role: user.role,
  });
  const newRefreshToken = generateRefreshToken({
    userId: user._id,
    sessionId: newSessionId,
  });
  const newRefreshHash = hashToken(newRefreshToken);

  // Atomically revoke the previous session only if it has not been rotated concurrently
  const revoked = await Session.findOneAndUpdate(
    {
      _id: existingSession._id,
      isRevoked: false,
      refreshTokenHash: incomingHash,
    },
    {
      isRevoked: true,
      revokedAt: new Date(),
      replacedByTokenHash: newRefreshHash,
    }
  );

  if (!revoked) {
    await Session.updateMany(
      { userId: decoded.sub, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() }
    );
    throw new AppError('Refresh token has already been used', 401);
  }

  const refreshDurationMs = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);
  const accessDurationMs = parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN);

  await Session.create({
    _id: newSessionId,
    userId: user._id,
    refreshTokenHash: newRefreshHash,
    expiresAt: new Date(Date.now() + refreshDurationMs),
    userAgent: String(userAgent).slice(0, 512),
    ipAddress: String(ipAddress).slice(0, 100),
  });

  const csrfToken = crypto.randomBytes(24).toString('hex');

  return {
    user: toSafeUser(user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    csrfToken,
    accessDurationMs,
    refreshDurationMs,
  };
}

export async function logoutSession(refreshToken) {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashToken(refreshToken);
  await Session.updateMany(
    { refreshTokenHash: tokenHash, isRevoked: false },
    { isRevoked: true, revokedAt: new Date() }
  );
}

export async function getAuthenticatedUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return toSafeUser(user);
}
