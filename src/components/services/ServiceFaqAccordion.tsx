"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export default function ServiceFaqAccordion({ faqs }: { faqs: ServiceFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="border border-brand-border rounded-2xl overflow-hidden bg-white transition-colors"
          >
            <button
              id={`service-faq-btn-${idx}`}
              type="button"
              onClick={() => toggle(idx)}
              className="w-full flex items-center justify-between p-5 text-left bg-brand-warm-bg/40 hover:bg-brand-warm-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange cursor-pointer"
              aria-expanded={isOpen}
              aria-controls={`service-faq-answer-${idx}`}
            >
              <span className="font-bold text-brand-navy text-sm sm:text-base pr-4">
                {faq.question}
              </span>
              <span
                className={`shrink-0 text-secondary-text transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              >
                <ChevronDown className={`w-5 h-5 ${isOpen ? "text-brand-orange" : ""}`} />
              </span>
            </button>
            <div
              id={`service-faq-answer-${idx}`}
              role="region"
              aria-labelledby={`service-faq-btn-${idx}`}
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
  );
}
