import prisma, { ensureCloudDbReady } from "@/lib/db";
import { cachedQuery, refreshCacheEntry } from "@/lib/cache";
import {
  AllSitePageContents,
  DEFAULT_GLOBAL_CONTENT,
  DEFAULT_SITE_CONTENT,
  GlobalBrandContent,
  SitePageKey,
  VALID_PAGE_KEYS,
} from "./pageContentDefaults";

export * from "./pageContentDefaults";

let tableInitialized = false;

interface PageContentRow {
  page_key: string;
  content_json: string;
  updated_at: string;
}

function mergePagePayload<T extends object>(defaults: T, incoming: unknown): T {
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    return structuredClone(defaults);
  }
  const source = incoming as Record<string, unknown>;
  const result = { ...structuredClone(defaults) } as Record<string, unknown>;

  for (const key of Object.keys(defaults)) {
    const defVal = (defaults as Record<string, unknown>)[key];
    const incVal = source[key];
    if (incVal === undefined || incVal === null) continue;

    if (Array.isArray(defVal)) {
      if (Array.isArray(incVal)) {
        result[key] = incVal;
      }
    } else if (typeof defVal === "object" && defVal !== null) {
      result[key] = mergePagePayload(defVal as Record<string, unknown>, incVal);
    } else if (typeof defVal === "boolean") {
      result[key] = Boolean(incVal);
    } else if (typeof defVal === "string") {
      const str = String(incVal);
      // Keep non-empty default for essential URLs/labels if explicitly blanked accidentally?
      // Allow empty only when optional; callers validate required titles on Admin save.
      result[key] = str;
    } else {
      result[key] = incVal;
    }
  }

  return result as T;
}

export async function ensurePageContentTable(): Promise<void> {
  await ensureCloudDbReady();
  if (tableInitialized) {
    try {
      const check = await prisma.$queryRawUnsafe<{ name: string }[]>(
        `SELECT name FROM sqlite_master WHERE type='table' AND name='site_page_contents'`
      );
      if (check.length > 0) return;
      tableInitialized = false;
    } catch {
      tableInitialized = false;
    }
  }

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS site_page_contents (
      page_key TEXT PRIMARY KEY,
      content_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  const now = new Date().toISOString();
  for (const key of VALID_PAGE_KEYS) {
    await prisma.$executeRawUnsafe(
      `INSERT OR IGNORE INTO site_page_contents (page_key, content_json, updated_at)
       VALUES (?, ?, ?)`,
      key,
      JSON.stringify(DEFAULT_SITE_CONTENT[key]),
      now
    );
  }

  tableInitialized = true;
}

const cmsCacheKey = (pageKey: SitePageKey) => `k2d:cms:page:${pageKey}`;
const cmsScopeKey = (pageKey: SitePageKey) => `cms:${pageKey}`;

export async function getPageContent<K extends SitePageKey>(
  pageKey: K
): Promise<AllSitePageContents[K]> {
  return cachedQuery({
    cacheKey: cmsCacheKey(pageKey),
    scope: cmsScopeKey(pageKey),
    loader: async () => {
      try {
        await ensurePageContentTable();
        const rows = await prisma.$queryRawUnsafe<PageContentRow[]>(
          `SELECT page_key, content_json, updated_at FROM site_page_contents WHERE page_key = ? LIMIT 1`,
          pageKey
        );

        if (!rows || rows.length === 0) {
          return structuredClone(DEFAULT_SITE_CONTENT[pageKey]);
        }

        const parsed = JSON.parse(rows[0].content_json);
        return mergePagePayload(DEFAULT_SITE_CONTENT[pageKey], parsed);
      } catch (error) {
        console.warn(`[CMS] Falling back to defaults for pageKey=${pageKey}:`, error);
        return structuredClone(DEFAULT_SITE_CONTENT[pageKey]);
      }
    },
  });
}

export async function getGlobalContent(): Promise<GlobalBrandContent> {
  return getPageContent("global");
}

export async function getAllPageContents(): Promise<{
  contents: AllSitePageContents;
  updatedAtByKey: Record<SitePageKey, string>;
}> {
  await ensurePageContentTable();
  const rows = await prisma.$queryRawUnsafe<PageContentRow[]>(
    `SELECT page_key, content_json, updated_at FROM site_page_contents`
  );

  const now = new Date().toISOString();
  const rowMap = new Map(rows.map((r) => [r.page_key, r]));

  const contents = {} as AllSitePageContents;
  const updatedAtByKey = {} as Record<SitePageKey, string>;

  for (const key of VALID_PAGE_KEYS) {
    const row = rowMap.get(key);
    if (row) {
      try {
        const parsed = JSON.parse(row.content_json);
        (contents as unknown as Record<string, unknown>)[key] = mergePagePayload(
          DEFAULT_SITE_CONTENT[key],
          parsed
        );
      } catch {
        (contents as unknown as Record<string, unknown>)[key] = structuredClone(
          DEFAULT_SITE_CONTENT[key]
        );
      }
      updatedAtByKey[key] = row.updated_at;
    } else {
      (contents as unknown as Record<string, unknown>)[key] = structuredClone(
        DEFAULT_SITE_CONTENT[key]
      );
      updatedAtByKey[key] = now;
    }
  }

  return { contents, updatedAtByKey };
}

export async function updatePageContent<K extends SitePageKey>(
  pageKey: K,
  input: Partial<AllSitePageContents[K]>
): Promise<AllSitePageContents[K]> {
  await ensurePageContentTable();
  const current = await getPageContent(pageKey);
  const merged = mergePagePayload(current, input);
  const now = new Date().toISOString();

  await prisma.$executeRawUnsafe(
    `INSERT INTO site_page_contents (page_key, content_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(page_key) DO UPDATE SET
       content_json = excluded.content_json,
       updated_at = excluded.updated_at`,
    pageKey,
    JSON.stringify(merged),
    now
  );

  await refreshCacheEntry({
    cacheKey: cmsCacheKey(pageKey),
    scope: cmsScopeKey(pageKey),
    value: merged,
  });

  return merged;
}

export async function resetPageContent<K extends SitePageKey>(
  pageKey: K
): Promise<AllSitePageContents[K]> {
  await ensurePageContentTable();
  const fresh = structuredClone(DEFAULT_SITE_CONTENT[pageKey]);
  const now = new Date().toISOString();

  await prisma.$executeRawUnsafe(
    `INSERT INTO site_page_contents (page_key, content_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(page_key) DO UPDATE SET
       content_json = excluded.content_json,
       updated_at = excluded.updated_at`,
    pageKey,
    JSON.stringify(fresh),
    now
  );

  await refreshCacheEntry({
    cacheKey: cmsCacheKey(pageKey),
    scope: cmsScopeKey(pageKey),
    value: fresh,
  });

  return fresh;
}

export { DEFAULT_GLOBAL_CONTENT };
