import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  getWebSiteSchema,
  getOrganizationSchema,
  getLocalBusinessSchema,
  getServiceSchema,
} from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: {
    absolute: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
  },
  description:
    "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
  alternates: {
    canonical: "https://www.key2drivers.in",
  },
  openGraph: {
    title: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    description:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
    url: "https://www.key2drivers.in",
    siteName: "Key2Drive",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/chauffeur-indian.jpg",
        width: 1376,
        height: 768,
        alt: "Acting Driver in Chennai for Your Own Car | Key2Drive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    description:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
    images: ["/images/chauffeur-indian.jpg"],
  },
};

export default function HomePage() {
  const schemas = [
    getWebSiteSchema(),
    getOrganizationSchema(),
    getLocalBusinessSchema(),
    getServiceSchema(),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <HomePageClient />
    </>
  );
}
