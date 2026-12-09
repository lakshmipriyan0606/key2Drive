import type { Metadata } from "next";
import prisma, { ensureCloudDbReady } from "@/lib/db";
import { cachedQuery, invalidateCacheScope } from "@/lib/cache";
import {
  LEGACY_SERVICE_REDIRECTS,
  SITE_BASE_URL,
  SITE_BRAND_NAME,
} from "./constants";

export { LEGACY_SERVICE_REDIRECTS, SITE_BASE_URL, SITE_BRAND_NAME };

export function parseKeywordsList(...sources: Array<string | null | undefined>): string[] | undefined {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const src of sources) {
    if (!src) continue;
    for (const part of src.split(",")) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(cleaned);
      }
    }
  }
  return result.length > 0 ? result : undefined;
}

export interface SeoPageRecord {
  path: string;
  label: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  inSitemap: boolean;
  schemaType: "LocalBusiness" | "AboutPage" | "CollectionPage" | "ContactPage" | "WebPage";
  updatedAt: string;
}

export const DEFAULT_SEO_PAGES: Array<Omit<SeoPageRecord, "updatedAt">> = [
  {
    path: "/",
    label: "Home Page",
    metaTitle: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    metaDescription:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
    focusKeyword: "acting driver in chennai",
    canonicalUrl: `${SITE_BASE_URL}`,
    ogTitle: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    ogDescription:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing.",
    ogImageUrl: "/images/chauffeur-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "LocalBusiness",
  },
  {
    path: "/about",
    label: "About Us",
    metaTitle: "About Us | Key2Drive Acting Driver Services in Chennai",
    metaDescription:
      "Learn about Key2Drive, Chennai's trusted acting driver service for personal cars. Background-verified drivers, zero surge pricing, and 24/7 doorstep dispatch.",
    focusKeyword: "key2drive acting driver chennai",
    canonicalUrl: `${SITE_BASE_URL}/about`,
    ogTitle: "About Us | Key2Drive Acting Driver Services in Chennai",
    ogDescription:
      "Learn about Key2Drive, Chennai's trusted acting driver service for personal cars. 100% background-verified drivers and 24/7 doorstep dispatch.",
    ogImageUrl: "/images/about-driver-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "AboutPage",
  },
  {
    path: "/services",
    label: "Services Directory",
    metaTitle: "Car Driver Services in Chennai | Key2Drive",
    metaDescription:
      "Compare Key2Drive driver services in Chennai: hourly, full-day, airport, outstation, monthly and corporate drivers for your own car.",
    focusKeyword: "car driver services in chennai",
    canonicalUrl: `${SITE_BASE_URL}/services`,
    ogTitle: "Car Driver Services in Chennai | Key2Drive",
    ogDescription:
      "Compare Key2Drive driver services in Chennai: hourly, full-day, airport, outstation, monthly and corporate drivers for your own car.",
    ogImageUrl: "/images/chauffeur-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "CollectionPage",
  },
  {
    path: "/blog",
    label: "Blog & Travel Guides",
    metaTitle: "Acting Driver Blog & Chennai Travel Guides | Key2Drive",
    metaDescription:
      "Read Key2Drive guides on safe acting driver hiring in Chennai, airport pickup tips, weekend outstation routes, and personal car mobility advice.",
    focusKeyword: "acting driver chennai blog",
    canonicalUrl: `${SITE_BASE_URL}/blog`,
    ogTitle: "Acting Driver Blog & Chennai Travel Guides | Key2Drive",
    ogDescription:
      "Safety tips, Chennai airport transfer advice, outstation driving checklists, and car care guides from Key2Drive.",
    ogImageUrl: "/images/about-driver-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "CollectionPage",
  },
  {
    path: "/book",
    label: "Book a Driver",
    metaTitle: "Book an Acting Driver Online in Chennai | Key2Drive",
    metaDescription:
      "Need an acting driver in Chennai? Book a verified driver for your personal car online or via 24/7 dispatch for hourly, full-day, airport, and outstation trips.",
    focusKeyword: "book acting driver chennai",
    canonicalUrl: `${SITE_BASE_URL}/book`,
    ogTitle: "Book an Acting Driver Online in Chennai | Key2Drive",
    ogDescription:
      "Book a verified acting driver for your personal car through Key2Drive across Chennai and Tamil Nadu.",
    ogImageUrl: "/images/about-driver-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "WebPage",
  },
  {
    path: "/contact",
    label: "Contact",
    metaTitle: "Contact Key2Drive | Acting Driver Enquiries in Chennai",
    metaDescription:
      "Contact Key2Drive 24/7 Chennai dispatch for acting driver bookings, airport pickups, outstation road trips, and monthly driver enquiries.",
    focusKeyword: "contact key2drive chennai",
    canonicalUrl: `${SITE_BASE_URL}/contact`,
    ogTitle: "Contact Key2Drive | Acting Driver Enquiries in Chennai",
    ogDescription:
      "Reach Key2Drive dispatch desk by phone, WhatsApp, or enquiry form across Chennai and Tamil Nadu.",
    ogImageUrl: "/images/about-driver-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "ContactPage",
  },
  {
    path: "/terms",
    label: "Terms & Conditions",
    metaTitle: "Terms & Conditions | Cancellation & Service Policy | Key2Drive",
    metaDescription:
      "Review Key2Drive terms and conditions, cancellation policy, waiting guidelines, and personal car safety policies for acting driver services in Chennai.",
    focusKeyword: "key2drive terms and conditions",
    canonicalUrl: `${SITE_BASE_URL}/terms`,
    ogTitle: "Terms & Conditions | Key2Drive",
    ogDescription:
      "Review cancellation policy, waiting guidelines, and service standards for Key2Drive acting driver services.",
    ogImageUrl: "/images/chauffeur-indian.jpg",
    robotsIndex: true,
    robotsFollow: true,
    inSitemap: true,
    schemaType: "WebPage",
  },
  {
    path: "/pricing",
    label: "Pricing & Tariffs (Optional)",
    metaTitle: "Acting Driver Charges in Chennai | Key2Drive",
    metaDescription:
      "View Key2Drive acting driver tariff guidelines for hourly, full-day, airport and outstation trips in Chennai. Transparent billing with zero surge.",
    focusKeyword: "acting driver charges chennai",
    canonicalUrl: `${SITE_BASE_URL}/pricing`,
    ogTitle: "Acting Driver Charges in Chennai | Key2Drive",
    ogDescription:
      "Acting driver tariff structure for hourly, full-day, airport and outstation personal car trips in Chennai.",
    ogImageUrl: "/images/chauffeur-indian.jpg",
    robotsIndex: false,
    robotsFollow: true,
    inSitemap: false,
    schemaType: "WebPage",
  },
];

