"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { accordionContentVariants } from "@/lib/motion/variants";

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
              type="button"
              onClick={() => toggle(idx)}
              className="w-full flex items-center justify-between p-5 text-left bg-brand-warm-bg/40 hover:bg-brand-warm-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange cursor-pointer"
              aria-expanded={isOpen}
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
                <ChevronDown className={`w-5 h-5 ${isOpen ? "text-brand-orange" : ""}`} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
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
  );
}
