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

export const PORTFOLIO_STATUS = Object.freeze({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  UNPUBLISHED: 'unpublished',
});

export const USER_ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

export const DOMAIN_TYPES = Object.freeze({
  SUBDOMAIN: 'subdomain',
  CUSTOM: 'custom',
});

export const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
