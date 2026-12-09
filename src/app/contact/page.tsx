import type { Metadata } from "next";
import ContactPageClient from "./ContactPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildGoogleMapsDirectionsUrl } from "@/lib/cms/mapUtils";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildContactLocationNodes, buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/contact");
}

export default async function ContactPage() {
  const [seo, contactContent, globalContent] = await Promise.all([
    getSeoPageByPath("/contact"),
    getPageContent("contact"),
    getGlobalContent(),
  ]);

  const locationNodes = buildContactLocationNodes(
    (contactContent.locations || []).map((loc) => ({
      id: loc.id,
      name: loc.name,
      address: loc.address,
      city: loc.city,
      phone: loc.phone || globalContent.phoneDisplay,
      hasMapUrl: buildGoogleMapsDirectionsUrl({
        directionsUrl: loc.directionsUrl || contactContent.mapDirectionsUrl,
        mapQuery: loc.mapQuery || contactContent.mapQuery,
        fallbackAddress: loc.address || globalContent.addressDisplay,
      }),
    }))
  );

  const graph = buildSubPageGraph({
    path: "/contact",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "ContactPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Contact", url: "/contact" },
    ],
    extraNodes: locationNodes,
  });

  return (
    <>
      <JsonLd data={graph} />
      <ContactPageClient content={contactContent} globalContent={globalContent} />
    </>
  );
}
