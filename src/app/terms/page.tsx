import type { Metadata } from "next";
import TermsPageClient from "./TermsPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getPageContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/terms");
}

export default async function TermsPage() {
  const [seo, termsContent] = await Promise.all([
    getSeoPageByPath("/terms"),
    getPageContent("terms"),
  ]);
  const graph = buildSubPageGraph({
    path: "/terms",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "WebPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Terms & Conditions", url: "/terms" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <TermsPageClient content={termsContent} />
    </>
  );
}
