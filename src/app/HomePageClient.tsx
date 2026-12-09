"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Car,
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  BadgeIndianRupee,
  BookOpen,
} from "lucide-react";
import ButtonMotion from "@/components/ui/ButtonMotion";
import HeroVideoPlayer from "@/components/ui/HeroVideoPlayer";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import BookingJourneyRoadScroll from "@/components/home/BookingJourneyRoadScroll";
import ScrollRevealSection, {
  MotionStagger,
  MotionItem,
  MotionHeading,
} from "@/components/ui/ScrollRevealSection";
import {
  buildWhatsAppHref,
  DEFAULT_GLOBAL_CONTENT,
  DEFAULT_HOME_CONTENT,
  GlobalBrandContent,
  HomePageContent,
} from "@/lib/cms/pageContentDefaults";
import { useLiveCmsContent } from "@/lib/cms/useLiveCmsContent";

export interface HomeServiceSummary {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  category?: string;
}

export interface HomeBlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTimeMinutes: number;
}

const DEFAULT_HOME_SERVICES: HomeServiceSummary[] = [
  {
    id: "hourly-driver-chennai",
    slug: "hourly-driver-chennai",
    title: "Hourly Acting Driver in Chennai",
    shortDescription:
      "Flexible hourly acting drivers for shopping, hospital visits, and city errands in your own car.",
    category: "Hourly & Daily",
  },
  {
    id: "full-day-driver-chennai",
    slug: "full-day-driver-chennai",
    title: "Full Day Driver in Chennai",
    shortDescription:
      "Dedicated 8-hour / 80 km driver on standby for office commutes, weddings, and multiple city stops.",
    category: "Hourly & Daily",
  },
  {
    id: "airport-driver-chennai",
    slug: "airport-driver-chennai",
    title: "Chennai Airport Drop & Pickup Driver",
    shortDescription:
      "24/7 flight-tracked MAA airport terminal drops and pickups with safe vehicle return to your home.",
    category: "Airport Transfers",
  },
  {
    id: "outstation-driver-chennai",
    slug: "outstation-driver-chennai",
    title: "Outstation Acting Driver in Chennai",
    shortDescription:
      "Experienced highway drivers for Pondicherry, Tirupati, Bengaluru, and Tamil Nadu family road trips.",
    category: "Outstation Trips",
  },
  {
    id: "monthly-driver-chennai",
    slug: "monthly-driver-chennai",
    title: "Monthly Basis Driver in Chennai",
    shortDescription:
      "Verified full-time monthly retainer drivers with fixed duty hours and guaranteed leave replacement.",
    category: "Monthly Retainer",
  },
  {
    id: "corporate-chauffeur",
    slug: "corporate-chauffeur",
    title: "Corporate Driver Service in Chennai",
    shortDescription:
      "Dedicated executive and corporate fleet drivers with unified monthly billing and strict discretion.",
    category: "Corporate Fleet",
  },
];

const TRUST_ICONS = {
  shield: ShieldCheck,
  clock: Clock,
  car: Car,
  rupee: BadgeIndianRupee,
};

interface HomePageClientProps {
  content?: HomePageContent;
  globalContent?: GlobalBrandContent;
  services?: HomeServiceSummary[];
  guides?: HomeBlogSummary[];
}

