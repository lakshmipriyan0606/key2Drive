"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Phone } from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { CONTACT_DETAILS, getServiceWhatsAppUrl } from "@/lib/constants/navigation";
import { isUnoptimizedImageSrc } from "@/lib/utils";

export interface ShowcaseServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline?: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  features?: string;
  featuresList?: string[];
}

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop";

const FALLBACK_FEATURES = [
  "100% Verified Drivers",
  "Manual, Automatic & EV Experts",
];

export function parseServiceFeatures(featuresJsonOrStr?: string): string[] {
  if (!featuresJsonOrStr) return [];
  try {
    const parsed = JSON.parse(featuresJsonOrStr);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
  } catch {
    // Fallback to comma-separated string
  }
  return featuresJsonOrStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

interface ServiceShowcaseCardProps {
  service: ShowcaseServiceItem;
  fallbackImage?: string;
  headingAs?: "h2" | "h3";
}

export default function ServiceShowcaseCard({
  service,
  fallbackImage = DEFAULT_FALLBACK_IMAGE,
  headingAs = "h2",
}: ServiceShowcaseCardProps) {
  const parsed = parseServiceFeatures(service.features);
  const rawFeatures =
    service.featuresList && service.featuresList.length > 0
      ? service.featuresList
      : parsed;
  const featureList = rawFeatures.length > 0 ? rawFeatures : FALLBACK_FEATURES;

  const carImage = service.image || service.imageUrl || fallbackImage;
  const servicePageUrl = `/services/${service.slug}`;
  const HeadingTag = headingAs;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="rounded-2xl bg-white border border-brand-border overflow-hidden shadow-xs hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between group hover:border-brand-orange/40 transform-gpu text-left h-full"
    >
      <div>
        {/* Top Visual Image - links directly to service page */}
        <Link
          href={servicePageUrl}
          className="block relative h-44 w-full overflow-hidden bg-brand-navy/10"
        >
          <Image
            src={carImage}
            alt={`${service.title} - Car Driver Services Chennai`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized={isUnoptimizedImageSrc(carImage)}
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Card Body */}
        <div className="p-5 space-y-3">
          <div>
            <Link href={servicePageUrl}>
              <HeadingTag className="text-lg font-heading font-extrabold text-brand-navy group-hover:text-brand-orange transition-colors">
                {service.title}
              </HeadingTag>
            </Link>
            {(service.description || service.tagline) && (
              <p className="text-xs text-secondary-text font-sans mt-1 line-clamp-2 leading-relaxed">
                {service.description || service.tagline}
              </p>
            )}
          </div>

          {/* Inclusions */}
          <ul className="space-y-1.5 pt-2 border-t border-brand-border/60">
            {featureList.slice(0, 2).map((feature, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="truncate">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Card Footer Actions: View Details, Call, and WhatsApp */}
      <div className="px-5 py-3.5 flex items-center justify-between gap-2 border-t border-brand-border/40">
        <Link
          href={servicePageUrl}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-navy hover:text-brand-orange transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${CONTACT_DETAILS.phoneTel}`}
            className="py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs shadow-xs transition-colors active:scale-95 flex items-center gap-1 shrink-0"
            title="Call Dispatch"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Call</span>
          </a>

          <a
            href={getServiceWhatsAppUrl(service)}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-xs transition-transform active:scale-95 flex items-center gap-1.5 shrink-0"
            title={`WhatsApp for ${service.title}`}
          >
            <WhatsAppIcon className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
