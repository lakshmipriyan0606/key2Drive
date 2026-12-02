import { NextResponse } from "next/server";
import { getPublishedBlogs } from "@/lib/blogs/blogRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    let posts = await getPublishedBlogs();
    if (request.url) {
      const { searchParams } = new URL(request.url);
      const category = searchParams.get("category");
      const search = searchParams.get("search");
      if (category && category !== "all") {
        posts = posts.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }
      if (search && search.trim()) {
        const q = search.toLowerCase().trim();
        posts = posts.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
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
    console.error("GET /api/blogs error:", error);
    return NextResponse.json({ success: false, error: "Failed to load blogs" }, { status: 500 });
  }
}