let seoTableInitialized = false;

export function isNonProdPreviewEnv(): boolean {
  return process.env.VERCEL_ENV === "preview" || process.env.SITE_ENV === "staging";
}

function mapSeoRow(row: any): SeoPageRecord {
  return {
    path: String(row.path),
    label: String(row.label),
    metaTitle: String(row.meta_title || ""),
    metaDescription: String(row.meta_description || ""),
    focusKeyword: String(row.focus_keyword || ""),
    canonicalUrl: String(row.canonical_url || `${SITE_BASE_URL}${row.path === "/" ? "" : row.path}`),
    ogTitle: String(row.og_title || row.meta_title || ""),
    ogDescription: String(row.og_description || row.meta_description || ""),
    ogImageUrl: String(row.og_image_url || "/images/about-driver-indian.jpg"),
    robotsIndex: Boolean(Number(row.robots_index ?? 1)),
    robotsFollow: Boolean(Number(row.robots_follow ?? 1)),
    inSitemap: Boolean(Number(row.in_sitemap ?? 1)),
    schemaType: (row.schema_type as SeoPageRecord["schemaType"]) || "WebPage",
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function ensureSeoTable(): Promise<void> {
  if (seoTableInitialized) return;

  try {
    await ensureCloudDbReady();
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS seo_pages (
        path TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        meta_title TEXT NOT NULL,
        meta_description TEXT NOT NULL,
        focus_keyword TEXT DEFAULT '',
        canonical_url TEXT NOT NULL,
        og_title TEXT,
        og_description TEXT,
        og_image_url TEXT,
        robots_index INTEGER NOT NULL DEFAULT 1,
        robots_follow INTEGER NOT NULL DEFAULT 1,
        in_sitemap INTEGER NOT NULL DEFAULT 1,
        schema_type TEXT NOT NULL DEFAULT 'WebPage',
        updated_at TEXT NOT NULL
      );
    `);

    const now = new Date().toISOString();
    for (const page of DEFAULT_SEO_PAGES) {
      await prisma.$executeRawUnsafe(
        `INSERT OR IGNORE INTO seo_pages (
          path, label, meta_title, meta_description, focus_keyword, canonical_url,
          og_title, og_description, og_image_url, robots_index, robots_follow,
          in_sitemap, schema_type, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        page.path,
        page.label,
        page.metaTitle,
        page.metaDescription,
        page.focusKeyword,
        page.canonicalUrl,
        page.ogTitle,
        page.ogDescription,
        page.ogImageUrl,
        page.robotsIndex ? 1 : 0,
        page.robotsFollow ? 1 : 0,
        page.inSitemap ? 1 : 0,
        page.schemaType,
        now
      );
    }

    seoTableInitialized = true;
  } catch (err) {
    console.error("Failed to initialize seo_pages table:", err);
  }
}

const SEO_CACHE_SCOPE = "seo";
const SEO_PAGES_CACHE_KEY = "k2d:seo:pages";

export async function getAllSeoPages(): Promise<SeoPageRecord[]> {
  return cachedQuery({
    cacheKey: SEO_PAGES_CACHE_KEY,
    scope: SEO_CACHE_SCOPE,
    loader: async () => {
      await ensureSeoTable();
      const rows = await prisma.$queryRawUnsafe<any[]>(
        `SELECT * FROM seo_pages`
      ).catch(() => []);

      if (rows.length === 0) {
        const now = new Date().toISOString();
        return DEFAULT_SEO_PAGES.map((p) => ({ ...p, updatedAt: now }));
      }

      const orderMap = new Map(DEFAULT_SEO_PAGES.map((p, idx) => [p.path, idx]));
      return rows
        .map(mapSeoRow)
        .sort((a, b) => (orderMap.get(a.path) ?? 99) - (orderMap.get(b.path) ?? 99));
    },
  });
}

export async function getSeoPageByPath(routePath: string): Promise<SeoPageRecord> {
  const pages = await getAllSeoPages();
  const found = pages.find((p) => p.path === routePath);
  if (found) return found;

  const def = DEFAULT_SEO_PAGES.find((p) => p.path === routePath) || DEFAULT_SEO_PAGES[0];
  return { ...def, updatedAt: new Date().toISOString() };
}

export async function updateSeoPage(
  routePath: string,
  input: Partial<Omit<SeoPageRecord, "path" | "updatedAt">>
): Promise<SeoPageRecord | null> {
  await ensureSeoTable();
  const existing = await getSeoPageByPath(routePath);
  if (!existing) return null;

  const now = new Date().toISOString();
  const next: SeoPageRecord = {
    path: routePath,
    label: input.label !== undefined ? input.label.trim() || existing.label : existing.label,
    metaTitle: input.metaTitle !== undefined ? input.metaTitle.trim() : existing.metaTitle,
    metaDescription:
      input.metaDescription !== undefined ? input.metaDescription.trim() : existing.metaDescription,
    focusKeyword:
      input.focusKeyword !== undefined ? input.focusKeyword.trim() : existing.focusKeyword,
    canonicalUrl:
      input.canonicalUrl !== undefined
        ? input.canonicalUrl.trim() || existing.canonicalUrl
        : existing.canonicalUrl,
    ogTitle: input.ogTitle !== undefined ? input.ogTitle.trim() : existing.ogTitle,
    ogDescription:
      input.ogDescription !== undefined ? input.ogDescription.trim() : existing.ogDescription,
    ogImageUrl:
      input.ogImageUrl !== undefined
        ? input.ogImageUrl.trim() || existing.ogImageUrl
        : existing.ogImageUrl,
    robotsIndex: input.robotsIndex !== undefined ? Boolean(input.robotsIndex) : existing.robotsIndex,
    robotsFollow:
      input.robotsFollow !== undefined ? Boolean(input.robotsFollow) : existing.robotsFollow,
    inSitemap: input.inSitemap !== undefined ? Boolean(input.inSitemap) : existing.inSitemap,
    schemaType: input.schemaType !== undefined ? input.schemaType : existing.schemaType,
    updatedAt: now,
  };

  await prisma.$executeRawUnsafe(
    `UPDATE seo_pages SET
      label = ?,
      meta_title = ?,
      meta_description = ?,
      focus_keyword = ?,
      canonical_url = ?,
      og_title = ?,
      og_description = ?,
      og_image_url = ?,
      robots_index = ?,
      robots_follow = ?,
      in_sitemap = ?,
      schema_type = ?,
      updated_at = ?
    WHERE path = ?`,
    next.label,
    next.metaTitle,
    next.metaDescription,
    next.focusKeyword,
    next.canonicalUrl,
    next.ogTitle || next.metaTitle,
    next.ogDescription || next.metaDescription,
    next.ogImageUrl,
    next.robotsIndex ? 1 : 0,
    next.robotsFollow ? 1 : 0,
    next.inSitemap ? 1 : 0,
    next.schemaType,
    now,
    routePath
  );

  await invalidateCacheScope({
    scope: SEO_CACHE_SCOPE,
    keys: [SEO_PAGES_CACHE_KEY],
  });

  return next;
}

export async function buildCorePageMetadata(routePath: string): Promise<Metadata> {
  const seo = await getSeoPageByPath(routePath);
  const previewNoIndex = isNonProdPreviewEnv();
  const titleText = seo.metaTitle || `${seo.label} | Key2Drive`;
  const ogTitle = seo.ogTitle || titleText;
  const ogDesc = seo.ogDescription || seo.metaDescription;
  const ogImg = seo.ogImageUrl || "/images/about-driver-indian.jpg";

  const parsedKeywords = parseKeywordsList(seo.focusKeyword);

  return {
    title: {
      absolute: titleText,
    },
    description: seo.metaDescription,
    keywords: parsedKeywords,
    alternates: {
      canonical: seo.canonicalUrl,
    },
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: seo.canonicalUrl,
      siteName: SITE_BRAND_NAME,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDesc,
      images: [ogImg],
    },
    robots: previewNoIndex
      ? { index: false, follow: false }
      : {
          index: seo.robotsIndex,
          follow: seo.robotsFollow,
        },
  };
}
