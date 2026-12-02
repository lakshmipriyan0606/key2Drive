import React from "react";
import { Star } from "lucide-react";

interface AboutMetricsGridProps {
  className?: string;
}

export default function AboutMetricsGrid({ className = "" }: AboutMetricsGridProps) {
  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 ${className}`}>
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-brand-border text-center shadow-xs">
        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy tracking-tight">
          50<span className="text-brand-orange">+</span>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-secondary-text mt-1">
          Trips Safely Completed
        </div>
      </div>

      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-brand-border text-center shadow-xs">
        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy tracking-tight flex items-center justify-center gap-1">
          <span>4.9</span>
          <Star className="w-5 h-5 text-amber-500 fill-amber-500 inline shrink-0" aria-hidden="true" />
        </div>
        <div className="text-xs sm:text-sm font-semibold text-secondary-text mt-1">
          Average Customer Rating
        </div>
      </div>

      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-brand-border text-center shadow-xs">
        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy tracking-tight">
          25<span className="text-brand-orange"> Mins</span>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-secondary-text mt-1">
          Avg. Doorstep Arrival
        </div>
      </div>

      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-brand-border text-center shadow-xs">
        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-emerald-600">
          100<span className="text-emerald-500">%</span>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-secondary-text mt-1">
          Verified Drivers
        </div>
      </div>
    </div>
  );
}
