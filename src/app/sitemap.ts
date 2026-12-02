import type { MetadataRoute } from "next";
import { getPublishedServices } from "@/lib/services/serviceRepository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.key2drivers.in";
  const lastModified = new Date();

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/book`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  try {
    const services = await getPublishedServices();
    const serviceRoutes: MetadataRoute.Sitemap = services
      .filter((s) => s.status === "PUBLISHED" && s.seo?.robotsIndex !== false)
      .map((s) => ({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: s.updatedAt || lastModified,
        changeFrequency: "weekly",
        priority: 0.9,
      }));

    return [...coreRoutes, ...serviceRoutes];
  } catch (err) {
    console.warn("Dynamic sitemap generation error:", err);
    return coreRoutes;
  }
}
