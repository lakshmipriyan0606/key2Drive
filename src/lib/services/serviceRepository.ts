import prisma, { ensureCloudDbReady } from "@/lib/db";
import { cachedQuery, invalidateCacheScope } from "@/lib/cache";
import { slugify } from "@/lib/services";

export const serviceFullInclude = {
  hero: true,
  featuresList: { orderBy: { sortOrder: "asc" as const } },
  benefitsList: { orderBy: { sortOrder: "asc" as const } },
  contentSections: { orderBy: { sortOrder: "asc" as const } },
  coverage: true,
  faqs: { orderBy: { sortOrder: "asc" as const } },
  relatedServices: {
    include: {
      relatedService: {
        select: {
          id: true,
          title: true,
          slug: true,
          imageUrl: true,
          shortDescription: true,
          status: true,
        },
      },
    },
    orderBy: { sortOrder: "asc" as const },
  },
  seo: true,
  cta: true,
  tariffs: {
    select: {
      id: true,
      title: true,
      baseRate: true,
      vehicleCategory: true,
    },
  },
  _count: {
    select: { bookings: true, tariffs: true },
  },
};

export interface ServiceFullData {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription?: string | null;
  fullDescription?: string | null;
  status: string;
  isFeatured: boolean;
  imageUrl?: string | null;
  tagline: string;
  description: string;
  features: string;
  basePrice: number;
  priceUnit: string;
  isActive: boolean;
  sortOrder: number;
  pageSettings?: string | null;
  updatedBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
  hero?: any;
  featuresList?: any[];
  benefitsList?: any[];
  contentSections?: any[];
  coverage?: any;
  faqs?: any[];
  relatedServices?: any[];
  seo?: any;
  cta?: any;
  tariffs?: any[];
  _count?: { bookings: number; tariffs: number };
}

