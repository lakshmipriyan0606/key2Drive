import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSuperAdminSession } from "@/lib/rbac";
import { updateSeoPage } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const body = await request.json().catch(() => null);
    if (!body || typeof body.path !== "string" || !body.path.startsWith("/")) {
      return NextResponse.json({ success: false, error: "Valid route path is required." }, { status: 400 });
    }

    const updated = await updateSeoPage(body.path, {
      label: body.label,
      metaTitle: body.metaTitle,
      metaDescription: body.metaDescription,
      focusKeyword: body.focusKeyword,
      canonicalUrl: body.canonicalUrl,
      ogTitle: body.ogTitle,
      ogDescription: body.ogDescription,
      ogImageUrl: body.ogImageUrl,
      robotsIndex: body.robotsIndex,
      robotsFollow: body.robotsFollow,
      inSitemap: body.inSitemap,
      schemaType: body.schemaType,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "SEO page record not found." }, { status: 404 });
    }

    try {
      revalidatePath(body.path);
      revalidatePath("/sitemap.xml");
      revalidatePath("/robots.txt");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      { success: true, page: updated },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("PUT /api/admin/seo/pages error:", error);
    return NextResponse.json({ success: false, error: "Failed to update page SEO" }, { status: 500 });
  }
}
