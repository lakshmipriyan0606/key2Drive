import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildHomePageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/");
}

export default async function HomePage() {
  const [homeContent, globalContent] = await Promise.all([
    getPageContent("home"),
    getGlobalContent(),
  ]);
  const graph = buildHomePageGraph();

  return (
    <>
      <JsonLd data={graph} />
      <HomePageClient content={homeContent} globalContent={globalContent} />
    </>
  );
}
