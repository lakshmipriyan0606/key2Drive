import type { Metadata } from "next";
import AboutPageClient from "./AboutPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/about");
}

export default async function AboutPage() {
  const [seo, aboutContent, globalContent] = await Promise.all([
    getSeoPageByPath("/about"),
    getPageContent("about"),
    getGlobalContent(),
  ]);
  const graph = buildSubPageGraph({
    path: "/about",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "AboutPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "About Us", url: "/about" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <AboutPageClient content={aboutContent} globalContent={globalContent} />
    </>
  );
}
