import axios from 'axios';
import { ENV } from '../constants/config';

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);
const AUTH_BYPASS_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

let inMemoryCsrfToken = null;
let refreshPromise = null;
let unauthorizedHandler = null;

export function setCsrfToken(token) {
  inMemoryCsrfToken = token || null;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function getCookieValue(name) {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const api = axios.create({
  baseURL: ENV.API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const method = String(config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    const csrfToken = getCookieValue('csrfToken') || inMemoryCsrfToken;
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const isAuthRoute = AUTH_BYPASS_PATHS.some((path) => requestUrl.includes(path));
    const isInitialMeWithoutSession =
      requestUrl.includes('/auth/me') && !getCookieValue('csrfToken') && !inMemoryCsrfToken;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRoute &&
      !isInitialMeWithoutSession
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/auth/refresh')
            .then((res) => {
              const csrf = res.data?.data?.csrfToken;
              if (csrf) setCsrfToken(csrf);
              return res;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        await refreshPromise;
        return api(originalRequest);
      } catch (refreshError) {
        setCsrfToken(null);
        if (typeof unauthorizedHandler === 'function') {
          unauthorizedHandler();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
