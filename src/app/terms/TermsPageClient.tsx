"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, AlertTriangle, ShieldCheck } from "lucide-react";
import { accordionContentVariants } from "@/lib/motion/variants";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import {
  DEFAULT_TERMS_CONTENT,
  TermsPageContent,
} from "@/lib/cms/pageContentDefaults";

export default function TermsPageClient({
  content = DEFAULT_TERMS_CONTENT,
}: {
  content?: TermsPageContent;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(
    content.sections[0]?.id ?? 1
  );

  const toggleSection = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-warm-bg">
      <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]} />

      {/* Editorial Hero Header */}
      <section className="bg-brand-navy text-white relative overflow-hidden py-10 sm:py-14 border-b border-brand-navy-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-3">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight text-balance">
                {content.heroTitle}
              </h1>
              <p className="text-white/75 text-sm sm:text-base max-w-2xl leading-relaxed font-normal">
                {content.heroSubtitle}
              </p>
            </div>

            <div className="md:col-span-4 hidden md:block">
              <div className="rounded-2xl bg-white/5 border border-white/15 p-5 space-y-3 backdrop-blur-sm text-left">
                <div className="w-10 h-10 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="text-sm font-bold text-white">{content.summaryCardTitle}</div>
                <p className="text-xs text-white/75 leading-relaxed">{content.summaryCardBody}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client Review Notice Banner */}
      <div className="bg-amber-50 border-b border-amber-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <span className="font-bold">{content.noticeTitle} </span>
              {content.noticeBody}
            </div>
          </div>
        </div>
      </div>

      {/* Accordion List */}
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {content.sections.map((section) => {
            const isExpanded = expandedId === section.id;
            return (
              <div
                key={section.id}
                className="bg-white rounded-xl border border-brand-border overflow-hidden shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-gray-300"
              >
                <button
                  id={`terms-btn-${section.id}`}
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                  aria-expanded={isExpanded}
                  aria-controls={`terms-panel-${section.id}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-brand-navy">
                      {section.id}. {section.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transform transition-transform duration-200 ${
                      isExpanded ? "rotate-180 text-brand-orange" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      id={`terms-panel-${section.id}`}
                      role="region"
                      aria-labelledby={`terms-btn-${section.id}`}
                      initial="collapsed"
                      animate="expanded"
                      exit="collapsed"
                      variants={accordionContentVariants}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-2 border-t border-brand-border/60 bg-brand-warm-bg/30 space-y-2">
                        {section.content.map((paragraph, idx) => (
                          <p
                            key={idx}
                            className="text-xs sm:text-sm text-secondary-text leading-relaxed"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
