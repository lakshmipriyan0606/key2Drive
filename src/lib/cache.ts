/**
 * Two-Tier Write-Invalidated Cache (L2 Redis + L1 Versioned In-Memory)
 * Path: src/lib/cache.ts
 *
 * Ensures public website reads are served from cache and ONLY re-query the
 * database for a specific scope when that scope is modified in Admin.
 */

import prisma, { ensureCloudDbReady } from "@/lib/db";
import {
  isRedisConfigured,
  redisDelete,
  redisDeleteByPrefix,
  redisGetJson,
  redisSetJson,
} from "@/lib/redis";

const DEFAULT_REDIS_TTL_SECONDS = 86_400; // 24 hours (invalidated immediately on write)
const DEFAULT_L1_TTL_MS = 300_000; // 5 minutes safety cap

interface L1Entry {
  value: unknown;
  version: string;
  cachedAt: number;
}

const globalForCache = globalThis as unknown as {
  k2dL1Cache?: Map<string, L1Entry>;
  k2dVersionTableReady?: boolean;
  k2dCacheForceEnabledForTests?: boolean;
};

function getL1Store(): Map<string, L1Entry> {
  if (!globalForCache.k2dL1Cache) {
    globalForCache.k2dL1Cache = new Map<string, L1Entry>();
  }
  return globalForCache.k2dL1Cache;
}

function isCacheActive(): boolean {
  if (globalForCache.k2dCacheForceEnabledForTests !== undefined) {
    return globalForCache.k2dCacheForceEnabledForTests;
  }
  const isTestEnv = process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
  return !isTestEnv;
}

export function setCacheEnabledForTests(enabled: boolean | undefined): void {
  globalForCache.k2dCacheForceEnabledForTests = enabled;
  getL1Store().clear();
}

export function clearL1Cache(): void {
  getL1Store().clear();
}

async function ensureCacheVersionTable(): Promise<void> {
  await ensureCloudDbReady();
  if (globalForCache.k2dVersionTableReady) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS cache_versions (
        scope TEXT PRIMARY KEY,
        version TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    globalForCache.k2dVersionTableReady = true;
  } catch (err) {
    console.warn("[Cache] Failed to initialize cache_versions:", err);
  }
}

async function getScopeVersion(scope: string): Promise<string> {
  try {
    await ensureCacheVersionTable();
    const rows = await prisma.$queryRawUnsafe<Array<{ version: string }>>(
      `SELECT version FROM cache_versions WHERE scope = ? LIMIT 1`,
      scope
    );
    return rows[0]?.version || "0";
  } catch {
    return "0";
  }
}

async function bumpScopeVersion(scope: string): Promise<string> {
  const nextVersion = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  try {
    await ensureCacheVersionTable();
    await prisma.$executeRawUnsafe(
      `INSERT INTO cache_versions (scope, version, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(scope) DO UPDATE SET
         version = excluded.version,
         updated_at = excluded.updated_at`,
      scope,
      nextVersion,
      now
    );
  } catch (err) {
    console.warn(`[Cache] Failed to bump version for scope=${scope}:`, err);
  }
  return nextVersion;
}

/**
 * Serves cached data when unchanged and queries DB ONLY on cache miss or
 * after that specific `scope` has been updated.
 */
export async function cachedQuery<T>(options: {
  cacheKey: string;
  scope: string;
  redisTtlSeconds?: number;
  l1TtlMs?: number;
  loader: () => Promise<T>;
}): Promise<T> {
  const {
    cacheKey,
    scope,
    redisTtlSeconds = DEFAULT_REDIS_TTL_SECONDS,
    l1TtlMs = DEFAULT_L1_TTL_MS,
    loader,
  } = options;

  if (!isCacheActive()) {
    return loader();
  }

  // Tier 1: Shared Redis cache (when Upstash / Redis URL is configured)
  if (isRedisConfigured()) {
    const cached = await redisGetJson<T>(cacheKey);
    if (cached !== null) {
      return cached;
    }
    const fresh = await loader();
    await redisSetJson(cacheKey, fresh, redisTtlSeconds);
    return fresh;
  }

  // Tier 2: L1 per-container cache validated by 1-row DB version per scope
  const store = getL1Store();
  const dbVersion = await getScopeVersion(scope);
  const existing = store.get(cacheKey);
  if (
    existing &&
    existing.version === dbVersion &&
    Date.now() - existing.cachedAt < l1TtlMs
  ) {
    return existing.value as T;
  }

  const fresh = await loader();
  store.set(cacheKey, {
    value: fresh,
    version: dbVersion,
    cachedAt: Date.now(),
  });
  return fresh;
}

/**
 * Directly updates a cached single-record entry on write so the next read has
 * zero cache misses and zero stale data.
 */
export async function refreshCacheEntry<T>(options: {
  cacheKey: string;
  scope: string;
  value: T;
  redisTtlSeconds?: number;
}): Promise<void> {
  const {
    cacheKey,
    scope,
    value,
    redisTtlSeconds = DEFAULT_REDIS_TTL_SECONDS,
  } = options;

  if (!isCacheActive()) return;

  const nextVersion = await bumpScopeVersion(scope);
  getL1Store().set(cacheKey, {
    value,
    version: nextVersion,
    cachedAt: Date.now(),
  });

  if (isRedisConfigured()) {
    await redisSetJson(cacheKey, value, redisTtlSeconds);
  }
}

/**
 * Invalidates only the specific scope and keys affected by a mutation,
 * leaving unrelated cached scopes untouched.
 */
export async function invalidateCacheScope(options: {
  scope: string;
  keys?: string[];
  prefixes?: string[];
}): Promise<void> {
  const { scope, keys = [], prefixes = [] } = options;

  if (!isCacheActive()) return;

  const store = getL1Store();
  for (const key of keys) {
    store.delete(key);
  }
  for (const prefix of prefixes) {
    for (const k of Array.from(store.keys())) {
      if (k.startsWith(prefix)) {
        store.delete(k);
      }
    }
  }

  await bumpScopeVersion(scope);

  if (isRedisConfigured()) {
    const tasks: Promise<void>[] = [];
    if (keys.length > 0) tasks.push(redisDelete(...keys));
    for (const prefix of prefixes) {
      tasks.push(redisDeleteByPrefix(prefix));
    }
    await Promise.all(tasks);
  }
}
