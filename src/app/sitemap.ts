import type { MetadataRoute } from "next";
import { getPublishedServices } from "@/lib/services/serviceRepository";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";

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
      url: `${baseUrl}/blog`,
      lastModified,
      changeFrequency: "weekly",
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
    const [services, blogs] = await Promise.all([
      getPublishedServices(),
      getPublishedBlogs(),
    ]);
    const serviceRoutes: MetadataRoute.Sitemap = services
      .filter((s) => s.status === "PUBLISHED" && s.seo?.robotsIndex !== false)
      .map((s) => ({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: s.updatedAt || lastModified,
        changeFrequency: "weekly",
        priority: 0.9,
      }));

    const blogRoutes: MetadataRoute.Sitemap = blogs
      .filter((b) => b.status === "PUBLISHED")
      .map((b) => ({
        url: `${baseUrl}/blog/${b.slug}`,
        lastModified: b.updatedAt ? new Date(b.updatedAt) : lastModified,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [...coreRoutes, ...serviceRoutes, ...blogRoutes];
  } catch (err) {
    console.warn("Dynamic sitemap generation error:", err);
    return coreRoutes;
  }
}
