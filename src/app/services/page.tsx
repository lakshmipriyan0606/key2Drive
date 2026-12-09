import type { Metadata } from "next";
import ServicesPageClient, { ServiceItem } from "./ServicesPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph } from "@/lib/seo/schema";
import {
  buildCorePageMetadata,
  getSeoPageByPath,
  LEGACY_SERVICE_REDIRECTS,
} from "@/lib/seo/seoRepository";
import { getPublishedServices } from "@/lib/services/serviceRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/services");
}

export default async function ServicesPage() {
  const [seo, servicesContent, globalContent, publishedServices] = await Promise.all([
    getSeoPageByPath("/services"),
    getPageContent("servicesOverview"),
    getGlobalContent(),
    getPublishedServices(),
  ]);

  const canonicalServices: ServiceItem[] = publishedServices
    .filter((s) => !Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug))
    .map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      tagline: s.tagline || s.shortDescription || "",
      description: s.shortDescription || s.description || "",
      imageUrl: s.imageUrl || s.hero?.desktopImageUrl || undefined,
      features: s.features || "[]",
      featuresList: Array.isArray(s.featuresList)
        ? s.featuresList.map((f: any) => (typeof f === "string" ? f : f?.title || "")).filter(Boolean)
        : [],
      basePrice: s.basePrice || 0,
      priceUnit: s.priceUnit || "trip",
      isActive: s.isActive,
    }));

  const graph = buildSubPageGraph({
    path: "/services",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Services", url: "/services" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <ServicesPageClient
        content={servicesContent}
        globalContent={globalContent}
        initialServices={canonicalServices}
      />
    </>
  );
}
