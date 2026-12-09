import type { Metadata } from "next";
import BookPageClient from "./BookPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/book");
}

export default async function BookingPage() {
  const seo = await getSeoPageByPath("/book");
  const graph = buildSubPageGraph({
    path: "/book",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "WebPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Book a Driver", url: "/book" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <BookPageClient />
    </>
  );
}
