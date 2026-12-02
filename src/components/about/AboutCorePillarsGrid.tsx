import React from "react";
import {
  ShieldCheck,
  Car,
  BadgeIndianRupee,
  Clock,
  CheckCircle2,
} from "lucide-react";

const PILLARS = [
  {
    title: "100% Police & DL Verified",
    description:
      "Every driver undergoes thorough criminal background screening, government driving licence authentication, and residential address checks before joining.",
    badge: "Zero Crime Record Guarantee",
    icon: ShieldCheck,
    iconBoxClass: "bg-amber-500/10 text-brand-orange group-hover:bg-brand-orange group-hover:text-white",
    titleHoverClass: "group-hover:text-brand-orange",
    badgeIconClass: "text-emerald-600",
    badgeTextClass: "text-emerald-700",
  },
  {
    title: "Manual, Automatic & EV Experts",
    description:
      "Complete transmission mastery across manual clutches, automatics (AMT, CVT, DCT, Torque Converter), and modern electric vehicles like Nexon EV and Ioniq.",
    badge: "All Car Models Handled",
    icon: Car,
    iconBoxClass: "bg-blue-500/10 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    titleHoverClass: "group-hover:text-blue-600",
    badgeIconClass: "text-blue-600",
    badgeTextClass: "text-blue-700",
  },
  {
    title: "Fixed Rates & Zero Surge",
    description:
      "Transparent hourly and outstation tariffs with zero hidden fees. We never inflate rates during office rush hours, monsoon rains, or festive holidays.",
    badge: "100% Upfront Pricing",
    icon: BadgeIndianRupee,
    iconBoxClass: "bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
    titleHoverClass: "group-hover:text-emerald-600",
    badgeIconClass: "text-emerald-600",
    badgeTextClass: "text-emerald-700",
  },
  {
    title: "24/7 Doorstep Dispatch",
    description:
      "Instant driver dispatch arriving in 25–45 minutes anywhere in Chennai, including early 4 AM airport flights and late-night party returns.",
    badge: "Round-the-Clock Support",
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
}

export default function AboutCorePillarsGrid({
  headingAs = "h4",
  className = "grid-cols-1 sm:grid-cols-2",
}: AboutCorePillarsGridProps) {
  const HeadingTag = headingAs;

  return (
    <div className={`grid gap-4 sm:gap-5 ${className}`}>
      {PILLARS.map((pillar) => {
        const Icon = pillar.icon;
        return (
          <div
            key={pillar.title}
            className="p-6 rounded-2xl bg-white border border-brand-border shadow-xs hover:shadow-md hover:border-brand-orange/40 transition-all duration-300 flex flex-col justify-between text-left group"
          >
            <div className="space-y-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${pillar.iconBoxClass}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <HeadingTag
                className={`text-base font-bold text-brand-navy transition-colors ${pillar.titleHoverClass}`}
              >
                {pillar.title}
              </HeadingTag>
              <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                {pillar.description}
              </p>
            </div>
            <div className="pt-4 mt-2 border-t border-brand-border/40 flex items-center gap-2">
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${pillar.badgeIconClass}`} aria-hidden="true" />
              <span className={`text-[11px] font-semibold ${pillar.badgeTextClass}`}>
                {pillar.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
