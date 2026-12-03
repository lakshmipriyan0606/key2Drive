import type { Metadata } from "next";
import ContactPageClient from "./ContactPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/contact");
}

export default async function ContactPage() {
  const [seo, contactContent, globalContent] = await Promise.all([
    getSeoPageByPath("/contact"),
    getPageContent("contact"),
    getGlobalContent(),
  ]);
  const graph = buildSubPageGraph({
    path: "/contact",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "ContactPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Contact", url: "/contact" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <ContactPageClient content={contactContent} globalContent={globalContent} />
    </>
  );
}