export async function getAllAdminServices(): Promise<ServiceFullData[]> {
  await ensureSeedDataPopulated();
  const services = await prisma.service.findMany({
    include: serviceFullInclude,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return services as any;
}

const SERVICES_CACHE_SCOPE = "services";
const SERVICES_PUBLISHED_KEY = "k2d:services:published";
const serviceSlugCacheKey = (slug: string) => `k2d:services:slug:${slug}`;

function reviveServiceDates<T extends { createdAt: any; updatedAt: any }>(svc: T): T {
  return {
    ...svc,
    createdAt: svc.createdAt instanceof Date ? svc.createdAt : new Date(svc.createdAt),
    updatedAt: svc.updatedAt instanceof Date ? svc.updatedAt : new Date(svc.updatedAt),
  };
}

async function invalidateServicesCache(): Promise<void> {
  await invalidateCacheScope({
    scope: SERVICES_CACHE_SCOPE,
    keys: [SERVICES_PUBLISHED_KEY],
    prefixes: ["k2d:services:slug:"],
  });
}

export async function getPublishedServices(): Promise<ServiceFullData[]> {
  const list = await cachedQuery({
    cacheKey: SERVICES_PUBLISHED_KEY,
    scope: SERVICES_CACHE_SCOPE,
    loader: async () => {
      await ensureSeedDataPopulated();
      const services = await prisma.service.findMany({
        where: {
          status: "PUBLISHED",
          isActive: true,
        },
        include: serviceFullInclude,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      return services as any[];
    },
  });
  return list.map(reviveServiceDates) as any;
}

export async function getServiceBySlug(
  slug: string,
  options: { allowDraft?: boolean } = {}
): Promise<ServiceFullData | null> {
  const normalizedSlug = slug.toLowerCase().trim();

  const fetchUncached = async (): Promise<ServiceFullData | null> => {
    await ensureSeedDataPopulated();
    const service = await prisma.service.findFirst({
      where: {
        OR: [{ slug: normalizedSlug }, { id: normalizedSlug }],
        ...(options.allowDraft ? {} : { status: "PUBLISHED", isActive: true }),
      },
      include: serviceFullInclude,
    });

    if (!service && !options.allowDraft) {
      // Check if slug matches legacy alias
      const aliasMap: Record<string, string> = {
        "hourly": "hourly-driver-chennai",
        "hourly-driver": "hourly-driver-chennai",
        "full-day": "full-day-driver-chennai",
        "full-day-driver": "full-day-driver-chennai",
        "airport": "airport-driver-chennai",
        "airport-driver": "airport-driver-chennai",
        "airport-transfer": "airport-driver-chennai",
        "outstation": "outstation-driver-chennai",
        "outstation-driver": "outstation-driver-chennai",
        "corporate": "corporate-chauffeur",
        "personal": "personal-chauffeur",
        "monthly": "monthly-driver-chennai",
        "monthly-driver": "monthly-driver-chennai",
      };
      const targetSlug = aliasMap[normalizedSlug];
      if (targetSlug) {
        return prisma.service.findFirst({
          where: { slug: targetSlug, status: "PUBLISHED", isActive: true },
          include: serviceFullInclude,
        }) as any;
      }
    }

    return service as any;
  };

  if (options.allowDraft) {
    return fetchUncached();
  }

  const cached = await cachedQuery<ServiceFullData | { __notFound: true }>({
    cacheKey: serviceSlugCacheKey(normalizedSlug),
    scope: SERVICES_CACHE_SCOPE,
    loader: async () => (await fetchUncached()) ?? { __notFound: true },
  });
  return "__notFound" in cached ? null : (reviveServiceDates(cached) as any);
}

export async function getServiceById(id: string): Promise<ServiceFullData | null> {
  const service = await prisma.service.findUnique({
    where: { id },
    include: serviceFullInclude,
  });
  return service as any;
}

export async function createService(data: any, author: string = "Admin"): Promise<ServiceFullData> {
  let baseSlug = data.slug ? slugify(data.slug) : slugify(data.title);
  if (!baseSlug) baseSlug = `service-${Date.now().toString(36)}`;

  // Ensure unique slug
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (true) {
    const existing = await prisma.service.findUnique({ where: { slug: uniqueSlug } });
    if (!existing) break;
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
  }

  const created = await prisma.service.create({
    data: {
      title: data.title,
      slug: uniqueSlug,
      category: data.category || "Hourly & Daily",
      shortDescription: data.shortDescription || "",
      fullDescription: data.fullDescription || "",
      status: data.status || "DRAFT",
      isFeatured: Boolean(data.isFeatured),
      imageUrl: data.imageUrl || data.image || null,
      tagline: data.tagline || data.shortDescription || "",
      description: data.description || data.fullDescription || "",
      features: JSON.stringify(data.featuresList?.map((f: any) => (typeof f === "string" ? f : f.title)) || []),
      basePrice: Number(data.basePrice) || 0,
      priceUnit: data.priceUnit || "trip",
      isActive: data.status !== "DRAFT",
      sortOrder: Number(data.sortOrder) || 0,
      pageSettings: typeof data.pageSettings === "object" ? JSON.stringify(data.pageSettings) : data.pageSettings || "{}",
      updatedBy: author,

      // Relational Hero
      hero: data.hero
        ? {
            create: {
              eyebrow: data.hero.eyebrow || null,
              heading: data.hero.heading || data.title,
              subtitle: data.hero.subtitle || null,
              description: data.hero.description || data.shortDescription || null,
              desktopImageUrl: data.hero.desktopImageUrl || data.imageUrl || null,
              mobileImageUrl: data.hero.mobileImageUrl || data.imageUrl || null,
              imageAlt: data.hero.imageAlt || data.title,
              imageAlignment: data.hero.imageAlignment || "right",
              bgStyle: data.hero.bgStyle || "navy",
              primaryCtaText: data.hero.primaryCtaText || "Book Driver Now",
              primaryCtaLink: data.hero.primaryCtaLink || "/book",
              secondaryCtaText: data.hero.secondaryCtaText || "Call Dispatch",
              phone: data.hero.phone || "+917200132709",
              whatsapp: data.hero.whatsapp || "+917200132709",
              showCtas: data.hero.showCtas !== false,
            },
          }
        : undefined,

      // Relational SEO
      seo: data.seo
        ? {
            create: {
              metaTitle: data.seo.metaTitle || `${data.title} | Key2Drive`,
              metaDescription: data.seo.metaDescription || data.shortDescription || "",
              focusKeyword: data.seo.focusKeyword || null,
              secondaryKeywords: data.seo.secondaryKeywords || null,
              canonicalUrl: data.seo.canonicalUrl || `https://www.key2drivers.in/services/${uniqueSlug}`,
              ogTitle: data.seo.ogTitle || data.seo.metaTitle || data.title,
              ogDescription: data.seo.ogDescription || data.seo.metaDescription || "",
              ogImageUrl: data.seo.ogImageUrl || data.imageUrl || "/images/chauffeur-indian.jpg",
              socialImageUrl: data.seo.socialImageUrl || data.imageUrl || null,
              imageAlt: data.seo.imageAlt || data.title,
              robotsIndex: data.seo.robotsIndex !== false,
              robotsFollow: data.seo.robotsFollow !== false,
              schemaType: data.seo.schemaType || "Service",
              customSchema: data.seo.customSchema || null,
            },
          }
        : undefined,

      // Relational CTA
      cta: data.cta
        ? {
            create: {
              bookingLabel: data.cta.bookingLabel || "Book Driver Online",
              bookingUrl: data.cta.bookingUrl || "/book",
              phone: data.cta.phone || "+91 72001 32709",
              whatsapp: data.cta.whatsapp || "+91 72001 32709",
              whatsappMessage: data.cta.whatsappMessage || `Hello Key2Drive! I would like to book ${data.title}.`,
              showCall: data.cta.showCall !== false,
              showWhatsapp: data.cta.showWhatsapp !== false,
              showBooking: data.cta.showBooking !== false,
            },
          }
        : undefined,

      // Relational Coverage
      coverage: data.coverage
        ? {
            create: {
              heading: data.coverage.heading || "Service Coverage in Chennai",
              description: data.coverage.description || "Stationed across major Chennai residential & IT clusters.",
              city: data.coverage.city || "Chennai",
              state: data.coverage.state || "Tamil Nadu",
              localities: Array.isArray(data.coverage.localities)
                ? JSON.stringify(data.coverage.localities)
                : typeof data.coverage.localities === "string"
                ? data.coverage.localities
                : "[]",
              isVisible: data.coverage.isVisible !== false,
            },
          }
        : undefined,

      // Relational Features
      featuresList: Array.isArray(data.featuresList)
        ? {
            create: data.featuresList.map((f: any, idx: number) => ({
              title: typeof f === "string" ? f : (typeof f?.title === "string" ? f.title : typeof f?.title?.title === "string" ? f.title.title : "Feature"),
              description: typeof f === "object" ? f.description || null : null,
              icon: typeof f === "object" ? f.icon || null : null,
              sortOrder: typeof f === "object" && typeof f.sortOrder === "number" ? f.sortOrder : idx,
            })),
          }
        : undefined,

      // Relational Benefits
      benefitsList: Array.isArray(data.benefitsList)
        ? {
            create: data.benefitsList.map((b: any, idx: number) => ({
              title: typeof b === "string" ? b : (typeof b?.title === "string" ? b.title : typeof b?.title?.title === "string" ? b.title.title : "Benefit"),
              description: typeof b === "object" ? b.description || null : null,
              icon: typeof b === "object" ? b.icon || null : null,
              sortOrder: typeof b === "object" && typeof b.sortOrder === "number" ? b.sortOrder : idx,
            })),
          }
        : undefined,

      // Relational Content Sections
      contentSections: Array.isArray(data.contentSections)
        ? {
            create: data.contentSections.map((s: any, idx: number) => ({
              heading: s.heading || "Section",
              subheading: s.subheading || null,
              content: s.content || "",
              imageUrl: s.imageUrl || null,
              imageAlt: s.imageAlt || s.heading || null,
              isVisible: s.isVisible !== false,
              sortOrder: typeof s.sortOrder === "number" ? s.sortOrder : idx,
            })),
          }
        : undefined,

      // Relational FAQs
      faqs: Array.isArray(data.faqs)
        ? {
            create: data.faqs.map((faq: any, idx: number) => ({
              question: faq.question || faq.q || "",
              answer: faq.answer || faq.a || "",
              isEnabled: faq.isEnabled !== false,
              sortOrder: typeof faq.sortOrder === "number" ? faq.sortOrder : idx,
            })),
          }
        : undefined,
    },
    include: serviceFullInclude,
  });

  await invalidateServicesCache();

  return created as any;
}

export async function updateService(
  id: string,
  data: any,
  author: string = "Admin"
): Promise<ServiceFullData> {
  const existing = await prisma.service.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: { hero: true, seo: true, cta: true, coverage: true },
  });

  if (!existing) {
    throw new Error(`Service with ID '${id}' not found`);
  }

  // Handle slug change uniqueness
  let targetSlug = existing.slug;
  if (data.slug && data.slug !== existing.slug) {
    const slugCheck = slugify(data.slug);
    const conflict = await prisma.service.findUnique({ where: { slug: slugCheck } });
    if (conflict && conflict.id !== existing.id) {
      throw new Error(`The slug '${slugCheck}' is already in use by another service.`);
    }
    targetSlug = slugCheck;
  }

  // Use a transaction for clean cascade replacement of nested lists
  const featuresJson = Array.isArray(data.featuresList)
    ? JSON.stringify(
        data.featuresList
          .map((f: any) => (typeof f === "string" ? f : f?.title || ""))
          .map((t: string) => t.trim())
          .filter(Boolean)
      )
    : undefined;

  const updated = await prisma.$transaction(async (tx) => {
    // 1. Update features list
    if (Array.isArray(data.featuresList)) {
      await tx.serviceFeature.deleteMany({ where: { serviceId: existing.id } });
      const validFeatures = data.featuresList.filter((f: any) =>
        typeof f === "string" ? f.trim().length > 0 : Boolean(f?.title?.trim())
      );
      if (validFeatures.length > 0) {
        await tx.serviceFeature.createMany({
          data: validFeatures.map((f: any, idx: number) => ({
            serviceId: existing.id,
            title: typeof f === "string" ? f.trim() : f.title.trim(),
            description: typeof f === "object" ? f.description || null : null,
            icon: typeof f === "object" ? f.icon || null : null,
            sortOrder: typeof f === "object" && typeof f.sortOrder === "number" ? f.sortOrder : idx,
          })),
        });
      }
    }

    // 2. Update benefits list
    if (Array.isArray(data.benefitsList)) {
      await tx.serviceBenefit.deleteMany({ where: { serviceId: existing.id } });
      if (data.benefitsList.length > 0) {
        await tx.serviceBenefit.createMany({
          data: data.benefitsList.map((b: any, idx: number) => ({
            serviceId: existing.id,
            title: typeof b === "string" ? b : b.title || "Benefit",
            description: typeof b === "object" ? b.description || null : null,
            icon: typeof b === "object" ? b.icon || null : null,
            sortOrder: typeof b === "object" && typeof b.sortOrder === "number" ? b.sortOrder : idx,
          })),
        });
      }
    }

    // 3. Update content sections
    if (Array.isArray(data.contentSections)) {
      await tx.serviceContentSection.deleteMany({ where: { serviceId: existing.id } });
      if (data.contentSections.length > 0) {
        await tx.serviceContentSection.createMany({
          data: data.contentSections.map((s: any, idx: number) => ({
            serviceId: existing.id,
            heading: s.heading || "Section",
            subheading: s.subheading || null,
            content: s.content || "",
            imageUrl: s.imageUrl || null,
            imageAlt: s.imageAlt || s.heading || null,
            isVisible: s.isVisible !== false,
            sortOrder: typeof s.sortOrder === "number" ? s.sortOrder : idx,
          })),
        });
      }
    }

    // 4. Update FAQs
    if (Array.isArray(data.faqs)) {
      await tx.serviceFAQ.deleteMany({ where: { serviceId: existing.id } });
      if (data.faqs.length > 0) {
        await tx.serviceFAQ.createMany({
          data: data.faqs.map((faq: any, idx: number) => ({
            serviceId: existing.id,
            question: faq.question || faq.q || "",
            answer: faq.answer || faq.a || "",
            isEnabled: faq.isEnabled !== false,
            sortOrder: typeof faq.sortOrder === "number" ? faq.sortOrder : idx,
          })),
        });
      }
    }

    // 5. Update Related Services
    if (Array.isArray(data.relatedServiceIds)) {
      await tx.relatedService.deleteMany({ where: { serviceId: existing.id } });
      if (data.relatedServiceIds.length > 0) {
        await tx.relatedService.createMany({
          data: data.relatedServiceIds
            .filter((rid: string) => rid !== existing.id)
            .map((relatedId: string, idx: number) => ({
              serviceId: existing.id,
              relatedId,
              sortOrder: idx,
            })),
        });
      }
    }

    // 6. Upsert Hero
    if (data.hero) {
      await tx.serviceHero.upsert({
        where: { serviceId: existing.id },
        create: {
          serviceId: existing.id,
          eyebrow: data.hero.eyebrow || null,
          heading: data.hero.heading || data.title || existing.title,
          subtitle: data.hero.subtitle || null,
          description: data.hero.description || data.shortDescription || existing.shortDescription,
          desktopImageUrl: data.hero.desktopImageUrl || data.imageUrl || existing.imageUrl,
          mobileImageUrl: data.hero.mobileImageUrl || data.imageUrl || existing.imageUrl,
          imageAlt: data.hero.imageAlt || data.title || existing.title,
          imageAlignment: data.hero.imageAlignment || "right",
          bgStyle: data.hero.bgStyle || "navy",
          primaryCtaText: data.hero.primaryCtaText || "Book Driver Now",
          primaryCtaLink: data.hero.primaryCtaLink || "/book",
          secondaryCtaText: data.hero.secondaryCtaText || "Call Dispatch",
          phone: data.hero.phone || "+91 72001 32709",
          whatsapp: data.hero.whatsapp || "+91 72001 32709",
          showCtas: data.hero.showCtas !== false,
        },
        update: {
          eyebrow: data.hero.eyebrow,
          heading: data.hero.heading,
          subtitle: data.hero.subtitle,
          description: data.hero.description,
          desktopImageUrl: data.hero.desktopImageUrl,
          mobileImageUrl: data.hero.mobileImageUrl,
          imageAlt: data.hero.imageAlt,
          imageAlignment: data.hero.imageAlignment,
          bgStyle: data.hero.bgStyle,
          primaryCtaText: data.hero.primaryCtaText,
          primaryCtaLink: data.hero.primaryCtaLink,
          secondaryCtaText: data.hero.secondaryCtaText,
          phone: data.hero.phone,
          whatsapp: data.hero.whatsapp,
          showCtas: data.hero.showCtas !== false,
        },
      });
    }

    // 7. Upsert SEO
    if (data.seo) {
      await tx.serviceSEO.upsert({
        where: { serviceId: existing.id },
        create: {
          serviceId: existing.id,
          metaTitle: data.seo.metaTitle || `${data.title || existing.title} | Key2Drive`,
          metaDescription: data.seo.metaDescription || data.shortDescription || "",
          focusKeyword: data.seo.focusKeyword || null,
          secondaryKeywords: data.seo.secondaryKeywords || null,
          canonicalUrl: data.seo.canonicalUrl || `https://www.key2drivers.in/services/${targetSlug}`,
          ogTitle: data.seo.ogTitle || data.seo.metaTitle || data.title,
          ogDescription: data.seo.ogDescription || data.seo.metaDescription || "",
          ogImageUrl: data.seo.ogImageUrl || data.imageUrl || "/images/chauffeur-indian.jpg",
          socialImageUrl: data.seo.socialImageUrl || data.imageUrl || null,
          imageAlt: data.seo.imageAlt || data.title || existing.title,
          robotsIndex: data.seo.robotsIndex !== false,
          robotsFollow: data.seo.robotsFollow !== false,
          schemaType: data.seo.schemaType || "Service",
          customSchema: data.seo.customSchema || null,
        },
        update: {
          metaTitle: data.seo.metaTitle,
          metaDescription: data.seo.metaDescription,
          focusKeyword: data.seo.focusKeyword,
          secondaryKeywords: data.seo.secondaryKeywords,
          canonicalUrl: data.seo.canonicalUrl,
          ogTitle: data.seo.ogTitle,
          ogDescription: data.seo.ogDescription,
          ogImageUrl: data.seo.ogImageUrl,
          socialImageUrl: data.seo.socialImageUrl,
          imageAlt: data.seo.imageAlt,
          robotsIndex: data.seo.robotsIndex !== false,
          robotsFollow: data.seo.robotsFollow !== false,
          schemaType: data.seo.schemaType || "Service",
          customSchema: data.seo.customSchema,
        },
      });
    }

    // 8. Upsert CTA
    if (data.cta) {
      await tx.serviceCTA.upsert({
        where: { serviceId: existing.id },
        create: {
          serviceId: existing.id,
          bookingLabel: data.cta.bookingLabel || "Book Driver Online",
          bookingUrl: data.cta.bookingUrl || "/book",
          phone: data.cta.phone || "+91 72001 32709",
          whatsapp: data.cta.whatsapp || "+91 72001 32709",
          whatsappMessage: data.cta.whatsappMessage || `Hello Key2Drive! I would like to book ${existing.title}.`,
          showCall: data.cta.showCall !== false,
          showWhatsapp: data.cta.showWhatsapp !== false,
          showBooking: data.cta.showBooking !== false,
        },
        update: {
          bookingLabel: data.cta.bookingLabel,
          bookingUrl: data.cta.bookingUrl,
          phone: data.cta.phone,
          whatsapp: data.cta.whatsapp,
          whatsappMessage: data.cta.whatsappMessage,
          showCall: data.cta.showCall !== false,
          showWhatsapp: data.cta.showWhatsapp !== false,
          showBooking: data.cta.showBooking !== false,
        },
      });
    }

    // 9. Upsert Coverage
    if (data.coverage) {
      await tx.serviceCoverage.upsert({
        where: { serviceId: existing.id },
        create: {
          serviceId: existing.id,
          heading: data.coverage.heading || "Service Coverage in Chennai",
          description: data.coverage.description || "Stationed across all major Chennai clusters.",
          city: data.coverage.city || "Chennai",
          state: data.coverage.state || "Tamil Nadu",
          localities: Array.isArray(data.coverage.localities)
            ? JSON.stringify(data.coverage.localities)
            : typeof data.coverage.localities === "string"
            ? data.coverage.localities
            : "[]",
          isVisible: data.coverage.isVisible !== false,
        },
        update: {
          heading: data.coverage.heading,
          description: data.coverage.description,
          city: data.coverage.city,
          state: data.coverage.state,
          localities: Array.isArray(data.coverage.localities)
            ? JSON.stringify(data.coverage.localities)
            : typeof data.coverage.localities === "string"
            ? data.coverage.localities
            : undefined,
          isVisible: data.coverage.isVisible !== false,
        },
      });
    }

    // 10. Finally, update the core Service record
    return tx.service.update({
      where: { id: existing.id },
      data: {
        title: data.title ?? existing.title,
        slug: targetSlug,
        category: data.category ?? existing.category,
        shortDescription: data.shortDescription !== undefined ? data.shortDescription : existing.shortDescription,
        fullDescription: data.fullDescription !== undefined ? data.fullDescription : existing.fullDescription,
        status: data.status ?? existing.status,
        isFeatured: data.isFeatured !== undefined ? Boolean(data.isFeatured) : existing.isFeatured,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl : existing.imageUrl,
        tagline: (data.tagline && data.tagline.trim()) || (data.shortDescription && data.shortDescription.trim()) || existing.tagline,
        description: (data.description && data.description.trim()) || (data.fullDescription && data.fullDescription.trim()) || (data.shortDescription && data.shortDescription.trim()) || existing.description,
        features: featuresJson !== undefined ? featuresJson : existing.features,
        basePrice: data.basePrice !== undefined ? Number(data.basePrice) : existing.basePrice,
        priceUnit: data.priceUnit ?? existing.priceUnit,
        isActive: data.status ? data.status === "PUBLISHED" : existing.isActive,
        sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : existing.sortOrder,
        pageSettings: data.pageSettings !== undefined ? (typeof data.pageSettings === "object" ? JSON.stringify(data.pageSettings) : data.pageSettings) : existing.pageSettings,
        updatedBy: author,
      },
      include: serviceFullInclude,
    });
  });

  await invalidateServicesCache();

  return updated as any;
}

export async function duplicateService(id: string, author: string = "Admin"): Promise<ServiceFullData> {
  const source = await prisma.service.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: serviceFullInclude,
  });

  if (!source) {
    throw new Error(`Service with ID '${id}' not found`);
  }

  // Generate unique copy slug
  let copySlugBase = `${source.slug}-copy`;
  let copySlug = copySlugBase;
  let counter = 1;
  while (true) {
    const existing = await prisma.service.findUnique({ where: { slug: copySlug } });
    if (!existing) break;
    copySlug = `${copySlugBase}-${counter}`;
    counter++;
  }

  const duplicated = await prisma.service.create({
    data: {
      title: `${source.title} (Copy)`,
      slug: copySlug,
      category: source.category,
      shortDescription: source.shortDescription,
      fullDescription: source.fullDescription,
      status: "DRAFT",
      isFeatured: false,
      imageUrl: source.imageUrl,
      tagline: source.tagline,
      description: source.description,
      features: source.features,
      basePrice: source.basePrice,
      priceUnit: source.priceUnit,
      isActive: false,
      sortOrder: source.sortOrder + 1,
      pageSettings: source.pageSettings || "{}",
      updatedBy: author,

      hero: source.hero
        ? {
            create: {
              eyebrow: source.hero.eyebrow,
              heading: `${source.hero.heading} (Copy)`,
              subtitle: source.hero.subtitle,
              description: source.hero.description,
              desktopImageUrl: source.hero.desktopImageUrl,
              mobileImageUrl: source.hero.mobileImageUrl,
              imageAlt: source.hero.imageAlt,
              imageAlignment: source.hero.imageAlignment,
              bgStyle: source.hero.bgStyle,
              primaryCtaText: source.hero.primaryCtaText,
              primaryCtaLink: source.hero.primaryCtaLink,
              secondaryCtaText: source.hero.secondaryCtaText,
              phone: source.hero.phone,
              whatsapp: source.hero.whatsapp,
              showCtas: source.hero.showCtas,
            },
          }
        : undefined,

      seo: source.seo
        ? {
            create: {
              metaTitle: `${source.seo.metaTitle} - Copy`,
              metaDescription: source.seo.metaDescription,
              focusKeyword: source.seo.focusKeyword,
              secondaryKeywords: source.seo.secondaryKeywords,
              canonicalUrl: `https://www.key2drivers.in/services/${copySlug}`,
              ogTitle: source.seo.ogTitle,
              ogDescription: source.seo.ogDescription,
              ogImageUrl: source.seo.ogImageUrl,
              socialImageUrl: source.seo.socialImageUrl,
              imageAlt: source.seo.imageAlt,
              robotsIndex: false,
              robotsFollow: false,
              schemaType: source.seo.schemaType,
              customSchema: source.seo.customSchema,
            },
          }
        : undefined,

      cta: source.cta
        ? {
            create: {
              bookingLabel: source.cta.bookingLabel,
              bookingUrl: source.cta.bookingUrl,
              phone: source.cta.phone,
              whatsapp: source.cta.whatsapp,
              whatsappMessage: source.cta.whatsappMessage,
              showCall: source.cta.showCall,
              showWhatsapp: source.cta.showWhatsapp,
              showBooking: source.cta.showBooking,
            },
          }
        : undefined,

      coverage: source.coverage
        ? {
            create: {
              heading: source.coverage.heading,
              description: source.coverage.description,
              city: source.coverage.city,
              state: source.coverage.state,
              localities: source.coverage.localities,
              isVisible: source.coverage.isVisible,
            },
          }
        : undefined,

      featuresList:
        source.featuresList && source.featuresList.length > 0
          ? {
              create: source.featuresList.map((f: any) => ({
                title: f.title,
                description: f.description,
                icon: f.icon,
                sortOrder: f.sortOrder,
              })),
            }
          : undefined,

      benefitsList:
        source.benefitsList && source.benefitsList.length > 0
          ? {
              create: source.benefitsList.map((b: any) => ({
                title: b.title,
                description: b.description,
                icon: b.icon,
                sortOrder: b.sortOrder,
              })),
            }
          : undefined,

      contentSections:
        source.contentSections && source.contentSections.length > 0
          ? {
              create: source.contentSections.map((s: any) => ({
                heading: s.heading,
                subheading: s.subheading,
                content: s.content,
                imageUrl: s.imageUrl,
                imageAlt: s.imageAlt,
                isVisible: s.isVisible,
                sortOrder: s.sortOrder,
              })),
            }
          : undefined,

      faqs:
        source.faqs && source.faqs.length > 0
          ? {
              create: source.faqs.map((faq: any) => ({
                question: faq.question,
                answer: faq.answer,
                isEnabled: faq.isEnabled,
                sortOrder: faq.sortOrder,
              })),
            }
          : undefined,
    },
    include: serviceFullInclude,
  });

  await invalidateServicesCache();

  return duplicated as any;
}

