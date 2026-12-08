/**
 * Schema.org JSON-LD Structured Data Generators for Key2Drive
 * Follows unified @graph + stable @id references across pages.
 * Path: src/lib/seo/schema.ts
 */

const BASE_URL = "https://www.key2drivers.in";
const BRAND_IMAGE = `${BASE_URL}/images/about-driver-indian.jpg`;
const ORG_ID = `${BASE_URL}/#organization`;
const WEBSITE_ID = `${BASE_URL}/#website`;

export function getOrganizationSchema(includeContext = true) {
  const node: Record<string, any> = {
    "@type": "Organization",
    "@id": ORG_ID,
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
  return includeContext ? { "@context": "https://schema.org", ...node } : node;
}

export function getWebSiteSchema(includeContext = true) {
  const node: Record<string, any> = {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: BASE_URL,
    name: "Key2Drive",
    alternateName: "Key2Drive Acting Driver Services",
    description:
      "Professional acting driver and call driver services across Chennai and Tamil Nadu. Book experienced drivers for your personal car with Key2Drive.",
    inLanguage: "en-IN",
    publisher: {
      "@id": ORG_ID,
    },
  };
  return includeContext ? { "@context": "https://schema.org", ...node } : node;
}

export function getLocalBusinessSchema(includeContext = true) {
  const node: Record<string, any> = {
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
      latitude: 12.905399,
      longitude: 80.0841896,
    },
    hasMap:
      "https://www.google.com/maps/place/Key2Drive+-+Acting+Driver+services+-+Chennai,+Tamilnadu/@12.905399,80.0841896,17z/data=!3m1!4b1!4m6!3m5!1s0x3a52f59bde9a9ae1:0x5a4276cbfa7a26f3!8m2!3d12.905399!4d80.0841896!16s%2Fg%2F11z_67d42c",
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
      "@id": ORG_ID,
    },
  };
  return includeContext ? { "@context": "https://schema.org", ...node } : node;
}

export function getServiceSchema(includeContext = true) {
  const node: Record<string, any> = {
    "@type": "Service",
    "@id": `${BASE_URL}/#service`,
    name: "Acting Driver in Chennai for Your Own Car",
    serviceType: "Acting Driver and Call Driver Services for Personal Cars",
    provider: {
      "@id": ORG_ID,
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
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Full Day Driver in Chennai",
            url: `${BASE_URL}/services/full-day-driver-chennai`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Chennai Airport Drop & Pickup Driver",
            url: `${BASE_URL}/services/airport-driver-chennai`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Outstation Acting Driver Chennai",
            url: `${BASE_URL}/services/outstation-driver-chennai`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Monthly Basis Driver in Chennai",
            url: `${BASE_URL}/services/monthly-driver-chennai`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Corporate Acting Driver Service in Chennai",
            url: `${BASE_URL}/services/corporate-chauffeur`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Personal Acting Driver in Chennai",
            url: `${BASE_URL}/services/personal-chauffeur`,
          },
        },
      ],
    },
  };
  return includeContext ? { "@context": "https://schema.org", ...node } : node;
}

export interface DedicatedServiceSchemaParams {
  name: string;
  description: string;
  url: string;
  serviceType?: string;
  price?: string;
}

export function getDedicatedServiceSchema(
  { name, description, url, serviceType = "Acting Driver Service", price }: DedicatedServiceSchemaParams,
  includeContext = true
) {
  const schema: Record<string, any> = {
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    serviceType,
    url,
    description,
    provider: {
      "@id": ORG_ID,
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

  return includeContext ? { "@context": "https://schema.org", ...schema } : schema;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function getBreadcrumbSchema(
  items: BreadcrumbItem[],
  pageUrl?: string,
  includeContext = true
) {
  const normalizedUrl = pageUrl
    ? pageUrl.startsWith("http")
      ? pageUrl
      : `${BASE_URL}${pageUrl}`
    : undefined;

  const node: Record<string, any> = {
    "@type": "BreadcrumbList",
    ...(normalizedUrl ? { "@id": `${normalizedUrl}#breadcrumb` } : {}),
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url === "/" ? "" : item.url}`,
    })),
  };

  return includeContext ? { "@context": "https://schema.org", ...node } : node;
}

/**
 * Unified single @graph builder for Homepage (full Organization + LocalBusiness + WebSite + Service).
 */
export function buildHomePageGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      getWebSiteSchema(false),
      getOrganizationSchema(false),
      getLocalBusinessSchema(false),
      getServiceSchema(false),
    ],
  };
}

/**
 * Unified single @graph builder for all subpages (referencing #website and #organization by @id).
 */
export function buildSubPageGraph(params: {
  path: string;
  name: string;
  description: string;
  pageType?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  breadcrumbs: BreadcrumbItem[];
  extraNodes?: Record<string, any>[];
}) {
  const canonical = `${BASE_URL}${params.path === "/" ? "" : params.path}`;
  const breadcrumbNode = getBreadcrumbSchema(params.breadcrumbs, canonical, false);
  const webPageNode: Record<string, any> = {
    "@type": params.pageType || "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: params.name,
    description: params.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    breadcrumb: { "@id": `${canonical}#breadcrumb` },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [webPageNode, breadcrumbNode, ...(params.extraNodes || [])],
  };
}

/**
 * Compliant BlogPosting node for article reader pages (/blog/[slug]).
 */
export function buildBlogPostingNode(params: {
  slug: string;
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
}) {
  const url = `${BASE_URL}/blog/${params.slug}`;
  const imageUrl = params.image.startsWith("http") ? params.image : `${BASE_URL}${params.image}`;
  const isTeamAuthor =
    !params.authorName ||
    /key2drive|editorial|team/i.test(params.authorName);

  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: params.headline,
    description: params.description,
    image: imageUrl,
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    author: isTeamAuthor
      ? { "@id": ORG_ID }
      : {
          "@type": "Person",
          name: params.authorName,
        },
    publisher: {
      "@id": ORG_ID,
    },
    mainEntityOfPage: {
      "@id": `${url}#webpage`,
    },
  };
}

/**
 * Location Place nodes for Contact page (/contact) matching visible CMS locations and map links.
 */
export function buildContactLocationNodes(
  locations: Array<{
    id?: string;
    name: string;
    address: string;
    city?: string;
    phone?: string;
    hasMapUrl?: string;
  }>
) {
  return locations
    .filter((loc) => loc.name.trim() && loc.address.trim())
    .map((loc, idx) => ({
      "@type": "Place",
      "@id": `${BASE_URL}/contact#location-${encodeURIComponent(loc.id || String(idx + 1))}`,
      name: loc.name.trim(),
      address: {
        "@type": "PostalAddress",
        streetAddress: loc.address.trim(),
        ...(loc.city?.trim() ? { addressLocality: loc.city.trim() } : {}),
        addressCountry: "IN",
      },
      ...(loc.phone?.trim() ? { telephone: loc.phone.trim() } : {}),
      ...(loc.hasMapUrl ? { hasMap: loc.hasMapUrl } : {}),
    }));
}
