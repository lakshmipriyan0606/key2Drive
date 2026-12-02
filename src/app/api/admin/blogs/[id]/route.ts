import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { deleteBlogPost, getBlogById, updateBlogPost } from "@/lib/blogs/blogRepository";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const post = await getBlogById(id);
    if (!post) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }
    return NextResponse.json(
      { success: true, post },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/admin/blogs/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to load blog post" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ success: false, error: "Invalid request payload" }, { status: 400 });
    }

    const tags =
      body.tags === undefined
        ? undefined
        : Array.isArray(body.tags)
        ? body.tags.map(String)
        : typeof body.tags === "string"
        ? body.tags
            .split(",")
            .map((t: string) => t.trim())
            .filter(Boolean)
        : [];

    const post = await updateBlogPost(id, {
      title: body.title,
      slug: body.slug,
      excerpt: body.excerpt,
      content: body.content,
      coverImage: body.coverImage,
      coverImageAlt: body.coverImageAlt,
      category: body.category,
      tags,
      authorName: body.authorName,
      authorRole: body.authorRole,
      status: body.status,
      isFeatured: body.isFeatured,
      metaTitle: body.metaTitle,
      metaDescription: body.metaDescription,
      focusKeyword: body.focusKeyword,
      publishedAt: body.publishedAt,
    });

    if (!post) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }

    try {
      revalidatePath("/blog");
      revalidatePath(`/blog/${post.slug}`);
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      { success: true, post },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("PUT /api/admin/blogs/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to update blog post" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await getBlogById(id);
    const deleted = await deleteBlogPost(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Blog post not found" }, { status: 404 });
    }

    try {
      revalidatePath("/blog");
      if (existing?.slug) revalidatePath(`/blog/${existing.slug}`);
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      { success: true, deletedId: id },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("DELETE /api/admin/blogs/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete blog post" }, { status: 500 });
  }
}
