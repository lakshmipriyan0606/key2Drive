import type { Metadata } from "next";
import ServicesPageClient from "./ServicesPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getServiceSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: {
    absolute: "Car Driver Services in Chennai | Key2Drive",
  },
  description:
    "Compare Key2Drive driver services in Chennai: hourly, full-day, airport, outstation, monthly and corporate drivers for your own car.",
  alternates: {
    canonical: "https://www.key2drivers.in/services",
  },
  openGraph: {
    title: "Car Driver Services in Chennai | Key2Drive",
    description:
      "Compare Key2Drive driver services in Chennai: hourly, full-day, airport, outstation, monthly and corporate drivers for your own car.",
    url: "https://www.key2drivers.in/services",
    siteName: "Key2Drive",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/chauffeur-indian.jpg",
        width: 1376,
        height: 768,
        alt: "Car Driver Services in Chennai - Key2Drive Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Car Driver Services in Chennai | Key2Drive",
    description:
      "Compare Key2Drive driver services in Chennai: hourly, full-day, airport, outstation, monthly and corporate drivers for your own car.",
    images: ["/images/chauffeur-indian.jpg"],
  },
};

export default function ServicesPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
  ]);

  const serviceSchema = getServiceSchema();

  return (
    <>
      <JsonLd data={[breadcrumbSchema, serviceSchema]} />
      <ServicesPageClient />
    </>
  );
}
