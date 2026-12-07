import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { isUnoptimizedImageSrc } from "@/lib/utils";
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Car,
  ArrowLeft,
  ArrowRight,
  Eye,
  MapPin,
  Sparkles,
} from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import ServiceFaqAccordion from "@/components/services/ServiceFaqAccordion";
import ScrollRevealSection from "@/components/ui/ScrollRevealSection";
import { CONTACT_DETAILS } from "@/lib/constants/navigation";
import { getServiceBySlug, getPublishedServices } from "@/lib/services/serviceRepository";
import { buildSubPageGraph, getDedicatedServiceSchema } from "@/lib/seo/schema";
import {
  isNonProdPreviewEnv,
  LEGACY_SERVICE_REDIRECTS,
  parseKeywordsList,
} from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

const DEFAULT_SERVICE_IMAGE =
  "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop";

const SERVICE_IMAGES: Record<string, string> = {
  "hourly-driver":
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
  "full-day-driver":
    "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800&auto=format&fit=crop",
  "airport-transfer":
    "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=800&auto=format&fit=crop",
  "outstation-driver":
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop",
  "corporate-chauffeur":
    "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
  "personal-chauffeur":
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
  "monthly-driver-chennai":
    "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
};

export async function generateStaticParams() {
  const services = await getPublishedServices();
  return services
    .filter((s) => !Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug))
    .map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const service = await getServiceBySlug(slug, { allowDraft: isPreview });

  if (!service) {
    return {
      title: "Service Not Found | Key2Drive",
      robots: { index: false, follow: false },
    };
  }

  const seo = service.seo;
  const title = seo?.metaTitle || `${service.title} | Key2Drive`;
  const description =
    seo?.metaDescription ||
    service.shortDescription ||
    service.description ||
    `Hire professional, background-verified car drivers for ${service.title} across Chennai with Key2Drive.`;
  const canonicalUrl = seo?.canonicalUrl || `https://www.key2drivers.in/services/${service.slug}`;
  const ogImageUrl =
    seo?.ogImageUrl ||
    service.imageUrl ||
    SERVICE_IMAGES[service.slug] ||
    DEFAULT_SERVICE_IMAGE;
  const keywords = parseKeywordsList(seo?.focusKeyword, seo?.secondaryKeywords);

  return {
    title: {
      absolute: title,
    },
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      url: canonicalUrl,
      siteName: "Key2Drive",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: seo?.imageAlt || service.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      images: [ogImageUrl],
    },
    robots: {
      index: isPreview || isNonProdPreviewEnv() ? false : seo?.robotsIndex !== false,
      follow: isPreview || isNonProdPreviewEnv() ? false : seo?.robotsFollow !== false,
    },
  };
}

