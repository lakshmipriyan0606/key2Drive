import { toast } from "sonner";

export interface CleanupMockResponse {
  success: boolean;
  totalRemoved?: number;
  message?: string;
  error?: string;
}

/**
 * Triggers the Super Admin mock-data cleanup endpoint after user confirmation
 * and displays toast feedback without touching real client records.
 */
export async function runMockDataCleanup(): Promise<CleanupMockResponse | null> {
  const confirmed = window.confirm(
    "Remove known automated test/mock bookings, enquiries, and localhost dev analytics? Real client records will be preserved."
  );
  if (!confirmed) return null;

  try {
    const res = await fetch("/api/admin/cleanup-mock", { method: "POST" });
    const data: CleanupMockResponse = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to clean up mock data");
    }

    if ((data.totalRemoved ?? 0) > 0) {
      toast.success(data.message || "Mock records removed.");
    } else {
      toast.info(data.message || "No mock or test records found.");
    }
    return data;
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to clean up mock data";
    toast.error(message);
    return null;
  }
}
