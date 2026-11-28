import AppError from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/generateToken.js';
import User from '../modules/users/user.model.js';

function extractAccessToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      return { token, source: 'header' };
    }
  }

  if (req.cookies?.accessToken) {
    return { token: req.cookies.accessToken, source: 'cookie' };
  }

  return null;
}

export async function authenticate(req, _res, next) {
  try {
    const extracted = extractAccessToken(req);
    if (!extracted) {
      return next(new AppError('Authentication required', 401));
    }

    const decoded = verifyAccessToken(extracted.token);
    const user = await User.findById(decoded.sub).select('name email role isVerified');

    if (!user) {
      return next(new AppError('User account no longer exists', 401));
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    };
    req.authSource = extracted.source;

    return next();
  } catch (error) {
    return next(error);
  }
}

export async function optionalAuthenticate(req, _res, next) {
  try {
    const extracted = extractAccessToken(req);
    if (!extracted) {
      return next();
    }

    const decoded = verifyAccessToken(extracted.token);
    const user = await User.findById(decoded.sub).select('name email role isVerified');

    if (user) {
      req.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      };
      req.authSource = extracted.source;
    }

    return next();
  } catch {
    // Ignore invalid optional tokens on public endpoints
    return next();
  }
}

export default authenticate;
