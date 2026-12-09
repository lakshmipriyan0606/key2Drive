import { NextResponse } from "next/server";
import { getServiceBySlug } from "@/lib/services/serviceRepository";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await props.params;
    const { searchParams } = new URL(request.url);
    const isPreview = searchParams.get("preview") === "true";

    let allowDraft = false;
    if (isPreview) {
      const session = await getAdminSession(request);
      allowDraft = Boolean(session);
    }

    const service = await getServiceBySlug(slug, { allowDraft });

    if (!service) {
      return NextResponse.json(
        { success: false, error: `Service '${slug}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        service,
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    console.error("Error in /api/services/[slug]:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error fetching service." },
      { status: 500 }
    );
  }
}
