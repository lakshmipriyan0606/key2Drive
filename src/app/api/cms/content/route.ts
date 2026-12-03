import { NextResponse } from "next/server";
import {
  getAllPageContents,
  getPageContent,
  SitePageKey,
  VALID_PAGE_KEYS,
} from "@/lib/cms/pageContentRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const pageKeyParam = url.searchParams.get("page") as SitePageKey | null;

    if (pageKeyParam) {
      if (!VALID_PAGE_KEYS.includes(pageKeyParam)) {
        return NextResponse.json(
          { success: false, error: "Invalid CMS page key." },
          { status: 400 }
        );
      }
      const [content, global] = await Promise.all([
        getPageContent(pageKeyParam),
        pageKeyParam === "global" ? Promise.resolve(null) : getPageContent("global"),
      ]);
      return NextResponse.json(
        { success: true, pageKey: pageKeyParam, content, ...(global ? { global } : {}) },
        { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    const { contents } = await getAllPageContents();
    return NextResponse.json(
      { success: true, contents },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/cms/content error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load CMS content" },
      { status: 500 }
    );
  }
}
