// Simple bounded in-memory TTL cache for resolved published portfolios.
// Supports immediate invalidation on publish/unpublish/update/delete.
const store = new Map();
const DEFAULT_TTL_MS = 60 * 1000;
const MAX_ENTRIES = 1000;

export function getCache(key) {
  const entry = store.get(key);
  if (!entry) {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  return entry.value;
}

export function setCache(key, value, ttlMs = DEFAULT_TTL_MS) {
  if (store.size >= MAX_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) {
      store.delete(oldestKey);
    }
  }

  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

export function deleteCache(key) {
  store.delete(key);
}

export function clearCache() {
  store.clear();
}

export function invalidatePortfolioCache(username) {
  if (username) {
    deleteCache(`tenant:${String(username).toLowerCase()}`);
  }
}
