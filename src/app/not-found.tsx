import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Car, Home, Phone } from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { CONTACT_DETAILS } from "@/lib/constants/navigation";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-brand-warm-bg flex items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-brand-border p-8 sm:p-12 shadow-sm text-center space-y-6">
        <span className="inline-block px-3.5 py-1 rounded-full bg-amber-50 text-brand-orange border border-amber-200 text-xs font-extrabold uppercase tracking-wider">
          404 · Page Not Found
        </span>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy font-manrope">
          This Page Could Not Be Found
        </h1>

        <p className="text-sm sm:text-base text-secondary-text leading-relaxed max-w-lg mx-auto">
          The page you are looking for may have moved or no longer exists. Explore our Chennai acting driver services, travel guides, or reach our 24/7 dispatch desk directly.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-navy text-white text-xs sm:text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-50 text-brand-navy border border-amber-200 text-xs sm:text-sm font-bold hover:bg-amber-100 transition-colors"
          >
            <Car className="w-4 h-4 text-brand-orange" />
            <span>Driver Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 text-brand-navy text-xs sm:text-sm font-bold hover:bg-slate-200 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-brand-orange" />
            <span>Driving Guides</span>
          </Link>
        </div>

        <div className="pt-6 border-t border-brand-border/60 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`tel:${CONTACT_DETAILS.phoneTel}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call {CONTACT_DETAILS.phoneDisplay}</span>
          </a>
          <a
            href={CONTACT_DETAILS.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-sm"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
            <span>WhatsApp Dispatch</span>
          </a>
        </div>
      </div>
    </div>
  );
}