export async function deleteService(id: string): Promise<{ deleted: boolean; slug?: string }> {
  const existing = await prisma.service.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { id: true, slug: true },
  });

  if (!existing) return { deleted: false };

  const bookingsCount = await prisma.booking.count({
    where: { serviceId: existing.id },
  });
  if (bookingsCount > 0) {
    throw new Error(
      `Cannot delete "${existing.slug}" because ${bookingsCount} booking(s) reference it. Set its status to Draft instead.`
    );
  }

  await prisma.service.delete({
    where: { id: existing.id },
  });

  await invalidateServicesCache();

  return { deleted: true, slug: existing.slug };
}

export async function togglePublishStatus(
  id: string,
  newStatus: "DRAFT" | "PUBLISHED",
  author: string = "Admin"
): Promise<ServiceFullData> {
  return updateService(
    id,
    {
      status: newStatus,
      isActive: newStatus === "PUBLISHED",
    },
    author
  );
}

// ---------------------------------------------------------------------------
// DEFAULT SEED POPULATION (Ensures all 5 main Chennai service pages are in DB)
// ---------------------------------------------------------------------------

let seedDone = false;

export async function ensureSeedDataPopulated(): Promise<void> {
  if (seedDone) return;
  seedDone = true;

  try {
    await ensureCloudDbReady();
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS service_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const seededRows = await prisma.$queryRawUnsafe<{ value: string }[]>(
      `SELECT value FROM service_meta WHERE key = 'seeded_v1' LIMIT 1`
    ).catch(() => []);
    const alreadySeeded = seededRows.length > 0;
    const existingCount = await prisma.service.count();

    if (alreadySeeded) {
      return;
    }

    // If services already exist from an earlier setup, do not re-create any services the admin deleted.
    if (existingCount > 0) {
      await prisma.$executeRawUnsafe(
        `INSERT OR IGNORE INTO service_meta (key, value) VALUES ('seeded_v1', '1')`
      );
      return;
    }

    const defaultServices = [
      {
        slug: "hourly-driver-chennai",
        title: "Hourly Acting Driver in Chennai",
        category: "Hourly & Daily",
        shortDescription:
          "Need a driver for a few hours? Key2Drive sends a background-verified acting driver to drive your personal car through Chennai traffic with zero surge pricing.",
        fullDescription:
          "Key2Drive hourly acting driver service allows you to book experienced drivers for shopping trips, business meetings, hospital visits, or evening dining in your own car across Chennai. Pay only for the hours you need with zero surge pricing and complete flexibility.",
        status: "PUBLISHED",
        isFeatured: true,
        sortOrder: 1,
        imageUrl: "/images/chauffeur-indian.jpg",
        hero: {
          eyebrow: "City Driving On Demand",
          heading: "Hourly Acting Driver in Chennai",
          subtitle: "Drive in Comfort with Your Personal Car",
          description:
            "Need a driver for just a few hours? Key2Drive sends a background-verified acting driver to drive your personal car through Chennai traffic while you shop, attend meetings, or visit a hospital.",
          desktopImageUrl: "/images/chauffeur-indian.jpg",
          mobileImageUrl: "/images/chauffeur-indian.jpg",
          imageAlt: "Hourly Acting Driver in Chennai - Key2Drive",
          imageAlignment: "right",
          bgStyle: "navy",
          primaryCtaText: "Book Hourly Driver",
          primaryCtaLink: "/book?service=hourly-driver",
          secondaryCtaText: "Call Dispatch",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          showCtas: true,
        },
        seo: {
          metaTitle: "Hourly Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
          metaDescription:
            "Book a verified hourly acting driver in Chennai for shopping, hospital visits and city trips in your own car. 24/7. Call or WhatsApp to book.",
          focusKeyword: "Hourly Acting Driver in Chennai",
          secondaryKeywords: "hourly driver chennai, hire driver for car, acting driver near me",
          canonicalUrl: "https://www.key2drivers.in/services/hourly-driver-chennai",
          ogTitle: "Hourly Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
          ogDescription: "Book a verified hourly acting driver in Chennai for shopping, hospital visits and city trips in your own car. 24/7.",
          ogImageUrl: "/images/chauffeur-indian.jpg",
          socialImageUrl: "/images/chauffeur-indian.jpg",
          imageAlt: "Hourly Acting Driver in Chennai",
          robotsIndex: true,
          robotsFollow: true,
          schemaType: "Service",
        },
        cta: {
          bookingLabel: "Book Hourly Driver",
          bookingUrl: "/book?service=hourly-driver",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          whatsappMessage: "Hello Key2Drive! I would like to book an Hourly Acting Driver in Chennai.",
          showCall: true,
          showWhatsapp: true,
          showBooking: true,
        },
        coverage: {
          heading: "Hourly Driver Coverage in Chennai",
          description: "Our hourly acting drivers are stationed across all major suburban and city clusters in Chennai.",
          city: "Chennai",
          state: "Tamil Nadu",
          localities: JSON.stringify([
            "Tambaram",
            "New Perungalathur",
            "Chromepet",
            "Pallavaram",
            "Velachery",
            "Guindy",
            "Adyar",
            "Besant Nagar",
            "Thiruvanmiyur",
            "OMR (Thoraipakkam, Sholinganallur)",
            "Porur",
            "Vanagaram",
            "Anna Nagar",
            "T. Nagar",
            "Nungambakkam",
            "Alwarpet",
          ]),
          isVisible: true,
        },
        featuresList: [
          { title: "100% Verified Drivers", description: "Comprehensive police background checks & DL verification.", icon: "ShieldCheck", sortOrder: 0 },
          { title: "Flexible Durations", description: "Book from 4 hours onwards and extend on the go.", icon: "Clock", sortOrder: 1 },
          { title: "Zero Surge Guarantee", description: "Consistent billing regardless of rain, traffic, or festivals.", icon: "CheckCircle2", sortOrder: 2 },
          { title: "All Transmission Experts", description: "Manual, automatic DCT/AT, EVs, and luxury German sedans.", icon: "Car", sortOrder: 3 },
        ],
        benefitsList: [
          { title: "Shopping & City Errands", description: "T. Nagar, Phoenix Marketcity, or Express Avenue shopping without parking queues.", icon: "ShoppingBag", sortOrder: 0 },
          { title: "Hospital & Medical Visits", description: "Caring transportation for elderly family to Apollo, MIOT, or Fortis.", icon: "HeartPulse", sortOrder: 1 },
          { title: "Evening Dinners & Late Parties", description: "Enjoy dinners along ECR or Nungambakkam knowing a sober driver brings you home safely.", icon: "GlassWater", sortOrder: 2 },
          { title: "Business Meetings Across Town", description: "Review documents or join calls while traveling between Guindy, OMR, and Ambattur.", icon: "Briefcase", sortOrder: 3 },
        ],
        contentSections: [
          {
            heading: "How Hourly Driver Booking Works",
            subheading: "3 Simple Steps to Get Your Driver",
            content: "1. Book Your Hours: Choose your pickup location, time, and initial duration.\n2. Driver Arrives at Your Door: Background-verified driver arrives 10 minutes early with ID.\n3. Drive, Wait & Pay: Driver navigates your vehicle. Extend as needed and pay fixed rates.",
            imageUrl: null,
            imageAlt: null,
            isVisible: true,
            sortOrder: 0,
          },
        ],
        faqs: [
          {
            question: "Can I extend an hourly driver booking?",
            answer: "Yes. Simply inform your driver or contact our dispatch desk. Extra hours beyond your initial package are billed at our standard transparent extra-hour rate with zero penalties.",
            isEnabled: true,
            sortOrder: 0,
          },
          {
            question: "Can the driver wait while I attend meetings or shop?",
            answer: "Yes. Waiting time during your booked hours is completely inclusive. The driver stays on standby with your vehicle in the parking lot or designated pickup area.",
            isEnabled: true,
            sortOrder: 1,
          },
          {
            question: "Can I book an hourly driver at night in Chennai?",
            answer: "Yes. Our dispatch desk is open 24/7. For trips running between 10:00 PM and 6:00 AM, a nominal night allowance applies to directly support the driver.",
            isEnabled: true,
            sortOrder: 2,
          },
          {
            question: "What types of cars can your drivers operate?",
            answer: "Our drivers are certified across all consumer vehicle classes including manual hatchbacks, automatic sedans, compact SUVs (Creta, Seltos), 7-seater MPVs, and German luxury saloons.",
            isEnabled: true,
            sortOrder: 3,
          },
        ],
      },
      {
        slug: "full-day-driver-chennai",
        title: "Full Day Driver in Chennai",
        category: "Hourly & Daily",
        shortDescription:
          "Dedicated 8-hour / 80 km personal driver for your own car in Chennai. Ideal for office commutes, weddings, shopping, and family outings with unlimited stops.",
        fullDescription:
          "Enjoy complete freedom and convenience across Chennai with a dedicated full-day personal driver for your own vehicle. With 8 hours and 80 km included, make unlimited stops across commercial, business, and residential hubs without parking anxiety.",
        status: "PUBLISHED",
        isFeatured: true,
        sortOrder: 2,
        imageUrl: "/images/tariff-airport-indian.jpg",
        hero: {
          eyebrow: "All-Day Driver Standby",
          heading: "Full Day Driver in Chennai (8 Hours / 80 km)",
          subtitle: "Dedicated Driver for Your Full Itinerary",
          description:
            "Hire a full-day driver in Chennai for your own car. 8 hours, 80 km, unlimited city stops with verified drivers and zero surge pricing.",
          desktopImageUrl: "/images/tariff-airport-indian.jpg",
          mobileImageUrl: "/images/tariff-airport-indian.jpg",
          imageAlt: "Full Day Driver in Chennai - Key2Drive",
          imageAlignment: "right",
          bgStyle: "navy",
          primaryCtaText: "Book Full Day Driver",
          primaryCtaLink: "/book?service=full-day-driver",
          secondaryCtaText: "Call Dispatch",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          showCtas: true,
        },
        seo: {
          metaTitle: "Full Day Driver in Chennai | 8 Hours / 80 km | Key2Drive",
          metaDescription:
            "Hire a full-day driver in Chennai for your own car: 8 hours, 80 km, unlimited city stops. Verified drivers, 24/7 booking, no surge.",
          focusKeyword: "Full Day Driver in Chennai",
          secondaryKeywords: "8 hour car driver, daily car driver chennai, full day acting driver",
          canonicalUrl: "https://www.key2drivers.in/services/full-day-driver-chennai",
          ogTitle: "Full Day Driver in Chennai | 8 Hours / 80 km | Key2Drive",
          ogDescription: "Hire a full-day driver in Chennai for your own car: 8 hours, 80 km, unlimited city stops. Verified drivers, 24/7 booking.",
          ogImageUrl: "/images/tariff-airport-indian.jpg",
          socialImageUrl: "/images/tariff-airport-indian.jpg",
          imageAlt: "Full Day Driver in Chennai",
          robotsIndex: true,
          robotsFollow: true,
          schemaType: "Service",
        },
        cta: {
          bookingLabel: "Book Full Day Driver",
          bookingUrl: "/book?service=full-day-driver",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          whatsappMessage: "Hello Key2Drive! I would like to book a Full Day Driver (8 Hours / 80 km) in Chennai.",
          showCall: true,
          showWhatsapp: true,
          showBooking: true,
        },
        coverage: {
          heading: "Full Day Driver Coverage Across Chennai",
          description: "Available from North to South Chennai with flexible doorstep pickup.",
          city: "Chennai",
          state: "Tamil Nadu",
          localities: JSON.stringify(["Anna Nagar", "T. Nagar", "OMR", "ECR", "Velachery", "Guindy", "Tambaram", "Ambattur", "Porur"]),
          isVisible: true,
        },
        featuresList: [
          { title: "Unlimited City Stops", description: "Visit multiple destinations without re-booking or extra drop charges.", icon: "CheckCircle2", sortOrder: 0 },
          { title: "Continuous Standby", description: "Your driver stays exclusively with your car, ready whenever you step out.", icon: "Clock", sortOrder: 1 },
          { title: "Zero Parking Stress", description: "Get dropped directly at venue entrances while the driver manages parking.", icon: "ShieldCheck", sortOrder: 2 },
          { title: "Multi-Vehicle Mastery", description: "Certified for luxury sedans, automatics, and 7-seater MPVs.", icon: "Car", sortOrder: 3 },
        ],
        benefitsList: [
          { title: "Wedding & Family Functions", description: "Guest pickups, shopping, and venue transit throughout the day.", icon: "Users", sortOrder: 0 },
          { title: "Corporate Executives", description: "Backseat office productivity traveling between multiple industrial parks.", icon: "Briefcase", sortOrder: 1 },
          { title: "Hospital Day Care", description: "Comfortable transportation for full-day clinical procedures and checkups.", icon: "HeartPulse", sortOrder: 2 },
          { title: "NRI & Tourist Transit", description: "Seamless personal mobility for visitors exploring Chennai in their vehicle.", icon: "Compass", sortOrder: 3 },
        ],
        contentSections: [],
        faqs: [
          {
            question: "What happens if my trip exceeds 8 hours or 80 km?",
            answer: "If your day extends past 8 hours or 80 km, additional time and distance are billed at transparent standard rates with zero surge or hidden penalties.",
            isEnabled: true,
            sortOrder: 0,
          },
          {
            question: "Do you have an extended 12-hour full-day package?",
            answer: "Yes. For intensive business days, client hospital procedures, or full-day wedding functions, we offer an extended 12-hour / 120 km package tailored to heavy city schedules.",
            isEnabled: true,
            sortOrder: 1,
          },
          {
            question: "Can the full-day driver make multiple stops across Chennai?",
            answer: "Yes, absolutely. The full-day package allows unlimited stops within Chennai city limits throughout your booked hours.",
            isEnabled: true,
            sortOrder: 2,
          },
        ],
      },
      {
        slug: "airport-driver-chennai",
        title: "Chennai Airport Drop & Pickup Driver",
        category: "Airport Transfers",
        shortDescription:
          "Book a verified acting driver for your own car for Chennai Airport (MAA) terminal drop and pickup with live flight tracking and 24/7 dispatch.",
        fullDescription:
          "Travel to Chennai International Airport (MAA) in the comfort of your own car without paying heavy multi-day parking fees. Our driver drops you at the terminal entrance curb, and returns your vehicle safely home to your residence parking.",
        status: "PUBLISHED",
        isFeatured: true,
        sortOrder: 3,
        imageUrl: "/images/tariff-airport-indian.jpg",
        hero: {
          eyebrow: "Flight-Tracked Transfers",
          heading: "Chennai Airport Drop and Pickup Driver",
          subtitle: "Comfortable Airport Transfers in Your Own Car",
          description:
            "Book a verified driver for your own car for Chennai Airport (MAA) drop and pickup with flight tracking, 24/7 dispatch, and safe vehicle return to your home.",
          desktopImageUrl: "/images/tariff-airport-indian.jpg",
          mobileImageUrl: "/images/tariff-airport-indian.jpg",
          imageAlt: "Chennai Airport Driver - Key2Drive",
          imageAlignment: "right",
          bgStyle: "navy",
          primaryCtaText: "Book Airport Driver",
          primaryCtaLink: "/book?service=airport-transfer",
          secondaryCtaText: "Call Dispatch",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          showCtas: true,
        },
        seo: {
          metaTitle: "Chennai Airport Drop & Pickup Driver | Key2Drive",
          metaDescription:
            "Book a verified driver for your own car for Chennai Airport (MAA) drop and pickup. On-time, flight tracking, 24/7 including early morning flights.",
          focusKeyword: "Chennai Airport Driver",
          secondaryKeywords: "airport acting driver chennai, MAA airport car pickup, airport drop driver",
          canonicalUrl: "https://www.key2drivers.in/services/airport-driver-chennai",
          ogTitle: "Chennai Airport Drop & Pickup Driver | Key2Drive",
          ogDescription: "Book a verified driver for your own car for Chennai Airport (MAA) drop and pickup. On-time, flight tracking, 24/7.",
          ogImageUrl: "/images/tariff-airport-indian.jpg",
          socialImageUrl: "/images/tariff-airport-indian.jpg",
          imageAlt: "Chennai Airport Driver",
          robotsIndex: true,
          robotsFollow: true,
          schemaType: "Service",
        },
        cta: {
          bookingLabel: "Book Airport Driver",
          bookingUrl: "/book?service=airport-transfer",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          whatsappMessage: "Hello Key2Drive! I would like to book a Chennai Airport Drop / Pickup Driver for my car.",
          showCall: true,
          showWhatsapp: true,
          showBooking: true,
        },
        coverage: {
          heading: "Airport Pickup & Drop Suburbs",
          description: "Prompt driver dispatch across all Chennai neighborhoods directly to MAA Airport.",
          city: "Chennai",
          state: "Tamil Nadu",
          localities: JSON.stringify(["Tambaram", "Chromepet", "Velachery", "Adyar", "Anna Nagar", "T. Nagar", "OMR", "Porur"]),
          isVisible: true,
        },
        featuresList: [
          { title: "Live Flight Tracking", description: "Proactive tracking of MAA Terminal 1, 2, and 4 flights.", icon: "Plane", sortOrder: 0 },
          { title: "24/7 Red-Eye Dispatch", description: "Round-the-clock service for 3:00 AM departures & late night arrivals.", icon: "Clock", sortOrder: 1 },
          { title: "Safe Return of Car Home", description: "Driver drops you at the terminal and parks your car safely back home.", icon: "ShieldCheck", sortOrder: 2 },
          { title: "Luggage Assistance", description: "Courteous assistance handling your travel bags from doorstep to curb.", icon: "Car", sortOrder: 3 },
        ],
        benefitsList: [],
        contentSections: [],
        faqs: [
          {
            question: "Do you track flight delays for airport pickups?",
            answer: "Yes. When you share your flight number during booking, our dispatch team actively monitors live flight arrival times at Chennai International Airport (MAA).",
            isEnabled: true,
            sortOrder: 0,
          },
          {
            question: "Can I book an early morning 4:00 AM airport drop in Chennai?",
            answer: "Yes, absolutely. Our dispatch operates 24 hours a day, 7 days a week. We specialize in early morning terminal drops.",
            isEnabled: true,
            sortOrder: 1,
          },
          {
            question: "How does the 'Drop & Bring Car Home' service work?",
            answer: "The driver arrives at your home, drives you and your family comfortably to Chennai Airport, drops you at departures, and safely navigates your vehicle back to your residence.",
            isEnabled: true,
            sortOrder: 2,
          },
        ],
      },
      {
        slug: "outstation-driver-chennai",
        title: "Outstation Acting Driver in Chennai",
        category: "Outstation Trips",
        shortDescription:
          "Hire an experienced highway outstation driver in Chennai for your own car: weekend getaways, temple tours, Pondicherry, Bangalore, Tirupati, and hill stations.",
        fullDescription:
          "Enjoy long-distance highway travel with peace of mind. Key2Drive provides seasoned highway drivers who know toll corridors, national expressways, and hill ghats, allowing your family to relax in your personal vehicle throughout the journey.",
        status: "PUBLISHED",
        isFeatured: true,
        sortOrder: 4,
        imageUrl: "/images/tariff-outstation-indian.jpg",
        hero: {
          eyebrow: "Highway & Intercity Specialists",
          heading: "Outstation Acting Driver in Chennai",
          subtitle: "Safe Long-Distance Highway Travel in Your Car",
          description:
            "Hire an experienced highway outstation driver in Chennai for your own car: weekend trips, temple tours, Pondicherry, Bangalore, Tirupati, and more.",
          desktopImageUrl: "/images/tariff-outstation-indian.jpg",
          mobileImageUrl: "/images/tariff-outstation-indian.jpg",
          imageAlt: "Outstation Driver - Key2Drive",
          imageAlignment: "right",
          bgStyle: "navy",
          primaryCtaText: "Book Outstation Driver",
          primaryCtaLink: "/book?service=outstation-driver",
          secondaryCtaText: "Call Dispatch",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          showCtas: true,
        },
        seo: {
          metaTitle: "Outstation Acting Driver in Chennai | Key2Drive",
          metaDescription:
            "Hire an experienced outstation driver in Chennai for your own car: weekend trips, temple tours, Pondicherry, Bangalore, Tirupati and more.",
          focusKeyword: "Outstation Acting Driver in Chennai",
          secondaryKeywords: "outstation driver chennai, highway car driver, pondicherry driver from chennai",
          canonicalUrl: "https://www.key2drivers.in/services/outstation-driver-chennai",
          ogTitle: "Outstation Acting Driver in Chennai | Key2Drive",
          ogDescription: "Hire an experienced outstation driver in Chennai for your own car: weekend trips, temple tours, Pondicherry, Bangalore, Tirupati and more.",
          ogImageUrl: "/images/tariff-outstation-indian.jpg",
          socialImageUrl: "/images/tariff-outstation-indian.jpg",
          imageAlt: "Outstation Acting Driver in Chennai",
          robotsIndex: true,
          robotsFollow: true,
          schemaType: "Service",
        },
        cta: {
          bookingLabel: "Book Outstation Driver",
          bookingUrl: "/book?service=outstation-driver",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          whatsappMessage: "Hello Key2Drive! I would like to book an Outstation Acting Driver from Chennai.",
          showCall: true,
          showWhatsapp: true,
          showBooking: true,
        },
        coverage: {
          heading: "Popular Outstation Routes from Chennai",
          description: "Experienced navigation across South India national corridors.",
          city: "Chennai",
          state: "Tamil Nadu",
          localities: JSON.stringify(["Pondicherry (ECR)", "Tirupati", "Bangalore", "Kanchipuram & Vellore", "Mahabalipuram", "Kumbakonam & Thanjavur"]),
          isVisible: true,
        },
        featuresList: [
          { title: "Highway Specialists", description: "Skilled on expressways, toll plazas, and high-speed corridors.", icon: "Compass", sortOrder: 0 },
          { title: "Ghat & Hill-Road Tested", description: "Proven mastery on hairpin bends to Yercaud, Kodaikanal, and Ooty.", icon: "ShieldCheck", sortOrder: 1 },
          { title: "Zero Fatigue Protocol", description: "Mandatory rest breaks every 3-4 hours to ensure 100% alertness.", icon: "Clock", sortOrder: 2 },
          { title: "Live Trip Sharing", description: "Continuous WhatsApp live location sharing for family peace of mind.", icon: "Car", sortOrder: 3 },
        ],
        benefitsList: [],
        contentSections: [],
        faqs: [
          {
            question: "Who pays for highway tolls, parking, and state permits?",
            answer: "Toll charges (FASTag), interstate road permits, and parking tickets are paid directly by the vehicle owner.",
            isEnabled: true,
            sortOrder: 0,
          },
          {
            question: "Does the customer need to provide food and stay for the driver?",
            answer: "For overnight trips, if you provide basic driver accommodation, only the standard daily driver bata applies. If accommodation is not provided, a nominal night halt allowance applies.",
            isEnabled: true,
            sortOrder: 1,
          },
          {
            question: "Can I book a one-way outstation drop from Chennai?",
            answer: "Yes. For one-way drops (e.g., Chennai to Bangalore or Pondicherry), the client pays the one-way driving charge plus return public transport fare for the driver.",
            isEnabled: true,
            sortOrder: 2,
          },
        ],
      },
      {
        slug: "monthly-driver-chennai",
        title: "Monthly Basis Driver in Chennai",
        category: "Monthly Retainer",
        shortDescription:
          "Hire a verified monthly basis driver in Chennai for your personal or company car. Fixed duty hours with leave replacement guarantee and zero hiring hassle.",
        fullDescription:
          "Eliminate the hassle of hiring, managing, and verifying a full-time driver. Key2Drive provides trained, police-verified monthly drivers for family office runs, daily corporate commutes, and school drops with guaranteed replacement drivers when on leave.",
        status: "PUBLISHED",
        isFeatured: true,
        sortOrder: 5,
        imageUrl: "/images/chauffeur-indian.jpg",
        hero: {
          eyebrow: "Reliable Driver Retainers",
          heading: "Monthly Basis Driver in Chennai for Your Car",
          subtitle: "Fixed Hours with Leave Replacement Guarantee",
          description:
            "Hire a verified monthly basis driver in Chennai for your car. Fixed hours, replacement driver when on leave, no hiring hassle.",
          desktopImageUrl: "/images/chauffeur-indian.jpg",
          mobileImageUrl: "/images/chauffeur-indian.jpg",
          imageAlt: "Monthly Driver - Key2Drive",
          imageAlignment: "right",
          bgStyle: "navy",
          primaryCtaText: "Enquire for Monthly Driver",
          primaryCtaLink: "/contact",
          secondaryCtaText: "Call Corporate Desk",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          showCtas: true,
        },
        seo: {
          metaTitle: "Monthly Basis Driver in Chennai | Key2Drive",
          metaDescription:
            "Hire a verified monthly basis driver in Chennai for your car. Fixed hours, replacement driver when on leave, no hiring hassle. Call to enquire.",
          focusKeyword: "Monthly Basis Driver in Chennai",
          secondaryKeywords: "monthly car driver chennai, permanent acting driver, full time car driver",
          canonicalUrl: "https://www.key2drivers.in/services/monthly-driver-chennai",
          ogTitle: "Monthly Basis Driver in Chennai | Key2Drive",
          ogDescription: "Hire a verified monthly basis driver in Chennai for your car. Fixed hours, replacement driver when on leave.",
          ogImageUrl: "/images/chauffeur-indian.jpg",
          socialImageUrl: "/images/chauffeur-indian.jpg",
          imageAlt: "Monthly Basis Driver in Chennai",
          robotsIndex: true,
          robotsFollow: true,
          schemaType: "Service",
        },
        cta: {
          bookingLabel: "Request Monthly Proposal",
          bookingUrl: "/contact",
          phone: "+91 72001 32709",
          whatsapp: "+91 72001 32709",
          whatsappMessage: "Hello Key2Drive! I would like to enquire about hiring a Monthly Basis Driver in Chennai.",
          showCall: true,
          showWhatsapp: true,
          showBooking: true,
        },
        coverage: {
          heading: "Monthly Driver Coverage in Chennai",
          description: "Full coverage across residential and business neighborhoods.",
          city: "Chennai",
          state: "Tamil Nadu",
          localities: JSON.stringify(["Nungambakkam", "Alwarpet", "Boat Club", "Poes Garden", "Anna Nagar", "Adyar", "Besant Nagar", "OMR IT Corridor"]),
          isVisible: true,
        },
        featuresList: [
          { title: "Leave Backup Guarantee", description: "Trained replacement driver dispatched whenever your regular driver takes leave.", icon: "ShieldCheck", sortOrder: 0 },
          { title: "26-Day Fixed Retainers", description: "Structured daily duty hours (8 to 10 hrs) with 1 designated weekly off.", icon: "Clock", sortOrder: 1 },
          { title: "Verified Identity & Address", description: "Background-checked with police verification and strict confidentiality.", icon: "UserCheck", sortOrder: 2 },
          { title: "Corporate Invoicing", description: "Compliant monthly tax invoices and trip logs for businesses and directors.", icon: "Building2", sortOrder: 3 },
        ],
        benefitsList: [],
        contentSections: [],
        faqs: [
          {
            question: "Can I try the monthly driver before committing to a contract?",
            answer: "Yes. We offer a 2-day paid trial period so you can evaluate the driver's driving style, punctuality, and vehicle compatibility.",
            isEnabled: true,
            sortOrder: 0,
          },
          {
            question: "What happens if the regular monthly driver takes leave or falls sick?",
            answer: "Key2Drive provides an instant replacement driver from our verified pool at zero extra charge so your daily family schedule is never disrupted.",
            isEnabled: true,
            sortOrder: 1,
          },
        ],
      },
    ];

    for (const def of defaultServices) {
      const existing = await prisma.service.findUnique({
        where: { slug: def.slug },
        include: { hero: true },
      });

      if (!existing) {
        await createService(def, "SystemSeed");
      } else if (!existing.hero) {
        // Upgrade existing service with full relational data if hero is missing
        await updateService(existing.id, def, "SystemSeed");
      }
    }

    await prisma.$executeRawUnsafe(
      `INSERT OR IGNORE INTO service_meta (key, value) VALUES ('seeded_v1', '1')`
    );
  } catch (err) {
    console.warn("ensureSeedDataPopulated error:", err);
  }
}
