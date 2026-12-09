import React from "react";
import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";
import { getGlobalContent, getPageContent } from "@/lib/cms/pageContentRepository";
import { buildSubPageGraph } from "@/lib/seo/schema";
import { buildCorePageMetadata, getSeoPageByPath } from "@/lib/seo/seoRepository";
import BlogListClient from "./BlogListClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildCorePageMetadata("/blog");
}

export default async function BlogPage() {
  const [posts, seo, blogContent, globalContent] = await Promise.all([
    getPublishedBlogs(),
    getSeoPageByPath("/blog"),
    getPageContent("blogOverview"),
    getGlobalContent(),
  ]);
  const graph = buildSubPageGraph({
    path: "/blog",
    name: seo.metaTitle,
    description: seo.metaDescription,
    pageType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Blog", url: "/blog" },
    ],
  });

  return (
    <>
      <JsonLd data={graph} />
      <BlogListClient
        posts={posts}
        headerContent={blogContent}
        globalContent={globalContent}
      />
    </>
  );
}
