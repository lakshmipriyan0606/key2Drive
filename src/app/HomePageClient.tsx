"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Car,
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  BadgeIndianRupee,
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
import { accordionContentVariants } from "@/lib/motion/variants";
import {
  buildWhatsAppHref,
  DEFAULT_GLOBAL_CONTENT,
  DEFAULT_HOME_CONTENT,
  GlobalBrandContent,
  HomePageContent,
} from "@/lib/cms/pageContentDefaults";

const TRUST_ICONS = {
  shield: ShieldCheck,
  clock: Clock,
  car: Car,
  rupee: BadgeIndianRupee,
};

interface HomePageClientProps {
  content?: HomePageContent;
  globalContent?: GlobalBrandContent;
}

export default function HomePageClient({
  content = DEFAULT_HOME_CONTENT,
  globalContent = DEFAULT_GLOBAL_CONTENT,
}: HomePageClientProps) {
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
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12] text-balance"
              >
                {content.heroTitleLine1} <br />
                <span className="text-brand-orange">{content.heroTitleHighlight}</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: [0.23, 1, 0.32, 1] }}
                className="text-sm sm:text-base lg:text-lg text-white/80 max-w-xl leading-relaxed"
              >
                {content.heroSubtitle}
              </motion.p>

              {/* Conversion Actions */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2"
              >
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
              </motion.div>
            </div>

            {/* Right Column: Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <HeroVideoPlayer
                posterUrl={content.heroPosterImage}
                posterAlt={content.heroImageAlt}
                videoUrl={content.heroVideoUrl}
                showVideo={content.heroShowVideo}
                badgeVerified={content.heroBadgeVerified}
                badgeLocation={content.heroBadgeLocation}
              />
            </motion.div>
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
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="shrink-0 text-secondary-text"
                        aria-hidden="true"
                      >
                        <ChevronDown
                          className={`w-5 h-5 ${isOpen ? "text-brand-orange" : ""}`}
                        />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-answer-${index}`}
                          role="region"
                          aria-labelledby={`faq-btn-${index}`}
                          initial="collapsed"
                          animate="open"
                          exit="collapsed"
                          variants={accordionContentVariants}
                          className="overflow-hidden border-t border-brand-border/60"
                        >
                          <div className="p-5 pt-3 bg-white text-xs sm:text-sm text-secondary-text leading-relaxed">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollRevealSection>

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
