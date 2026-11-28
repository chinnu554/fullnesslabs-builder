export const ENV = Object.freeze({
  API_URL: import.meta.env?.VITE_API_URL || 'https://api.fullnesslabs.online/api/v1',
  MAIN_DOMAIN: import.meta.env?.VITE_MAIN_DOMAIN || 'fullnesslabs.online',
  DASHBOARD_URL: import.meta.env?.VITE_DASHBOARD_URL || 'https://app.fullnesslabs.online',
  LOCAL_RENDERER_URL: import.meta.env?.VITE_LOCAL_RENDERER_URL || '',
});

export const RESERVED_USERNAMES = Object.freeze([
  'www',
  'app',
  'api',
  'admin',
  'mail',
  'support',
  'auth',
  'billing',
  'blog',
  'cdn',
  'dashboard',
  'docs',
  'help',
  'media',
  'root',
  'static',
  'status',
  'system',
  'fullnesslabs',
  'localhost',
]);

export const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

export function getPortfolioUrl(username) {
  if (!username) return '';
  if (ENV.LOCAL_RENDERER_URL) {
    return `${ENV.LOCAL_RENDERER_URL.replace(/\/$/, '')}/p/${username}`;
  }
  return `https://${username}.${ENV.MAIN_DOMAIN}`;
}
