import env from '../../config/environment.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  getAuthenticatedUser,
  loginUser,
  logoutSession,
  refreshAuthSession,
  registerUser,
} from './auth.service.js';

function getCookieBaseOptions() {
  return {
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    domain: env.isProduction ? `.${env.MAIN_DOMAIN}` : undefined,
  };
}

function setAuthCookies(res, { accessToken, refreshToken, csrfToken, accessDurationMs, refreshDurationMs }) {
  const base = getCookieBaseOptions();

  res.cookie('accessToken', accessToken, {
    ...base,
    httpOnly: true,
    path: '/',
    maxAge: accessDurationMs,
  });

  res.cookie('refreshToken', refreshToken, {
    ...base,
    httpOnly: true,
    path: '/api/v1/auth',
    maxAge: refreshDurationMs,
  });

  res.cookie('csrfToken', csrfToken, {
    ...base,
    httpOnly: false,
    path: '/',
    maxAge: refreshDurationMs,
  });
}

function clearAuthCookies(res) {
  const base = getCookieBaseOptions();

  res.clearCookie('accessToken', { ...base, httpOnly: true, path: '/' });
  res.clearCookie('refreshToken', { ...base, httpOnly: true, path: '/api/v1/auth' });
  res.clearCookie('csrfToken', { ...base, httpOnly: false, path: '/' });
}

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User registered successfully',
    data: { user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser({
    ...req.body,
    userAgent: req.get('user-agent') || '',
    ipAddress: req.ip || '',
  });

  setAuthCookies(res, result);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Login successful',
    data: {
      user: result.user,
      accessToken: result.accessToken,
      csrfToken: result.csrfToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  try {
    const result = await refreshAuthSession({
      refreshToken,
      userAgent: req.get('user-agent') || '',
      ipAddress: req.ip || '',
    });

    setAuthCookies(res, result);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Token refreshed successfully',
      data: {
        user: result.user,
        accessToken: result.accessToken,
        csrfToken: result.csrfToken,
      },
    });
  } catch (error) {
    clearAuthCookies(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  await logoutSession(refreshToken);
  clearAuthCookies(res);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully',
    data: {},
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getAuthenticatedUser(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated user retrieved successfully',
    data: { user },
  });
});
