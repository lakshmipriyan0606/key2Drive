import type { Metadata } from "next";
import ServicesPageClient from "./ServicesPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph, getServiceSchema } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/services");
}

export default async function ServicesPage() {
  const [seo, servicesContent, globalContent] = await Promise.all([
    getSeoPageByPath("/services"),
    getPageContent("servicesOverview"),
    getGlobalContent(),
  ]);
  const graph = buildSubPageGraph({
    path: "/services",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Services", url: "/services" },
    ],
    extraNodes: [getServiceSchema(false)],
  });

  return (
    <>
      <JsonLd data={graph} />
      <ServicesPageClient content={servicesContent} globalContent={globalContent} />
    </>
  );
}
