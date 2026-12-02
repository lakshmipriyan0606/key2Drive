import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { createBlogPost, getAllAdminBlogs } from "@/lib/blogs/blogRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    let posts = await getAllAdminBlogs();
    if (request.url) {
      const { searchParams } = new URL(request.url);
      const status = searchParams.get("status");
      const category = searchParams.get("category");
      const search = searchParams.get("search");

      if (status && status !== "all") {
        posts = posts.filter((p) => p.status.toLowerCase() === status.toLowerCase());
      }
      if (category && category !== "all") {
        posts = posts.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }
      if (search && search.trim()) {
        const q = search.toLowerCase().trim();
        posts = posts.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.slug.toLowerCase().includes(q) ||
            p.excerpt.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
    }

    return NextResponse.json(
      { success: true, posts },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/admin/blogs error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch blog posts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.title?.trim() || !body.content?.trim()) {
      return NextResponse.json(
        { success: false, error: "Title and article content are required." },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map(String)
      : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean)
      : [];

    const post = await createBlogPost({
      title: body.title,
      slug: body.slug,
      excerpt: body.excerpt || body.content.replace(/[#*_`>-]/g, "").slice(0, 160).trim(),
      content: body.content,
      coverImage: body.coverImage,
      coverImageAlt: body.coverImageAlt,
      category: body.category,
      tags,
      authorName: body.authorName,
      authorRole: body.authorRole,
      status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
      isFeatured: Boolean(body.isFeatured),
      metaTitle: body.metaTitle,
      metaDescription: body.metaDescription,
      focusKeyword: body.focusKeyword,
      publishedAt: body.publishedAt,
    });

    try {
      revalidatePath("/blog");
      revalidatePath(`/blog/${post.slug}`);
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context (e.g. unit tests)
    }

    return NextResponse.json({ success: true, post }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/blogs error:", error);
    return NextResponse.json({ success: false, error: "Failed to create blog post" }, { status: 500 });
  }
}
