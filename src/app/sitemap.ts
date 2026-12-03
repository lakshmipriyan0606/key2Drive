import type { MetadataRoute } from "next";
import { getPublishedServices } from "@/lib/services/serviceRepository";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";
import { getAllSeoPages, SITE_BASE_URL } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fallbackDate = new Date();

  try {
    const [coreSeoPages, services, blogs] = await Promise.all([
      getAllSeoPages(),
      getPublishedServices(),
      getPublishedBlogs(),
    ]);

    const coreRoutes: MetadataRoute.Sitemap = coreSeoPages
      .filter((p) => p.robotsIndex && p.inSitemap)
      .map((p) => ({
        url: p.canonicalUrl || `${SITE_BASE_URL}${p.path === "/" ? "" : p.path}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : fallbackDate,
      }));

    const serviceRoutes: MetadataRoute.Sitemap = services
      .filter((s) => s.status === "PUBLISHED" && s.seo?.robotsIndex !== false)
      .map((s) => ({
        url: `${SITE_BASE_URL}/services/${s.slug}`,
        lastModified: s.updatedAt || fallbackDate,
      }));

    const blogRoutes: MetadataRoute.Sitemap = blogs
      .filter((b) => b.status === "PUBLISHED")
      .map((b) => ({
        url: `${SITE_BASE_URL}/blog/${b.slug}`,
        lastModified: b.updatedAt ? new Date(b.updatedAt) : fallbackDate,
      }));

    return [...coreRoutes, ...serviceRoutes, ...blogRoutes];
  } catch (err) {
    console.warn("Dynamic sitemap generation error:", err);
    return [{ url: SITE_BASE_URL, lastModified: fallbackDate }];
  }
}