export default async function DynamicServiceDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const normalizedSlug = slug.toLowerCase().trim();
  if (!isPreview && Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, normalizedSlug)) {
    permanentRedirect(`/services/${LEGACY_SERVICE_REDIRECTS[normalizedSlug]}`);
  }

  const service = await getServiceBySlug(slug, { allowDraft: isPreview });

  if (!service) {
    notFound();
  }

  const allPublishedServices = await getPublishedServices();
  const explicitRelated = (service.relatedServices || [])
    .map((rel: any) => rel.relatedService)
    .filter((rel: any) => rel && rel.status === "PUBLISHED" && rel.slug !== service.slug);
  const relatedServicesList =
    explicitRelated.length > 0
      ? explicitRelated
      : allPublishedServices
          .filter(
            (s) =>
              s.slug !== service.slug &&
              !Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_REDIRECTS, s.slug)
          )
          .slice(0, 3);

  let coverageLocalities: string[] = [];
  if (service.coverage?.localities) {
    try {
      const parsed = JSON.parse(service.coverage.localities);
      if (Array.isArray(parsed)) {
        coverageLocalities = parsed.map(String).filter(Boolean);
      }
    } catch {
      coverageLocalities = String(service.coverage.localities)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  const visibleContentSections = (service.contentSections || []).filter(
    (sec: any) => sec.isVisible !== false && (sec.heading || sec.content)
  );
  const enabledFaqs = (service.faqs || []).filter(
    (faq: any) => faq.isEnabled !== false && faq.question && faq.answer
  );
  const benefitsList = service.benefitsList || [];

  const hero = service.hero || {};
  const cta = service.cta || {};
  const seo = service.seo;

  // Contact details & WhatsApp message
  const phoneTel = hero.phone || cta.phone || CONTACT_DETAILS.phoneTel;
  const phoneDisplay = hero.phone || cta.phone || CONTACT_DETAILS.phoneDisplay;
  const whatsappNum = hero.whatsapp || cta.whatsapp || CONTACT_DETAILS.phoneWhatsapp;
  const whatsappMsg =
    cta.whatsappMessage || `Hello Key2Drive! I would like to book ${service.title}.`;
  const whatsappUrl = `https://wa.me/${whatsappNum.replace(/\D/g, "")}?text=${encodeURIComponent(
    whatsappMsg
  )}`;

  // Images
  const primaryImage =
    service.imageUrl ||
    hero.desktopImageUrl ||
    (service as any).image ||
    SERVICE_IMAGES[service.slug] ||
    DEFAULT_SERVICE_IMAGE;

  let pageSettings: any = {};
  if (service.pageSettings) {
    try {
      pageSettings =
        typeof service.pageSettings === "string"
          ? JSON.parse(service.pageSettings)
          : service.pageSettings;
    } catch {
      pageSettings = {};
    }
  }

  const descSettings = pageSettings.description || {};
  const ctaSettings = pageSettings.cta || {};
  const secondaryImage =
    descSettings.imageUrl ||
    (hero.mobileImageUrl && hero.mobileImageUrl !== primaryImage ? hero.mobileImageUrl : null) ||
    (service.imageUrl && service.imageUrl !== primaryImage ? service.imageUrl : null);

  // Dynamic description text
  const mainDesc =
    descSettings.mainDescription ||
    service.fullDescription ||
    service.shortDescription ||
    service.description ||
    hero.description ||
    "";

  const additionalDesc =
    descSettings.additionalDescription ||
    (service.fullDescription && service.description && service.fullDescription !== service.description
      ? service.description
      : null);

  const heroHeading = hero.heading || service.title;
  const subtitle = hero.description || hero.subtitle || service.tagline || service.shortDescription || "";
  const overviewHeading = descSettings.heading || `About ${service.title}`;
  const featuresHeading = pageSettings.features?.heading || "What to Expect";
  const ctaHeading = ctaSettings.heading || `Need ${service.title} in Chennai Today?`;
  const ctaDescription =
    ctaSettings.description ||
    "Our 24/7 Chennai dispatch team is ready to assign an experienced, background-verified driver for your personal car. Contact us now for prompt doorstep arrival.";

  // Structured Data (@graph)
  const pageCanonical = seo?.canonicalUrl || `https://www.key2drivers.in/services/${service.slug}`;
  const serviceGraph = buildSubPageGraph({
    path: `/services/${service.slug}`,
    name: seo?.metaTitle || service.title,
    description: mainDesc,
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Services", url: "/services" },
      { name: service.title, url: `/services/${service.slug}` },
    ],
    extraNodes: [
      getDedicatedServiceSchema(
        {
          name: service.title,
          description: mainDesc,
          url: pageCanonical,
          serviceType: seo?.schemaType || "Acting Driver Service",
        },
        false
      ),
    ],
  });

  const isDraft = service.status === "DRAFT";

  return (
    <div className="flex flex-col min-h-screen bg-brand-warm-bg text-brand-text">
      <JsonLd data={serviceGraph} />

      {/* DRAFT PREVIEW ALERT */}
      {isDraft && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2">
          <Eye className="w-4 h-4" />
          <span>Draft Preview Mode: This service page is not yet published to the public.</span>
        </div>
      )}

      {/* BREADCRUMB NAVIGATION */}
      <PageBreadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.title },
        ]}
      />

      {/* HERO / HEADER SECTION */}
      <header className="bg-brand-navy text-white py-10 sm:py-14 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-4 text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {heroHeading}
            </h1>

            {subtitle && (
              <p className="text-base sm:text-lg text-amber-300/95 font-medium leading-relaxed">
                {subtitle}
              </p>
            )}

            {/* Quick Trust Chips */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium border border-white/10">
                <Clock className="w-3.5 h-3.5 text-brand-orange" />
                <span>24/7 Available in Chennai</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Background-Verified</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium border border-white/10">
                <Car className="w-3.5 h-3.5 text-amber-300" />
                <span>For Your Personal Car</span>
              </span>
            </div>

            {/* Action Buttons: Keep only Call and WhatsApp */}
            <div className="flex flex-wrap items-center gap-3 pt-4">
              <a
                href={`tel:${phoneTel}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-md transition-transform active:scale-95"
              >
                <Phone className="w-4 h-4 fill-current" />
                <span>Call: {phoneDisplay}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm shadow-md transition-transform active:scale-95"
              >
                <WhatsAppIcon className="w-4 h-4 fill-current" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* CORE SERVICE SHOWCASE: TITLE, DESCRIPTION, AND RELEVANT IMAGES */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <ScrollRevealSection direction="up" delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Title, Dynamic Description, and Direct Actions */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-brand-border shadow-xs space-y-6">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                    Service Overview
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                    {overviewHeading}
                  </h2>
                </div>

                {/* Dynamic Main Description */}
                {mainDesc && (
                  <div className="text-sm sm:text-base text-brand-text leading-relaxed whitespace-pre-line font-sans space-y-3">
                    {mainDesc}
                  </div>
                )}

                {/* Dynamic Additional Description (if present) */}
                {additionalDesc && (
                  <div className="text-xs sm:text-sm text-secondary-text leading-relaxed whitespace-pre-line font-sans border-t border-brand-border/60 pt-4">
                    {additionalDesc}
                  </div>
                )}

                {/* Key Driver Assurance Checklist (synced with Admin Service Features) */}
                <div className="space-y-2.5 pt-4 border-t border-brand-border/60">
                  <h3 className="font-bold text-sm text-brand-navy">{featuresHeading}</h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                    {service.featuresList && service.featuresList.length > 0 ? (
                      service.featuresList.map((feat, idx) => (
                        <li key={feat.id || idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>
                            <span className="font-medium text-brand-navy">{feat.title}</span>
                            {feat.description ? (
                              <span className="text-slate-600"> — {feat.description}</span>
                            ) : null}
                          </span>
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>RTO driving licence and residential background checked</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Specialized in manual, automatic, and premium luxury cars</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Doorstep pickup across all localities in Chennai</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Zero peak surge pricing guarantee</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>

                {/* Action Buttons on Detail Card */}
                <div className="pt-4 border-t border-brand-border/60 flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${phoneTel}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs shadow-xs transition-transform active:scale-95"
                  >
                    <Phone className="w-3.5 h-3.5 fill-current" />
                    <span>Call: {phoneDisplay}</span>
                  </a>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-xs transition-transform active:scale-95"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                    <span>WhatsApp Booking</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Relevant Images */}
            <div className="lg:col-span-5 space-y-5">
              {/* Primary Service Image */}
              <div className="rounded-3xl overflow-hidden border border-brand-border bg-white shadow-md relative group">
                <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={primaryImage}
                    alt={`${service.title} - Key2Drive Acting Driver in Chennai`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    loading="eager"
                    fetchPriority="high"
                    unoptimized={isUnoptimizedImageSrc(primaryImage)}
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs">
                    <span className="font-bold drop-shadow-sm">{service.title}</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/90 backdrop-blur-md text-white font-bold text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified Driver</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Relevant Image (if available) */}
              {secondaryImage && (
                <div className="rounded-2xl overflow-hidden border border-brand-border bg-white shadow-xs relative group">
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <Image
                      src={secondaryImage}
                      alt={`${service.title} - Additional View`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      loading="lazy"
                      unoptimized={isUnoptimizedImageSrc(secondaryImage)}
                      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </div>
                </div>
              )}

              {/* Quick Area Badge & Dynamic Coverage Localities */}
              <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs text-left space-y-2.5">
                <div className="flex items-center gap-2 text-brand-navy font-bold text-xs sm:text-sm">
                  <MapPin className="w-4 h-4 text-brand-orange shrink-0" />
                  <span>
                    {service.coverage?.heading || "Doorstep Driver Dispatch in Chennai"}
                  </span>
                </div>
                <p className="text-xs text-secondary-text leading-relaxed">
                  {service.coverage?.description ||
                    "Available across Tambaram, Velachery, Anna Nagar, Adyar, OMR, ECR, Porur, Guindy and all Chennai suburbs."}
                </p>
                {coverageLocalities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {coverageLocalities.map((loc, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full bg-brand-warm-bg border border-brand-border text-[11px] font-medium text-brand-navy"
                      >
                        {loc}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollRevealSection>

        {/* BENEFITS & USE CASES */}
        {benefitsList.length > 0 && (
          <section className="space-y-6">
            <div className="space-y-1 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Ideal For
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                Key Benefits of {service.title}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
              {benefitsList.map((benefit: any, idx: number) => (
                <div
                  key={benefit.id || idx}
                  className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs space-y-2"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-brand-orange flex items-center justify-center">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-sm text-brand-navy">{benefit.title}</h3>
                  {benefit.description && (
                    <p className="text-xs text-secondary-text leading-relaxed">
                      {benefit.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ADDITIONAL CONTENT SECTIONS */}
        {visibleContentSections.length > 0 && (
          <section className="space-y-6">
            {visibleContentSections.map((sec: any, idx: number) => (
              <div
                key={sec.id || idx}
                className="p-6 sm:p-8 rounded-3xl bg-white border border-brand-border shadow-xs space-y-3 text-left"
              >
                {sec.subheading && (
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-orange block">
                    {sec.subheading}
                  </span>
                )}
                <h2 className="text-xl sm:text-2xl font-extrabold text-brand-navy">
                  {sec.heading}
                </h2>
                <div className="text-sm text-secondary-text leading-relaxed whitespace-pre-line">
                  {sec.content}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* SERVICE FAQS */}
        {enabledFaqs.length > 0 && (
          <section className="space-y-6">
            <div className="space-y-1 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Common Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                {service.title} — Frequently Asked Questions
              </h2>
            </div>
            <ServiceFaqAccordion
              faqs={enabledFaqs.map((f: any) => ({
                question: f.question,
                answer: f.answer,
              }))}
            />
          </section>
        )}

        {/* RELATED SERVICES (INTERNAL LINKING) */}
        {relatedServicesList.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-brand-navy">
                Related Acting Driver Services in Chennai
              </h2>
              <Link
                href="/services"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange hover:underline"
              >
                <span>All Services</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
              {relatedServicesList.map((rel: any) => (
                <Link
                  key={rel.id || rel.slug}
                  href={`/services/${rel.slug}`}
                  className="p-5 rounded-2xl bg-white border border-brand-border hover:border-brand-orange/50 hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base text-brand-navy group-hover:text-brand-orange transition-colors">
                      {rel.title}
                    </h3>
                    {(rel.shortDescription || rel.description) && (
                      <p className="text-xs text-secondary-text leading-relaxed line-clamp-2">
                        {rel.shortDescription || rel.description}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-navy group-hover:text-brand-orange">
                    <span>Explore Service</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* CLEAN CONTACT CTA BANNER */}
        <ScrollRevealSection direction="up" delayMs={60}>
          <section className="p-8 sm:p-12 rounded-3xl bg-brand-navy text-white text-center space-y-5 shadow-xl">
            <div className="space-y-2 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {ctaHeading}
              </h2>
              <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                {ctaDescription}
              </p>
            </div>

            {/* Action Buttons: Only Call and WhatsApp */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={`tel:${phoneTel}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-transform active:scale-95"
              >
                <Phone className="w-4 h-4 fill-current" />
                <span>Call: {phoneDisplay}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs sm:text-sm shadow-md transition-transform active:scale-95"
              >
                <WhatsAppIcon className="w-4 h-4 fill-current" />
                <span>WhatsApp Dispatch</span>
              </a>
            </div>
          </section>
        </ScrollRevealSection>

        {/* CLEAN BACK NAVIGATION */}
        <div className="text-left pt-4">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs font-bold text-brand-navy hover:text-brand-orange transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View All Driver Services</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
