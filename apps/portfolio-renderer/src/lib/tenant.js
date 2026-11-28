const MAIN_DOMAIN = (process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'fullnesslabs.online').toLowerCase();
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.fullnesslabs.online/api/v1';

const RESERVED_USERNAMES = new Set([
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

const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

export function extractSubdomainUsername(rawHost, mainDomain = MAIN_DOMAIN) {
  if (!rawHost || typeof rawHost !== 'string') return null;
  if (rawHost.includes(',') || rawHost.includes(' ')) return null;

  const hostWithoutPort = rawHost.trim().toLowerCase().replace(/:\d+$/, '');
  const allowedDomains = [mainDomain.toLowerCase()];
  if (process.env.NODE_ENV !== 'production') {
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

  if (!subdomain || subdomain.includes('.')) {
    return null;
  }

  if (!USERNAME_REGEX.test(subdomain) || subdomain.includes('--')) {
    return null;
  }

  if (RESERVED_USERNAMES.has(subdomain)) {
    return null;
  }

  return subdomain;
}

export async function fetchPublishedPortfolio(username, { userAgent = '', referer = '' } = {}) {
  if (!username) return null;

  try {
    const res = await fetch(`${API_URL}/public/portfolios/${encodeURIComponent(username)}`, {
      cache: 'no-store',
      headers: {
        ...(userAgent ? { 'user-agent': userAgent } : {}),
        ...(referer ? { referer } : {}),
      },
    });

    if (!res.ok) {
      return null;
    }

    const payload = await res.json();
    return payload?.data?.portfolio || null;
  } catch {
    return null;
  }
}
