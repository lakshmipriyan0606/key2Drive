import type { Metadata } from "next";
import TariffsPageClient from "../tariffs/TariffsPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getServiceSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

const PAGE_URL = "https://www.key2drivers.in/pricing";
const CANONICAL_URL = PAGE_URL;

export const metadata: Metadata = {
  title: {
    absolute: "Acting Driver Charges in Chennai | Rates & Packages | Key2Drive",
  },
  description:
    "See Key2Drive acting driver charges in Chennai: hourly, full-day, airport, outstation and monthly rates. No surge pricing, no hidden costs.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: "Acting Driver Charges in Chennai | Rates & Packages | Key2Drive",
    description:
      "See Key2Drive acting driver charges in Chennai: hourly, full-day, airport, outstation and monthly rates. No surge pricing, no hidden costs.",
    url: CANONICAL_URL,
    siteName: "Key2Drive",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/tariff-airport-indian.jpg",
        width: 1200,
        height: 630,
        alt: "Acting Driver Charges in Chennai - Key2Drive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Acting Driver Charges in Chennai | Rates & Packages | Key2Drive",
    description:
      "See Key2Drive acting driver charges in Chennai: hourly, full-day, airport, outstation and monthly rates. No surge pricing, no hidden costs.",
    images: ["/images/tariff-airport-indian.jpg"],
  },
};

export default function PricingPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Pricing & Tariffs", url: "/pricing" },
  ]);

  const serviceSchema = getServiceSchema();

  return (
    <>
      <JsonLd data={[breadcrumbSchema, serviceSchema]} />
      <TariffsPageClient />
    </>
  );
}