export default function HomePageClient({
  content: initialContent = DEFAULT_HOME_CONTENT,
  globalContent: initialGlobalContent = DEFAULT_GLOBAL_CONTENT,
  services = DEFAULT_HOME_SERVICES,
  guides = [],
}: HomePageClientProps) {
  const { content, globalContent } = useLiveCmsContent(
    "home",
    initialContent,
    initialGlobalContent
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = buildWhatsAppHref(
    globalContent.whatsappNumber,
    globalContent.whatsappGreeting
  );

  return (
    <div className="flex flex-col min-h-screen bg-brand-warm-bg">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-navy text-white pt-8 pb-14 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-28">
        <div
          className="absolute inset-0 bg-radial-[at_top_right] from-brand-navy-deep/90 via-brand-navy to-brand-navy pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/3 -left-32 w-80 h-80 rounded-full bg-brand-orange/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Primary H1 & Chennai Value Proposition */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-left">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12] text-balance">
                {content.heroTitleLine1} <br />
                <span className="text-brand-orange">{content.heroTitleHighlight}</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-white/80 max-w-xl leading-relaxed">
                {content.heroSubtitle}
              </p>

              {/* Conversion Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link href={content.primaryCtaHref || "/book"} className="w-full sm:w-auto">
                  <ButtonMotion
                    variant="accent"
                    size="lg"
                    className="w-full sm:w-auto !px-8 !py-3.5 sm:!py-4 !rounded-full text-sm font-bold shadow-xl justify-center"
                    rightIcon={<ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />}
                  >
                    {content.primaryCtaLabel}
                  </ButtonMotion>
                </Link>

                <Link href={content.secondaryCtaHref || "/services"} className="w-full sm:w-auto">
                  <ButtonMotion
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto !px-7 !py-3.5 sm:!py-4 !rounded-full !bg-white/10 !text-white !border-white/20 hover:!bg-white/20 text-sm font-semibold justify-center"
                  >
                    {content.secondaryCtaLabel}
                  </ButtonMotion>
                </Link>
              </div>
            </div>

            {/* Right Column: Hero Visual */}
            <div className="lg:col-span-6 relative">
              <HeroVideoPlayer
                posterUrl={content.heroPosterImage}
                posterAlt={content.heroImageAlt}
                videoUrl={content.heroVideoUrl}
                showVideo={content.heroShowVideo}
                badgeVerified={content.heroBadgeVerified}
                badgeLocation={content.heroBadgeLocation}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING QUICK TRUST STRIP */}
      <ScrollRevealSection
        direction="up"
        delayMs={50}
        className="-mt-6 sm:-mt-8 relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-white rounded-2xl lg:rounded-full border border-brand-border shadow-xl p-3.5 sm:p-5 backdrop-blur-md">
          <MotionStagger
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:divide-x lg:divide-brand-border"
            staggerDelay={0.06}
          >
            {content.trustStrip.map((item, idx) => {
              const Icon = TRUST_ICONS[item.icon] || ShieldCheck;
              return (
                <MotionItem
                  key={`${item.title}-${idx}`}
                  className={`flex items-center gap-2.5 sm:gap-3 px-1 sm:px-2 justify-start group cursor-default ${
                    idx > 0 ? "lg:pl-6" : ""
                  }`}
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-bold text-xs sm:text-sm leading-tight text-brand-navy block group-hover:text-brand-orange transition-colors">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-secondary-text hidden sm:block truncate">
                      {item.subtitle}
                    </span>
                  </div>
                </MotionItem>
              );
            })}
          </MotionStagger>
        </div>
      </ScrollRevealSection>

      {/* 3. HOW TO BOOK AN ACTING DRIVER - INTERACTIVE JOURNEY ROAD */}
      <BookingJourneyRoadScroll
        badge={content.journeyBadge}
        heading={content.journeyHeading}
        subtitle={content.journeySubtitle}
        steps={content.journeySteps}
      />

      {/* 3B. CHENNAI ACTING DRIVER SERVICES DIRECTORY (Internal Links for Users & Search Crawlers) */}
      {services.length > 0 && (
        <section className="py-12 sm:py-16 bg-brand-warm-bg border-t border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 text-left max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                  Call Driver &amp; Acting Driver Plans
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                  Acting Driver Services in Chennai
                </h2>
                <p className="text-secondary-text text-sm sm:text-base">
                  Choose a verified car driver package tailored for city traffic, Chennai Airport (MAA) transfers, weekend outstation trips, or monthly retainers.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-navy text-white text-xs font-bold hover:bg-brand-navy-deep transition-colors"
                >
                  <span>Compare All Driver Services</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-brand-border text-brand-navy text-xs font-bold hover:border-brand-orange/60 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                  <span>Chennai Driving Guides</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
              {services.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/services/${svc.slug}`}
                  className="group p-5 rounded-2xl bg-white border border-brand-border hover:border-brand-orange/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    {svc.category && (
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                        {svc.category}
                      </span>
                    )}
                    <h3 className="text-base sm:text-lg font-extrabold text-brand-navy group-hover:text-brand-orange transition-colors">
                      {svc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-secondary-text leading-relaxed line-clamp-3">
                      {svc.shortDescription}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-navy group-hover:text-brand-orange">
                    <span>Explore {svc.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. CHENNAI SERVICE AREAS */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-16 bg-white border-y border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionHeading className="text-center space-y-2 mb-10 sm:mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                {content.areasBadge}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                {content.areasHeading}
              </h2>
              <p className="text-secondary-text text-sm sm:text-base max-w-2xl mx-auto">
                {content.areasSubtitle}
              </p>
            </MotionHeading>

            <MotionStagger
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left"
              staggerDelay={0.05}
            >
              {content.areas.map((area, idx) => (
                <MotionItem key={`${area.name}-${idx}`}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="p-5 rounded-2xl bg-brand-warm-bg/60 border border-brand-border hover:border-brand-orange/40 hover:bg-white transition-colors shadow-xs h-full flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                        <h3 className="font-bold text-sm text-brand-navy">{area.name}</h3>
                      </div>
                      <p className="text-xs text-secondary-text leading-relaxed">{area.desc}</p>
                    </div>
                  </motion.div>
                </MotionItem>
              ))}
            </MotionStagger>

            <div className="mt-8 text-center">
              <p className="text-xs text-secondary-text">
                {content.areasFooterPrompt}{" "}
                <a
                  href={`tel:${globalContent.phoneTel}`}
                  className="font-bold text-brand-orange hover:underline"
                >
                  {globalContent.phoneDisplay}
                </a>
              </p>
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* 5. ACTING DRIVER FAQS */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionHeading className="text-center space-y-2 mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                {content.faqBadge}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                {content.faqHeading}
              </h2>
              <p className="text-secondary-text text-sm sm:text-base">{content.faqSubtitle}</p>
            </MotionHeading>

            <div className="space-y-3">
              {content.faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={`${faq.question}-${index}`}
                    className="border border-brand-border rounded-2xl overflow-hidden bg-white transition-colors"
                  >
                    <button
                      id={`faq-btn-${index}`}
                      type="button"
                      onClick={() => toggleFaq(index)}
                      className="w-full flex items-center justify-between p-5 text-left bg-brand-warm-bg/40 hover:bg-brand-warm-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange cursor-pointer"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${index}`}
                    >
                      <span className="font-bold text-brand-navy text-sm sm:text-base pr-4">
                        {faq.question}
                      </span>
                      <span
                        className={`shrink-0 text-secondary-text transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown
                          className={`w-5 h-5 ${isOpen ? "text-brand-orange" : ""}`}
                        />
                      </span>
                    </button>
                    <div
                      id={`faq-answer-${index}`}
                      role="region"
                      aria-labelledby={`faq-btn-${index}`}
                      hidden={!isOpen}
                      className={isOpen ? "border-t border-brand-border/60" : "hidden"}
                    >
                      <div className="p-5 pt-3 bg-white text-xs sm:text-sm text-secondary-text leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollRevealSection>

      {/* 5B. CHENNAI ACTING DRIVER GUIDES (Internal Blog Links) */}
      {guides.length > 0 && (
        <section className="py-12 sm:py-16 bg-brand-warm-bg border-t border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 text-left">
              <div className="space-y-2 max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                  Driving Guides &amp; Local Tips
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight text-balance">
                  Chennai Acting Driver Guides
                </h2>
                <p className="text-secondary-text text-sm sm:text-base">
                  Helpful checklists on acting driver verification, Chennai Airport (MAA) transfers, transparent charges, and highway outstation trips.
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-brand-border text-brand-navy text-xs font-bold hover:border-brand-orange/60 transition-colors self-start sm:self-auto shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                <span>View All Guides</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
              {guides.map((guide) => (
                <Link
                  key={guide.id}
                  href={`/blog/${guide.slug}`}
                  className="group p-6 rounded-2xl bg-white border border-brand-border hover:border-brand-orange/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-brand-orange">
                        {guide.category}
                      </span>
                      <span className="text-secondary-text">{guide.readTimeMinutes} min read</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-brand-navy group-hover:text-brand-orange transition-colors leading-snug">
                      {guide.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-secondary-text leading-relaxed line-clamp-3">
                      {guide.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-navy group-hover:text-brand-orange">
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. FINAL CALL TO ACTION BANNER */}
      <ScrollRevealSection direction="up" delayMs={80}>
        <section className="py-12 sm:py-14 bg-brand-navy text-white text-center space-y-6 relative overflow-hidden">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <MotionHeading className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                {content.ctaHeading}
              </h2>
              <p className="text-white/80 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                {content.ctaSubtitle}
              </p>
            </MotionHeading>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link href={content.ctaPrimaryHref || "/book"}>
                <ButtonMotion
                  variant="accent"
                  size="lg"
                  className="!rounded-full !px-8 shadow-xl font-bold"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />}
                >
                  {content.ctaPrimaryLabel}
                </ButtonMotion>
              </Link>

              <motion.a
                href={`tel:${globalContent.phoneTel}`}
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange tabular-nums"
                title="Call Now for Instant Driver Dispatch"
                aria-label={`Call dispatch at ${globalContent.phoneDisplay}`}
              >
                <Phone className="w-4 h-4 text-slate-950 fill-current" aria-hidden="true" />
                <span>
                  Call: <span translate="no">{globalContent.phoneDisplay}</span>
                </span>
              </motion.a>

              <motion.a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-extrabold shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Chat on WhatsApp"
                aria-label="WhatsApp Booking with greeting"
              >
                <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                <span>WhatsApp</span>
              </motion.a>
            </div>
          </div>
        </section>
      </ScrollRevealSection>
    </div>
  );
}
