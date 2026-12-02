/**
 * Schema.org JSON-LD Structured Data Generators for Key2Drive
 * Target: Tamil Nadu, India
 * Path: src/lib/seo/schema.ts
 */

const BASE_URL = "https://www.key2drivers.in";
const BRAND_IMAGE = `${BASE_URL}/images/chauffeur-indian.jpg`;

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    name: "Key2Drive Mobility Solutions",
    alternateName: "Key2Drive",
    url: BASE_URL,
    logo: BRAND_IMAGE,
    image: BRAND_IMAGE,
    email: "key2drivers@gmail.com",
    telephone: "+917200132709",
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-72001-32709",
        contactType: "customer service",
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Tamil Nadu",
        },
        availableLanguage: ["English", "Tamil"],
      },
    ],
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    url: BASE_URL,
    name: "Key2Drive",
    alternateName: "Key2Drive Acting Driver Services",
    description:
      "Professional acting driver and call driver services across Tamil Nadu. Book experienced drivers for your personal car with Key2Drive.",
    inLanguage: "en-IN",
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
  };
}

export function getLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${BASE_URL}/#localbusiness`,
    name: "Key2Drive Acting Driver Services",
    image: BRAND_IMAGE,
    url: BASE_URL,
    telephone: "+917200132709",
    email: "key2drivers@gmail.com",
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Saai Avenue, Sekar Nagar, New Perungalathur",
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      postalCode: "600063",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 12.9056,
      longitude: 80.0844,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    areaServed: [
      {
        "@type": "AdministrativeArea",
        name: "Tamil Nadu",
      },
      {
        "@type": "City",
        name: "Chennai",
      },
    ],
    parentOrganization: {
      "@id": `${BASE_URL}/#organization`,
    },
  };
}

export function getServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${BASE_URL}/#service`,
    name: "Acting Driver in Chennai for Your Own Car",
    serviceType: "Acting Driver and Call Driver Services for Personal Cars",
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
    areaServed: [
      {
        "@type": "City",
        name: "Chennai",
      },
      {
        "@type": "AdministrativeArea",
        name: "Tamil Nadu",
      },
    ],
    description:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing.",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Chennai Acting Driver Services Catalog",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Hourly Acting Driver in Chennai",
            url: `${BASE_URL}/services/hourly-driver-chennai`,
            description:
              "Book a verified hourly acting driver in Chennai for shopping, hospital visits and city trips in your own car. 24/7 dispatch.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Full Day Driver in Chennai",
            url: `${BASE_URL}/services/full-day-driver-chennai`,
            description:
              "Hire a full-day driver in Chennai for your own car: 8 hours, 80 km, unlimited city stops. Verified drivers, 24/7 booking.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Chennai Airport Drop & Pickup Driver",
            url: `${BASE_URL}/services/airport-driver-chennai`,
            description:
              "Book a verified driver for your own car for Chennai Airport (MAA) drop and pickup with flight tracking.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Outstation Acting Driver Chennai",
            url: `${BASE_URL}/services/outstation-driver-chennai`,
            description:
              "Hire an experienced outstation driver in Chennai for your own car: weekend trips, temple tours, Pondicherry, Bangalore, and highway travel.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Monthly Basis Driver in Chennai",
            url: `${BASE_URL}/services/monthly-driver-chennai`,
            description:
              "Hire a verified monthly basis driver in Chennai for your car. Fixed hours, replacement driver when on leave.",
          },
        },
      ],
    },
  };
}

export interface DedicatedServiceSchemaParams {
  name: string;
  description: string;
  url: string;
  serviceType?: string;
  price?: string;
}

export function getDedicatedServiceSchema({
  name,
  description,
  url,
  serviceType = "Acting Driver Service",
  price,
}: DedicatedServiceSchemaParams) {
  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    serviceType,
    url,
    description,
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
    areaServed: [
      {
        "@type": "City",
        name: "Chennai",
      },
      {
        "@type": "AdministrativeArea",
        name: "Tamil Nadu",
      },
    ],
  };

  if (price) {
    schema.offers = {
      "@type": "Offer",
      price,
      priceCurrency: "INR",
      url,
      availability: "https://schema.org/InStock",
    };
  }

  return schema;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

