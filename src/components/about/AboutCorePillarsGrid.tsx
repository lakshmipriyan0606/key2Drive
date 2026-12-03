import React from "react";
import {
  ShieldCheck,
  Car,
  BadgeIndianRupee,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { AboutPillarItem, DEFAULT_ABOUT_CONTENT } from "@/lib/cms/pageContentDefaults";

const PILLAR_STYLES = [
  {
    icon: ShieldCheck,
    iconBoxClass: "bg-amber-500/10 text-brand-orange group-hover:bg-brand-orange group-hover:text-white",
    titleHoverClass: "group-hover:text-brand-orange",
    badgeIconClass: "text-emerald-600",
    badgeTextClass: "text-emerald-700",
  },
  {
    icon: Car,
    iconBoxClass: "bg-blue-500/10 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    titleHoverClass: "group-hover:text-blue-600",
    badgeIconClass: "text-blue-600",
    badgeTextClass: "text-blue-700",
  },
  {
    icon: BadgeIndianRupee,
    iconBoxClass: "bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
    titleHoverClass: "group-hover:text-emerald-600",
    badgeIconClass: "text-emerald-600",
    badgeTextClass: "text-emerald-700",
  },
  {
    icon: Clock,
    iconBoxClass: "bg-purple-500/10 text-purple-600 group-hover:bg-purple-600 group-hover:text-white",
    titleHoverClass: "group-hover:text-purple-600",
    badgeIconClass: "text-purple-600",
    badgeTextClass: "text-purple-700",
  },
];

interface AboutCorePillarsGridProps {
  headingAs?: "h3" | "h4";
  className?: string;
  pillars?: AboutPillarItem[];
}

export default function AboutCorePillarsGrid({
  headingAs = "h4",
  className = "grid-cols-1 sm:grid-cols-2",
  pillars = DEFAULT_ABOUT_CONTENT.pillars,
}: AboutCorePillarsGridProps) {
  const HeadingTag = headingAs;

  return (
    <div className={`grid gap-4 sm:gap-5 ${className}`}>
      {pillars.map((pillar, idx) => {
        const style = PILLAR_STYLES[idx % PILLAR_STYLES.length];
        const Icon = style.icon;
        return (
          <div
            key={`${pillar.title}-${idx}`}
            className="p-6 rounded-2xl bg-white border border-brand-border shadow-xs hover:shadow-md hover:border-brand-orange/40 transition-all duration-300 flex flex-col justify-between text-left group"
          >
            <div className="space-y-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${style.iconBoxClass}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <HeadingTag
                className={`text-base font-bold text-brand-navy transition-colors ${style.titleHoverClass}`}
              >
                {pillar.title}
              </HeadingTag>
              <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                {pillar.description}
              </p>
            </div>
            <div className="pt-4 mt-2 border-t border-brand-border/40 flex items-center gap-2">
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${style.badgeIconClass}`} aria-hidden="true" />
              <span className={`text-[11px] font-semibold ${style.badgeTextClass}`}>
                {pillar.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
