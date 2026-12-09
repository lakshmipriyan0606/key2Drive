import type { Metadata } from "next";
import TariffsPageClient from "../tariffs/TariffsPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/pricing");
}

export default async function PricingPage() {
  const [seo, globalContent] = await Promise.all([
    getSeoPageByPath("/pricing"),
    getGlobalContent(),
  ]);
  const graph = buildSubPageGraph({
    path: "/pricing",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "WebPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Pricing & Tariffs", url: "/pricing" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <TariffsPageClient globalContent={globalContent} />
    </>
  );
}
