"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Car,
  Plane,
  Compass,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  LayoutGrid,
  List,
  Check,
  Phone,
  PhoneCall,
  Calendar,
  HelpCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ButtonMotion from "@/components/ui/ButtonMotion";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import ServiceShowcaseCard, { parseServiceFeatures } from "@/components/services/ServiceShowcaseCard";
import ScrollRevealSection, {
  MotionStagger,
  MotionItem,
  MotionHeading,
} from "@/components/ui/ScrollRevealSection";
import { SEED_SERVICES } from "@/lib/data/seedData";
import { CONTACT_DETAILS, getServiceWhatsAppUrl } from "@/lib/constants/navigation";
import {
  buildWhatsAppHref,
  DEFAULT_GLOBAL_CONTENT,
  DEFAULT_SERVICES_OVERVIEW_CONTENT,
  GlobalBrandContent,
  ServicesOverviewContent,
} from "@/lib/cms/pageContentDefaults";

interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  features: string;
  featuresList?: string[];
  basePrice: number;
  priceUnit: string;
  isActive: boolean;
}

const SERVICE_IMAGES: Record<string, string> = {
  "hourly-driver":
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
  "full-day-driver":
    "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800&auto=format&fit=crop",
  "airport-transfer":
    "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=800&auto=format&fit=crop",
  "outstation-driver":
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop",
  "corporate-services":
    "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
  "corporate-chauffeur":
    "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
  "personal-chauffeur":
    "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop",
};

const DEDICATED_SERVICE_ROUTES: Record<string, string> = {
  "hourly-driver": "/services/hourly-driver",
  "full-day-driver": "/services/full-day-driver",
  "airport-transfer": "/services/airport-transfer",
  "outstation-driver": "/services/outstation-driver",
  "corporate-chauffeur": "/services/corporate-chauffeur",
  "personal-chauffeur": "/services/personal-chauffeur",
  "monthly-driver-chennai": "/services/monthly-driver-chennai",
};

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop";

const CATEGORY_TABS = [
  { id: "all", label: "All Services" },
  { id: "hourly", label: "Hourly & Daily", slugs: ["hourly-driver", "full-day-driver"] },
  { id: "airport", label: "Airport Transfers", slugs: ["airport-transfer"] },
  { id: "outstation", label: "Outstation Trips", slugs: ["outstation-driver"] },
  { id: "corporate", label: "Corporate & Monthly", slugs: ["corporate-chauffeur", "personal-chauffeur", "corporate-services"] },
];

interface ServicesPageClientProps {
  content?: ServicesOverviewContent;
  globalContent?: GlobalBrandContent;
}

