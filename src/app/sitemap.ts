import type { MetadataRoute } from "next";
import { getPublishedServices } from "@/lib/services/serviceRepository";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";
import {
  getAllSeoPages,
  LEGACY_SERVICE_REDIRECTS,
  SITE_BASE_URL,
} from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fallbackDate = new Date();

  try {
    const [coreSeoPages, services, blogs] = await Promise.all([
      getAllSeoPages(),
      getPublishedServices(),
      getPublishedBlogs(),
    ]);

    const seenUrls = new Set<string>();
    const entries: MetadataRoute.Sitemap = [];

    const pushUnique = (url: string, lastModified: Date) => {
      if (seenUrls.has(url)) return;
      seenUrls.add(url);
      entries.push({ url, lastModified });
    };

    for (const p of coreSeoPages) {
      if (!p.robotsIndex || !p.inSitemap) continue;
      const url = p.canonicalUrl || `${SITE_BASE_URL}${p.path === "/" ? "" : p.path}`;
      pushUnique(url, p.updatedAt ? new Date(p.updatedAt) : fallbackDate);
    }

    for (const s of services) {
      if (s.status !== "PUBLISHED" || s.seo?.robotsIndex === false) continue;
      if (Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug)) continue;
      const url = s.seo?.canonicalUrl || `${SITE_BASE_URL}/services/${s.slug}`;
      pushUnique(url, s.updatedAt ? new Date(s.updatedAt) : fallbackDate);
    }

    for (const b of blogs) {
      if (b.status !== "PUBLISHED") continue;
      const url = `${SITE_BASE_URL}/blog/${b.slug}`;
      pushUnique(url, b.updatedAt ? new Date(b.updatedAt) : fallbackDate);
    }

    return entries;
  } catch (err) {
    console.warn("Dynamic sitemap generation error:", err);
    return [{ url: SITE_BASE_URL, lastModified: fallbackDate }];
  }
}
