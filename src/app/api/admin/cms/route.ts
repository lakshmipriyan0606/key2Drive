import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { requireSuperAdminSession } from "@/lib/rbac";
import {
  getAllPageContents,
  resetPageContent,
  SitePageKey,
  updatePageContent,
  VALID_PAGE_KEYS,
} from "@/lib/cms/pageContentRepository";

export const dynamic = "force-dynamic";

const PAGE_REVALIDATE_MAP: Record<SitePageKey, string[]> = {
  home: ["/"],
  about: ["/about"],
  servicesOverview: ["/services"],
  contact: ["/contact"],
  blogOverview: ["/blog"],
  terms: ["/terms"],
  global: ["/", "/about", "/services", "/blog", "/book", "/contact", "/terms"],
};

function revalidateForPageKey(pageKey: SitePageKey) {
  try {
    for (const p of PAGE_REVALIDATE_MAP[pageKey] || ["/"]) {
      revalidatePath(p);
    }
    revalidatePath("/", "layout");
  } catch {
    // Non-blocking outside Next.js request lifecycle
  }
}

export async function GET(request: Request) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { contents, updatedAtByKey } = await getAllPageContents();
    return NextResponse.json(
      { success: true, contents, updatedAtByKey },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/admin/cms error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load Page Content CMS" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const body = await request.json().catch(() => null);
    if (!body || typeof body.pageKey !== "string") {
      return NextResponse.json(
        { success: false, error: "pageKey is required." },
        { status: 400 }
      );
    }

    const pageKey = body.pageKey as SitePageKey;
    if (!VALID_PAGE_KEYS.includes(pageKey)) {
      return NextResponse.json(
        { success: false, error: "Unsupported pageKey." },
        { status: 400 }
      );
    }

    const updated =
      body.action === "reset"
        ? await resetPageContent(pageKey)
        : await updatePageContent(pageKey, body.content || {});

    revalidateForPageKey(pageKey);

    return NextResponse.json(
      { success: true, pageKey, content: updated },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("PUT /api/admin/cms error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save CMS content" },
      { status: 500 }
    );
  }
}
