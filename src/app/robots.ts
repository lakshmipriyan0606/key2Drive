import type { MetadataRoute } from "next";
import { isNonProdPreviewEnv, SITE_BASE_URL } from "@/lib/seo/seoRepository";

export default function robots(): MetadataRoute.Robots {
  if (isNonProdPreviewEnv()) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/"],
      },
    ],
    sitemap: `${SITE_BASE_URL}/sitemap.xml`,
  };
}
