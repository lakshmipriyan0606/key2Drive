import { NextResponse } from "next/server";
import { getPublishedBlogBySlug, getPublishedBlogs } from "@/lib/blogs/blogRepository";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const post = await getPublishedBlogBySlug(slug);
    if (!post) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }
    const allPosts = await getPublishedBlogs();
    const relatedPosts = allPosts.filter((p) => p.slug !== slug).slice(0, 3);
    return NextResponse.json(
      { success: true, post, relatedPosts },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/blogs/[slug] error:", error);
    return NextResponse.json({ success: false, error: "Failed to load blog post" }, { status: 500 });
  }
}
