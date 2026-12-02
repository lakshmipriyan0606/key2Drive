import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { duplicateService } from "@/lib/services/serviceRepository";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await props.params;
    const duplicated = await duplicateService(id, (session as any).name || (session as any).email || "Admin");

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
