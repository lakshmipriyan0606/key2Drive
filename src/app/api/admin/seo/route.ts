import { NextResponse } from "next/server";
import { requireSuperAdminSession } from "@/lib/rbac";
import {
  getAllSeoPages,
  isNonProdPreviewEnv,
  LEGACY_SERVICE_REDIRECTS,
  SITE_BASE_URL,
} from "@/lib/seo/seoRepository";
import { getAllAdminServices } from "@/lib/services/serviceRepository";
import { getAllAdminBlogs } from "@/lib/blogs/blogRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const [corePages, services, blogs] = await Promise.all([
      getAllSeoPages(),
      getAllAdminServices(),
      getAllAdminBlogs(),
    ]);

    const serviceSeoList = services.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      status: s.status,
      url: `${SITE_BASE_URL}/services/${s.slug}`,
      metaTitle: s.seo?.metaTitle || `${s.title} | Key2Drive`,
      metaDescription: s.seo?.metaDescription || s.shortDescription || s.description || "",
      focusKeyword: s.seo?.focusKeyword || "",
      canonicalUrl: s.seo?.canonicalUrl || `${SITE_BASE_URL}/services/${s.slug}`,
      ogTitle: s.seo?.ogTitle || s.seo?.metaTitle || s.title,
      ogDescription: s.seo?.ogDescription || s.seo?.metaDescription || s.shortDescription || s.description || "",
      ogImageUrl: s.seo?.ogImageUrl || s.imageUrl || "/images/chauffeur-indian.jpg",
      robotsIndex: s.seo?.robotsIndex !== false,
      robotsFollow: s.seo?.robotsFollow !== false,
      updatedAt: s.updatedAt instanceof Date ? s.updatedAt.toISOString() : String(s.updatedAt),
    }));

    const blogSeoList = blogs.map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title,
      status: b.status,
      url: `${SITE_BASE_URL}/blog/${b.slug}`,
      metaTitle: b.metaTitle || `${b.title} | Key2Drive`,
      metaDescription: b.metaDescription || b.excerpt || "",
      focusKeyword: b.focusKeyword || "",
      canonicalUrl: `${SITE_BASE_URL}/blog/${b.slug}`,
      ogTitle: b.metaTitle || b.title,
      ogDescription: b.metaDescription || b.excerpt || "",
      ogImageUrl: b.coverImage || "/images/about-driver-indian.jpg",
      robotsIndex: b.status === "PUBLISHED",
      robotsFollow: true,
      updatedAt: b.updatedAt,
    }));

    const sitemapEntries = [
      ...corePages
        .filter((p) => p.robotsIndex && p.inSitemap)
        .map((p) => ({
          url: p.canonicalUrl || `${SITE_BASE_URL}${p.path === "/" ? "" : p.path}`,
          source: "Core Page" as const,
          label: p.label,
          lastModified: p.updatedAt,
        })),
      ...serviceSeoList
        .filter(
          (s) =>
            s.status === "PUBLISHED" &&
            s.robotsIndex &&
            !Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug)
        )
        .map((s) => ({
          url: s.canonicalUrl || s.url,
          source: "Service" as const,
          label: s.title,
          lastModified: s.updatedAt,
        })),
      ...blogSeoList
        .filter((b) => b.status === "PUBLISHED")
        .map((b) => ({
          url: b.url,
          source: "Blog" as const,
          label: b.title,
          lastModified: b.updatedAt,
        })),
    ];

    const excludedUrls = [
      ...corePages
        .filter((p) => !p.robotsIndex || !p.inSitemap)
        .map((p) => ({
          url: `${SITE_BASE_URL}${p.path === "/" ? "" : p.path}`,
          reason: !p.robotsIndex ? "noindex" : "Excluded from sitemap",
          label: p.label,
        })),
      ...serviceSeoList
        .filter(
          (s) =>
            s.status !== "PUBLISHED" ||
            !s.robotsIndex ||
            Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug)
        )
        .map((s) => ({
          url: s.url,
          reason: Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug)
            ? `Redirected to /services/${LEGACY_SERVICE_REDIRECTS[s.slug]}`
            : s.status !== "PUBLISHED"
            ? "Draft service"
            : "noindex",
          label: s.title,
        })),
      ...blogSeoList
        .filter((b) => b.status !== "PUBLISHED")
        .map((b) => ({
          url: b.url,
          reason: "Draft blog post",
          label: b.title,
        })),
    ];

    return NextResponse.json(
      {
        success: true,
        isPreviewNoIndex: isNonProdPreviewEnv(),
        corePages,
        serviceSeoList,
        blogSeoList,
        sitemapEntries,
        excludedUrls,
        robotsPreview: isNonProdPreviewEnv()
          ? "User-agent: *\nDisallow: /"
          : `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${SITE_BASE_URL}/sitemap.xml`,
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/admin/seo error:", error);
    return NextResponse.json({ success: false, error: "Failed to load SEO configuration" }, { status: 500 });
  }
}
