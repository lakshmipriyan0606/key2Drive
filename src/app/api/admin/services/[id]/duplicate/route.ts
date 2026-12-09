import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSuperAdminSession } from "@/lib/rbac";
import { duplicateService } from "@/lib/services/serviceRepository";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const { id } = await props.params;
    const duplicated = await duplicateService(
      id,
      auth.session.user.name || auth.session.user.email || "Super Admin"
    );

    try {
      revalidatePath("/");
      revalidatePath("/services");
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      {
        success: true,
        message: "Service duplicated successfully as Draft.",
        service: duplicated,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error duplicating service:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to duplicate service." },
      { status: 500 }
    );
  }
}
