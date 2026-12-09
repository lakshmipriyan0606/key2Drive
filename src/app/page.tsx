import type { Metadata } from "next";
import HomePageClient, { HomeBlogSummary, HomeServiceSummary } from "./HomePageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildHomePageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, LEGACY_SERVICE_REDIRECTS } from "@/lib/seo/seoRepository";
import { getPublishedServices } from "@/lib/services/serviceRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/");
}

export default async function HomePage() {
  const [homeContent, globalContent, allServices, allBlogs] = await Promise.all([
    getPageContent("home"),
    getGlobalContent(),
    getPublishedServices(),
    getPublishedBlogs(),
  ]);

  const canonicalServices: HomeServiceSummary[] = allServices
    .filter((s) => !Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug))
    .map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      shortDescription: s.shortDescription || s.tagline || s.description || "",
      category: s.category,
    }));

  const featuredGuides: HomeBlogSummary[] = allBlogs.slice(0, 3).map((b) => ({
    id: b.id,
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt,
    category: b.category,
    readTimeMinutes: b.readTimeMinutes,
  }));

  const graph = buildHomePageGraph();

  return (
    <>
      <JsonLd data={graph} />
      <HomePageClient
        content={homeContent}
        globalContent={globalContent}
        services={canonicalServices}
        guides={featuredGuides}
      />
    </>
  );
}
