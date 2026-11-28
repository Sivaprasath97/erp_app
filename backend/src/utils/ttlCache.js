/**
 * Tiny in-process TTL cache used to avoid hitting MongoDB on every request
 * for hot, rarely-changing lookups (role permissions, user auth state).
 *
 * Note: this cache is per-process. When running multiple instances, writes in
 * one instance are visible to others after at most `ttlMs`.
 */
class TTLCache {
  constructor({ ttlMs = 60000, maxEntries = 5000 } = {}) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    if (this.store.size >= this.maxEntries) {
      // Evict the oldest entry (Map preserves insertion order)
      this.store.delete(this.store.keys().next().value);
    }
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  delete(key) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }
}

module.exports = TTLCache;
