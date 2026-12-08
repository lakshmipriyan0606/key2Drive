import { NextResponse } from "next/server";
import { requireSuperAdminSession } from "@/lib/rbac";
import { cleanupMockRecords } from "@/lib/admin/mockCleanup";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const summary = await cleanupMockRecords();
    const totalRemoved =
      summary.bookingsDeleted +
      summary.enquiriesDeleted +
      summary.visitorsDeleted +
      summary.eventsDeleted;

    return NextResponse.json(
      {
        success: true,
        summary,
        totalRemoved,
        message:
          totalRemoved > 0
            ? `Removed ${summary.bookingsDeleted} mock bookings, ${summary.enquiriesDeleted} mock enquiries, and ${summary.eventsDeleted} test analytics events.`
            : "No mock/test records found. All records are clean.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/admin/cleanup-mock error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to clean up mock records." },
      { status: 500 }
    );
  }
}
