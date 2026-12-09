/**
 * Unified Redis Cache & Distributed Rate-Limit Helper
 * Path: src/lib/redis.ts
 *
 * Supports:
 * 1. Upstash / Vercel KV REST (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`,
 *    or `KV_REST_API_URL` + `KV_REST_API_TOKEN`)
 * 2. Standard TCP Redis (`REDIS_URL` via ioredis)
 * 3. Safe no-op fallback when Redis is unconfigured or unreachable
 */

import IORedis from "ioredis";

export interface RedisBackend {
  get(key: string): Promise<string | null>;
  setEx(key: string, ttlSeconds: number, value: string): Promise<void>;
  del(...keys: string[]): Promise<void>;
  delByPrefix(prefix: string): Promise<void>;
  incrWithExpire(
    key: string,
    windowSeconds: number
  ): Promise<{ count: number; ttlSeconds: number }>;
}

export interface DistributedRateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

const globalForRedis = globalThis as unknown as {
  redisClient?: IORedis;
  redisBackendOverride?: RedisBackend | null;
};

function createUpstashRestBackend(restUrl: string, restToken: string): RedisBackend {
  const endpoint = `${restUrl.replace(/\/+$/, "")}/pipeline`;

  async function pipeline(commands: Array<Array<string | number>>): Promise<unknown[]> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Upstash REST pipeline failed with HTTP ${res.status}`);
    }

    const payload = (await res.json()) as Array<{ result?: unknown; error?: string }>;
    if (!Array.isArray(payload)) {
      throw new Error("Invalid Upstash REST response");
    }
    return payload.map((item) => {
      if (item?.error) throw new Error(item.error);
      return item?.result ?? null;
    });
  }

  return {
    async get(key) {
      const [val] = await pipeline([["GET", key]]);
      return typeof val === "string" ? val : null;
    },

    async setEx(key, ttlSeconds, value) {
      await pipeline([["SET", key, value, "EX", Math.max(1, Math.floor(ttlSeconds))]]);
    },

    async del(...keys) {
      if (keys.length === 0) return;
      await pipeline([["DEL", ...keys]]);
    },

    async delByPrefix(prefix) {
      let cursor = "0";
      do {
        const [scanResult] = await pipeline([["SCAN", cursor, "MATCH", `${prefix}*`, "COUNT", 100]]);
        if (!Array.isArray(scanResult) || scanResult.length < 2) break;
        cursor = String(scanResult[0]);
        const keys = Array.isArray(scanResult[1]) ? scanResult[1].map(String) : [];
        if (keys.length > 0) {
          await pipeline([["DEL", ...keys]]);
        }
      } while (cursor !== "0");
    },

    async incrWithExpire(key, windowSeconds) {
      const ttlWindow = Math.max(1, Math.floor(windowSeconds));
      const [countRaw, ttlRaw] = await pipeline([
        ["INCR", key],
        ["TTL", key],
      ]);
      const count = Number(countRaw ?? 1);
      let ttlSeconds = Number(ttlRaw ?? -1);
      if (count === 1 || ttlSeconds < 0) {
        await pipeline([["EXPIRE", key, ttlWindow]]);
        ttlSeconds = ttlWindow;
      }
      return { count, ttlSeconds: Math.max(1, ttlSeconds) };
    },
  };
}

function getIoRedisClient(redisUrl: string): IORedis {
  if (!globalForRedis.redisClient) {
    globalForRedis.redisClient = new IORedis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
      connectTimeout: 3000,
      enableReadyCheck: true,
    });
    globalForRedis.redisClient.on("error", (err) => {
      console.warn("[Redis] Connection warning:", err?.message || err);
    });
  }
  return globalForRedis.redisClient;
}

function createIoRedisBackend(redisUrl: string): RedisBackend {
  const client = getIoRedisClient(redisUrl);

  async function ensureConnected() {
    if (client.status === "wait") {
      await client.connect();
    }
  }

  return {
    async get(key) {
      await ensureConnected();
      return client.get(key);
    },

    async setEx(key, ttlSeconds, value) {
      await ensureConnected();
      await client.set(key, value, "EX", Math.max(1, Math.floor(ttlSeconds)));
    },

    async del(...keys) {
      if (keys.length === 0) return;
      await ensureConnected();
      await client.del(...keys);
    },

    async delByPrefix(prefix) {
      await ensureConnected();
      let cursor = "0";
      do {
        const [nextCursor, keys] = await client.scan(cursor, "MATCH", `${prefix}*`, "COUNT", 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await client.del(...keys);
        }
      } while (cursor !== "0");
    },

    async incrWithExpire(key, windowSeconds) {
      await ensureConnected();
      const ttlWindow = Math.max(1, Math.floor(windowSeconds));
      const count = await client.incr(key);
      let ttlSeconds = await client.ttl(key);
      if (count === 1 || ttlSeconds < 0) {
        await client.expire(key, ttlWindow);
        ttlSeconds = ttlWindow;
      }
      return { count, ttlSeconds: Math.max(1, ttlSeconds) };
    },
  };
}

function resolveRedisBackend(): RedisBackend | null {
  if (globalForRedis.redisBackendOverride !== undefined) {
    return globalForRedis.redisBackendOverride;
  }

  const isTestEnv = process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
  if (isTestEnv) return null;

  const restUrl =
    process.env.UPSTASH_REDIS_REST_URL?.trim() || process.env.KV_REST_API_URL?.trim();
  const restToken =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || process.env.KV_REST_API_TOKEN?.trim();

  if (restUrl && restToken) {
    return createUpstashRestBackend(restUrl, restToken);
  }

  const tcpUrl = process.env.REDIS_URL?.trim();
  if (tcpUrl) {
    return createIoRedisBackend(tcpUrl);
  }

  return null;
}

export function setRedisBackendForTests(backend: RedisBackend | null | undefined): void {
  globalForRedis.redisBackendOverride = backend;
}

export function isRedisConfigured(): boolean {
  return Boolean(resolveRedisBackend());
}

export async function redisGetJson<T>(key: string): Promise<T | null> {
  const backend = resolveRedisBackend();
  if (!backend) return null;
  try {
    const raw = await backend.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`[Redis] Failed GET ${key}:`, err);
    return null;
  }
}

export async function redisSetJson<T>(
  key: string,
  value: T,
  ttlSeconds: number
): Promise<void> {
  const backend = resolveRedisBackend();
  if (!backend) return;
  try {
    await backend.setEx(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    console.warn(`[Redis] Failed SET ${key}:`, err);
  }
}

export async function redisDelete(...keys: string[]): Promise<void> {
  const backend = resolveRedisBackend();
  if (!backend || keys.length === 0) return;
  try {
    await backend.del(...keys);
  } catch (err) {
    console.warn(`[Redis] Failed DEL ${keys.join(",")}:`, err);
  }
}

export async function redisDeleteByPrefix(prefix: string): Promise<void> {
  const backend = resolveRedisBackend();
  if (!backend) return;
  try {
    await backend.delByPrefix(prefix);
  } catch (err) {
    console.warn(`[Redis] Failed DEL prefix ${prefix}:`, err);
  }
}

/**
 * Read-through helper: checks Redis first and populates Redis after loading.
 */
export async function redisGetOrSet<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<T> {
  const cached = await redisGetJson<T>(key);
  if (cached !== null) {
    return cached;
  }
  const fresh = await loader();
  await redisSetJson(key, fresh, ttlSeconds);
  return fresh;
}

/**
 * Fixed-window distributed rate limit backed by Redis INCR + EXPIRE.
 * Returns null if Redis is unavailable so callers can fall back seamlessly.
 */
export async function redisFixedWindowLimit(
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<DistributedRateLimitResult | null> {
  const backend = resolveRedisBackend();
  if (!backend) return null;

  try {
    const { count, ttlSeconds } = await backend.incrWithExpire(
      `k2d:rl:${identifier}`,
      windowSeconds
    );
    const allowed = count <= limit;
    return {
      allowed,
      limit,
      remaining: allowed ? Math.max(0, limit - count) : 0,
      resetSeconds: ttlSeconds,
    };
  } catch (err) {
    console.warn(`[Redis] Rate limit fallback to memory for ${identifier}:`, err);
    return null;
  }
}
