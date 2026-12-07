import type { Metadata } from "next";
import HomePageClient, { HomeServiceSummary } from "./HomePageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildHomePageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, LEGACY_SERVICE_REDIRECTS } from "@/lib/seo/seoRepository";
import { getPublishedServices } from "@/lib/services/serviceRepository";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/");
}

export default async function HomePage() {
  const [homeContent, globalContent, allServices] = await Promise.all([
    getPageContent("home"),
    getGlobalContent(),
    getPublishedServices(),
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

  const graph = buildHomePageGraph();

  return (
    <>
      <JsonLd data={graph} />
      <HomePageClient
        content={homeContent}
        globalContent={globalContent}
        services={canonicalServices}
      />
    </>
  );
}
