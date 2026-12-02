import type { Metadata } from "next";
import AboutPageClient from "./AboutPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getLocalBusinessSchema, getBreadcrumbSchema, getOrganizationSchema } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: {
    absolute: "About Us | Key2Drive Acting Driver Services in Chennai",
  },
  description:
    "Learn about Key2Drive, Chennai's trusted acting driver service for personal cars. 100% background-verified drivers, zero surge pricing, and 24/7 doorstep dispatch across Chennai.",
  alternates: {
    canonical: "https://www.key2drivers.in/about",
  },
  openGraph: {
    title: "About Us | Key2Drive Acting Driver Services in Chennai",
    description:
      "Learn about Key2Drive, Chennai's trusted acting driver service for personal cars. 100% background-verified drivers, zero surge pricing, and 24/7 doorstep dispatch.",
    url: "https://www.key2drivers.in/about",
    siteName: "Key2Drive",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/chauffeur-indian.jpg",
        width: 1376,
        height: 768,
        alt: "About Key2Drive Acting Driver Services in Chennai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us | Key2Drive Acting Driver Services in Chennai",
    description:
      "Learn about Key2Drive, Chennai's trusted acting driver service for personal cars. 100% background-verified drivers, zero surge pricing, and 24/7 doorstep dispatch.",
    images: ["/images/chauffeur-indian.jpg"],
  },
};

export default function AboutPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "About Us", url: "/about" },
  ]);

  const localBusinessSchema = getLocalBusinessSchema();
  const organizationSchema = getOrganizationSchema();

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={localBusinessSchema} />
      <JsonLd data={organizationSchema} />
      <AboutPageClient />
    </>
  );
}
