import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { requireSuperAdminSession } from "@/lib/rbac";
import { getAllAdminServices, createService } from "@/lib/services/serviceRepository";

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

export async function GET(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    let category: string | null = null;
    let status: string | null = null;
    let search: string | null = null;

    if (request && request.url) {
      const { searchParams } = new URL(request.url);
      category = searchParams.get("category");
      status = searchParams.get("status");
      search = searchParams.get("search");
    }

    let services = await getAllAdminServices();

    if (category && category !== "all") {
      services = services.filter((s) => s.category.toLowerCase() === category!.toLowerCase());
    }

    if (status && status !== "all") {
      services = services.filter((s) => s.status.toLowerCase() === status!.toLowerCase());
    }

    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      services = services.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.slug.toLowerCase().includes(q) ||
          (s.shortDescription && s.shortDescription.toLowerCase().includes(q))
      );
    }

    const formatted = services.map(formatServiceForApi);

    return NextResponse.json(
      {
        success: true,
        count: formatted.length,
        services: formatted,
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    console.error("Error fetching admin services:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error fetching services." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;
    const session = auth.session;

    const json = await request.json();

    if (!json.title || typeof json.title !== "string" || !json.title.trim()) {
      return NextResponse.json(
        { success: false, error: "Service title is required." },
        { status: 400 }
      );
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

    if (json.image && !json.imageUrl) {
      json.imageUrl = json.image;
    }

    const author = (session as any).name || (session as any).email || "Admin";
    const created = await createService(json, author);
    const formatted = formatServiceForApi(created);

    try {
      revalidatePath("/");
      revalidatePath("/services");
      revalidatePath(`/services/${created.slug}`);
      revalidatePath("/book");
      revalidatePath("/pricing");
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking outside Next request context
    }

    return NextResponse.json(
      {
        success: true,
        message: "Service created successfully.",
        service: formatted,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating service:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create service." },
      { status: 500 }
    );
  }
}
