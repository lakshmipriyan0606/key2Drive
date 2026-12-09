import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from 'vitest';
import {
  setRedisBackendForTests,
  redisGetJson,
  redisSetJson,
  redisDeleteByPrefix,
  type RedisBackend,
} from '@/lib/redis';
import {
  cachedQuery,
  clearL1Cache,
  invalidateCacheScope,
  setCacheEnabledForTests,
} from '@/lib/cache';
import { checkRateLimitAsync } from '@/lib/rateLimit';
import {
  getPageContent,
  updatePageContent,
} from '@/lib/cms/pageContentRepository';
import {
  createBlogPost,
  deleteBlogPost,
  getPublishedBlogBySlug,
  getPublishedBlogs,
} from '@/lib/blogs/blogRepository';
import { getAllSeoPages, updateSeoPage } from '@/lib/seo/seoRepository';

function createMemoryRedisBackend(): {
  backend: RedisBackend;
  kv: Map<string, string>;
  counters: Map<string, number>;
} {
  const kv = new Map<string, string>();
  const counters = new Map<string, number>();

  const backend: RedisBackend = {
    async get(key) {
      return kv.get(key) ?? null;
    },
    async setEx(key, _ttlSeconds, value) {
      kv.set(key, value);
    },
    async del(...keys) {
      for (const k of keys) {
        kv.delete(k);
        counters.delete(k);
      }
    },
    async delByPrefix(prefix) {
      for (const k of Array.from(kv.keys())) {
        if (k.startsWith(prefix)) kv.delete(k);
      }
      for (const k of Array.from(counters.keys())) {
        if (k.startsWith(prefix)) counters.delete(k);
      }
    },
    async incrWithExpire(key, windowSeconds) {
      const next = (counters.get(key) ?? 0) + 1;
      counters.set(key, next);
      return { count: next, ttlSeconds: windowSeconds };
    },
  };

  return { backend, kv, counters };
}