export default function ServicesPageClient({
  content = DEFAULT_SERVICES_OVERVIEW_CONTENT,
  globalContent = DEFAULT_GLOBAL_CONTENT,
}: ServicesPageClientProps = {}) {
  const whatsappUrl = buildWhatsAppHref(
    globalContent.whatsappNumber,
    globalContent.whatsappGreeting
  );
  const [services, setServices] = useState<ServiceItem[]>(SEED_SERVICES as any);
  const [loading, setLoading] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch("/api/services", { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.services) && json.services.length > 0) {
          setServices(json.services);
        }
      } catch (err) {
        console.error("Failed to load services from API", err);
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  const parseFeatures = (featuresJsonOrStr: string): string[] => {
    try {
      const parsed = JSON.parse(featuresJsonOrStr);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fallback
    }
    return featuresJsonOrStr ? featuresJsonOrStr.split(",").map((s) => s.trim()) : [];
  };

  const filteredServices = services.filter((service) => {
    if (selectedCategory === "all") return true;
    const activeTab = CATEGORY_TABS.find((t) => t.id === selectedCategory);
    if (!activeTab?.slugs) return true;
    if (activeTab.slugs.includes(service.slug)) return true;
    const lower = `${service.title} ${service.tagline || ""}`.toLowerCase();
    if (selectedCategory === "hourly" && (lower.includes("hour") || lower.includes("day"))) return true;
    if (selectedCategory === "airport" && lower.includes("airport")) return true;
    if (selectedCategory === "outstation" && (lower.includes("outstation") || lower.includes("trip") || lower.includes("highway"))) return true;
    if (selectedCategory === "corporate" && (lower.includes("corp") || lower.includes("month") || lower.includes("personal"))) return true;
    return false;
  });

  return (
    <div className="flex flex-col min-h-screen bg-brand-warm-bg">
      <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Services" }]} />

      {/* 1. EDITORIAL HERO HEADER */}
      <section className="bg-brand-navy text-white relative overflow-hidden py-10 sm:py-14 border-b border-brand-navy-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left title & subtitle */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight text-white leading-tight text-balance">
                {content.heroTitle}
              </h1>
              <p className="text-white/80 text-sm sm:text-base max-w-xl leading-relaxed font-sans font-normal">
                {content.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`tel:${globalContent.phoneTel}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition-transform active:scale-95"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Dispatch: {globalContent.phoneDisplay}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-md transition-transform active:scale-95"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            {/* Right car visual */}
            <div className="lg:col-span-5 relative hidden sm:block">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-brand-navy-deep aspect-[16/9] group">
                <img
                  src={content.heroImage}
                  alt={content.heroImageAlt}
                  width={600}
                  height={340}
                  className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-transparent to-transparent opacity-70 pointer-events-none" aria-hidden="true" />
                <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-brand-navy/85 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs">
                  <span className="font-bold text-white text-xs">{content.heroBannerTitle}</span>
                  <span className="text-emerald-400 font-bold text-[11px] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                    {content.heroBannerStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY FILTERS & SERVICES DIRECTORY */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 border-b border-brand-border pb-4">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto" role="group" aria-label="Service Categories">
              {CATEGORY_TABS.map((tab) => {
                const isSelected = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange ${
                      isSelected
                        ? "bg-brand-navy text-white shadow-sm"
                        : "bg-white text-secondary-text hover:text-brand-navy border border-brand-border"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-white border border-brand-border text-xs self-end sm:self-center">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 ${
                  viewMode === "grid" ? "bg-brand-navy text-white" : "text-secondary-text hover:text-brand-navy"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 ${
                  viewMode === "list" ? "bg-brand-navy text-white" : "text-secondary-text hover:text-brand-navy"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>

          {/* GRID VIEW */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <ServiceShowcaseCard
                  key={service.id}
                  service={service}
                  fallbackImage={SERVICE_IMAGES[service.slug] || DEFAULT_IMAGE}
                  headingAs="h2"
                />
              ))}
            </div>
          ) : (
            /* LIST VIEW */
            <div className="max-w-5xl mx-auto space-y-5 text-left">
              {filteredServices.map((service) => {
                const featureList =
                  service.featuresList && service.featuresList.length > 0
                    ? service.featuresList
                    : parseFeatures(service.features);
                const carImage =
                  (service as any).image ||
                  (service as any).imageUrl ||
                  SERVICE_IMAGES[service.slug] ||
                  DEFAULT_IMAGE;
                const servicePageUrl = `/services/${service.slug}`;

                return (
                  <motion.div
                    key={service.id}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col md:flex-row items-stretch rounded-3xl bg-white border border-brand-border overflow-hidden shadow-xs hover:shadow-lg transition-shadow duration-300 hover:border-brand-orange/40 group"
                  >
                      <Link href={servicePageUrl} className="w-full md:w-64 h-44 md:h-auto relative overflow-hidden bg-brand-navy/10 shrink-0 block">
                        <img
                          src={carImage}
                          alt={`${service.title} - Car Driver Services Chennai`}
                          className="w-full h-full object-cover object-center group-hover:scale-104 transition-transform duration-500"
                          loading="lazy"
                        />
                      </Link>

                      <div className="flex-1 p-6 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <Link href={servicePageUrl}>
                            <h2 className="text-xl font-heading font-extrabold text-brand-navy group-hover:text-brand-orange transition-colors">
                              {service.title}
                            </h2>
                          </Link>
                          <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                            {service.description || service.tagline}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {featureList.slice(0, 3).map((f, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-warm-bg border border-brand-border text-[11px] font-semibold text-brand-navy"
                            >
                              <Check className="w-3 h-3 text-emerald-500" />
                              <span>{f}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="w-full md:w-56 p-6 border-t md:border-t-0 md:border-l border-brand-border bg-brand-warm-bg/50 flex flex-col items-center justify-center text-center gap-3 shrink-0">
                        <Link href={servicePageUrl} className="w-full">
                          <ButtonMotion
                            variant="secondary"
                            size="md"
                            className="w-full !rounded-xl !py-2.5 font-bold shadow-xs text-xs"
                          >
                            View Details
                          </ButtonMotion>
                        </Link>

                        <div className="flex items-center gap-2 w-full">
                          <a
                            href={`tel:${globalContent.phoneTel}`}
                            className="flex-1 py-2 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs shadow-xs transition-colors active:scale-95 flex items-center justify-center gap-1"
                            title="Call Dispatch"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </a>

                          <a
                            href={getServiceWhatsAppUrl(service)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 px-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-xs transition-transform active:scale-95 flex items-center justify-center gap-1"
                            title={`WhatsApp for ${service.title}`}
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
