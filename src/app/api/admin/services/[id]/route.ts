import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { requireSuperAdminSession } from "@/lib/rbac";
import {
  getServiceBySlug,
  updateService,
  deleteService,
} from "@/lib/services/serviceRepository";

export const dynamic = "force-dynamic";

function formatServiceForApi(svc: any) {
  const finalImage =
    svc.imageUrl ||
    svc.image ||
    (svc.hero && svc.hero.desktopImageUrl) ||
    "/images/chauffeur-indian.jpg";

  let featuresList: string[] = [];
  if (Array.isArray(svc.featuresList) && svc.featuresList.length > 0) {
    featuresList = svc.featuresList.map((f: any) => (typeof f === "string" ? f : f.title));
  } else if (svc.features) {
    try {
      const parsed = JSON.parse(svc.features);
      if (Array.isArray(parsed)) {
        featuresList = parsed;
      }
    } catch {
      featuresList = typeof svc.features === "string" ? [svc.features] : [];
    }
  }

  let parsedPageSettings: any = {};
  if (svc.pageSettings) {
    try {
      parsedPageSettings = JSON.parse(svc.pageSettings);
    } catch {
      parsedPageSettings = {};
    }
  }

  return {
    ...svc,
    image: finalImage,
    imageUrl: finalImage,
    featuresList,
    pageSettings: parsedPageSettings,
  };
}

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const { id } = await props.params;
    const service = await getServiceBySlug(id, { allowDraft: true });

    if (!service) {
      return NextResponse.json(
        { success: false, error: `Service with ID or slug '${id}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        service: formatServiceForApi(service),
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    console.error("Error fetching admin service:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error fetching service." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;
    const session = auth.session;

    const { id } = await props.params;
    const json = await request.json();
    const author = session.user.name || session.user.email || "Super Admin";

    if (json.image && !json.imageUrl) {
      json.imageUrl = json.image;
    }

    // Support legacy 'features' array
    if (json.features && !json.featuresList && Array.isArray(json.features)) {
      json.featuresList = json.features.map((item: any, idx: number) => {
        if (typeof item === "string") {
          return { title: item, sortOrder: idx };
        }
        return {
          title: typeof item.title === "string" ? item.title : String(item.title || "Feature"),
          description: item.description || null,
          icon: item.icon || null,
          sortOrder: typeof item.displayOrder === "number" ? item.displayOrder : typeof item.sortOrder === "number" ? item.sortOrder : idx,
        };
      });
    }

    const updated = await updateService(id, json, author);

    try {
      revalidatePath("/");
      revalidatePath("/services");
      revalidatePath(`/services/${updated.slug}`);
      revalidatePath("/book");
      revalidatePath("/pricing");
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      {
        success: true,
        message: "Service updated successfully.",
        service: formatServiceForApi(updated),
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating admin service:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update service." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  return PUT(request, props);
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const { id } = await props.params;
    const result = await deleteService(id);

    if (!result.deleted) {
      return NextResponse.json(
        { success: false, error: `Service with ID or slug '${id}' not found.` },
        { status: 404 }
      );
    }

    try {
      revalidatePath("/");
      revalidatePath("/services");
      if (result.slug) {
        revalidatePath(`/services/${result.slug}`);
      }
      revalidatePath("/book");
      revalidatePath("/pricing");
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      {
        success: true,
        deleted: true,
        deletedSlug: result.slug,
        message: "Service deleted successfully.",
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    console.error("Error deleting admin service:", error);
    const msg = error?.message || "Failed to delete service.";
    const status = msg.includes("booking(s) reference it") ? 409 : 500;
    return NextResponse.json(
      { success: false, error: msg },
      { status }
    );
  }
}