describe('Redis Cache & Distributed Rate Limiter Integration Suite', () => {
  let originalHome: Awaited<ReturnType<typeof getPageContent<'home'>>> | null = null;
  let originalAboutSeo: Awaited<ReturnType<typeof getAllSeoPages>>[number] | null = null;

  beforeEach(async () => {
    setRedisBackendForTests(undefined);
    if (!originalHome) {
      originalHome = await getPageContent('home');
    }
    if (!originalAboutSeo) {
      const pages = await getAllSeoPages();
      originalAboutSeo = pages.find((p) => p.path === '/about') || null;
    }
  });

  afterEach(() => {
    setCacheEnabledForTests(undefined);
    setRedisBackendForTests(undefined);
  });

  afterAll(async () => {
    setCacheEnabledForTests(undefined);
    setRedisBackendForTests(undefined);
    if (originalHome) {
      await updatePageContent('home', originalHome);
    }
    if (originalAboutSeo) {
      await updateSeoPage('/about', { metaTitle: originalAboutSeo.metaTitle });
    }
  });

  it('enforces distributed fixed-window rate limits via Redis and falls back safely on errors', async () => {
    const { backend, counters } = createMemoryRedisBackend();
    setRedisBackendForTests(backend);

    const key = `redis-test-ip:${Date.now()}`;
    const r1 = await checkRateLimitAsync(key, 2, 60);
    const r2 = await checkRateLimitAsync(key, 2, 60);
    const r3 = await checkRateLimitAsync(key, 2, 60);

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(0);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
    expect(counters.get(`k2d:rl:${key}`)).toBe(3);

    // Fallback gracefully when Redis throws
    setRedisBackendForTests({
      async get() {
        throw new Error('Redis down');
      },
      async setEx() {
        throw new Error('Redis down');
      },
      async del() {
        throw new Error('Redis down');
      },
      async delByPrefix() {
        throw new Error('Redis down');
      },
      async incrWithExpire() {
        throw new Error('Redis down');
      },
    });

    const fallbackResult = await checkRateLimitAsync(`fallback-ip:${Date.now()}`, 2, 60);
    expect(fallbackResult.allowed).toBe(true);
    expect(fallbackResult.remaining).toBe(1);
  });

  it('populates and immediately refreshes/invalidates only affected Redis keys on CMS, Blog, and SEO writes', async () => {
    const { backend, kv } = createMemoryRedisBackend();
    setCacheEnabledForTests(true);
    setRedisBackendForTests(backend);

    // 1. CMS read populates cache; updatePageContent refreshes home immediately while leaving about cached
    const homeBefore = await getPageContent('home');
    await getPageContent('about');
    expect(kv.has('k2d:cms:page:home')).toBe(true);
    expect(kv.has('k2d:cms:page:about')).toBe(true);
    expect(homeBefore.heroTitleLine1.length).toBeGreaterThan(0);

    const aboutRawBefore = kv.get('k2d:cms:page:about');
    await updatePageContent('home', { heroTitleLine1: 'Redis Synced Title' });
    expect(JSON.parse(kv.get('k2d:cms:page:home')!).heroTitleLine1).toBe('Redis Synced Title');
    expect(kv.get('k2d:cms:page:about')).toBe(aboutRawBefore);

    const homeAfter = await getPageContent('home');
    expect(homeAfter.heroTitleLine1).toBe('Redis Synced Title');

    // 2. Blogs read populates cache; deleteBlogPost clears published & slug keys
    const created = await createBlogPost({
      title: `Redis Cache Blog ${Date.now()}`,
      excerpt: 'Testing Redis invalidation on delete.',
      content: '## Redis Cache\n\nBody copy.',
      status: 'PUBLISHED',
    });

    const pubList1 = await getPublishedBlogs();
    expect(pubList1.some((b) => b.id === created.id)).toBe(true);
    expect(kv.has('k2d:blogs:published')).toBe(true);

    const slugRead1 = await getPublishedBlogBySlug(created.slug);
    expect(slugRead1?.id).toBe(created.id);
    expect(kv.has(`k2d:blogs:slug:${created.slug}`)).toBe(true);

    const deleted = await deleteBlogPost(created.id);
    expect(deleted).toBe(true);
    expect(kv.has('k2d:blogs:published')).toBe(false);
    expect(kv.has(`k2d:blogs:slug:${created.slug}`)).toBe(false);

    const slugRead2 = await getPublishedBlogBySlug(created.slug);
    expect(slugRead2).toBeNull();

    // 3. SEO pages read/update invalidation & prefix deletion helper
    await getAllSeoPages();
    expect(kv.has('k2d:seo:pages')).toBe(true);
    await updateSeoPage('/about', { metaTitle: 'About Key2Drive Redis Test' });
    expect(kv.has('k2d:seo:pages')).toBe(false);

    await redisSetJson('k2d:custom:a', { ok: true }, 60);
    expect(await redisGetJson<{ ok: boolean }>('k2d:custom:a')).toEqual({ ok: true });
    await redisDeleteByPrefix('k2d:custom:');
    expect(await redisGetJson('k2d:custom:a')).toBeNull();
  });

  it('uses versioned L1 cache when Redis is off and invalidates only the updated scope', async () => {
    setCacheEnabledForTests(true);
    setRedisBackendForTests(null);
    clearL1Cache();

    const homeLoader = vi
      .fn()
      .mockResolvedValueOnce({ title: 'Initial Home' })
      .mockResolvedValueOnce({ title: 'Updated Home' });
    const aboutLoader = vi.fn().mockResolvedValue({ title: 'About Stable' });

    const h1 = await cachedQuery({ cacheKey: 'k2d:test:home', scope: 'test:home', loader: homeLoader });
    const h2 = await cachedQuery({ cacheKey: 'k2d:test:home', scope: 'test:home', loader: homeLoader });
    const a1 = await cachedQuery({ cacheKey: 'k2d:test:about', scope: 'test:about', loader: aboutLoader });
    const a2 = await cachedQuery({ cacheKey: 'k2d:test:about', scope: 'test:about', loader: aboutLoader });

    expect(h1).toEqual({ title: 'Initial Home' });
    expect(h2).toEqual({ title: 'Initial Home' });
    expect(a1).toEqual({ title: 'About Stable' });
    expect(a2).toEqual({ title: 'About Stable' });
    expect(homeLoader).toHaveBeenCalledTimes(1);
    expect(aboutLoader).toHaveBeenCalledTimes(1);

    // Update ONLY 'test:home' scope
    await invalidateCacheScope({ scope: 'test:home', keys: ['k2d:test:home'] });

    const h3 = await cachedQuery({ cacheKey: 'k2d:test:home', scope: 'test:home', loader: homeLoader });
    const a3 = await cachedQuery({ cacheKey: 'k2d:test:about', scope: 'test:about', loader: aboutLoader });

    expect(h3).toEqual({ title: 'Updated Home' });
    expect(a3).toEqual({ title: 'About Stable' });
    expect(homeLoader).toHaveBeenCalledTimes(2);
    // Unaffected 'test:about' scope stayed cached with 0 extra DB calls
    expect(aboutLoader).toHaveBeenCalledTimes(1);
  });
});
