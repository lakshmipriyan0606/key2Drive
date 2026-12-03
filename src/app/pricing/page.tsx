import type { Metadata } from "next";
import TariffsPageClient from "../tariffs/TariffsPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildSubPageGraph, getServiceSchema } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/pricing");
}

export default async function PricingPage() {
  const seo = await getSeoPageByPath("/pricing");
  const graph = buildSubPageGraph({
    path: "/pricing",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "WebPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Pricing & Tariffs", url: "/pricing" },
    ],
    extraNodes: [getServiceSchema(false)],
  });

  return (
    <>
      <JsonLd data={graph} />
      <TariffsPageClient />
    </>
  );
}
