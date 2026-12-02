import React from "react";
import type { Metadata } from "next";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";
import BlogListClient from "./BlogListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acting Driver Blog & Chennai Travel Guides",
  description:
    "Read Key2Drive guides on safe acting driver hiring in Chennai, airport pickup tips, weekend outstation routes, and personal car mobility advice.",
  alternates: {
    canonical: "https://www.key2drivers.in/blog",
  },
  openGraph: {
    title: "Acting Driver Blog & Chennai Travel Guides | Key2Drive",
    description:
      "Safety tips, Chennai airport transfer advice, outstation driving checklists, and car care guides from Key2Drive.",
    url: "https://www.key2drivers.in/blog",
    type: "website",
  },
};

export default async function BlogPage() {
  const posts = await getPublishedBlogs();
  return <BlogListClient posts={posts} />;
}
