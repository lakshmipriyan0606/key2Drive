import React from "react";
import { Star } from "lucide-react";
import { AboutMetricItem, DEFAULT_ABOUT_CONTENT } from "@/lib/cms/pageContentDefaults";

interface AboutMetricsGridProps {
  className?: string;
  metrics?: AboutMetricItem[];
}

export default function AboutMetricsGrid({
  className = "",
  metrics = DEFAULT_ABOUT_CONTENT.metrics,
}: AboutMetricsGridProps) {
  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 ${className}`}>
      {metrics.map((metric, idx) => (
        <div
          key={idx}
          className="p-5 sm:p-6 rounded-2xl bg-white border border-brand-border text-center shadow-xs"
        >
          <div
            className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight ${
              idx === metrics.length - 1 ? "text-emerald-600" : "text-brand-navy"
            } ${metric.isRating ? "flex items-center justify-center gap-1" : ""}`}
          >
            <span>{metric.value}</span>
            {metric.isRating ? (
              <Star className="w-5 h-5 text-amber-500 fill-amber-500 inline shrink-0" aria-hidden="true" />
            ) : (
              metric.suffix && (
                <span className={idx === metrics.length - 1 ? "text-emerald-500" : "text-brand-orange"}>
                  {metric.suffix}
                </span>
              )
            )}
          </div>
          <div className="text-xs sm:text-sm font-semibold text-secondary-text mt-1">
            {metric.label}
          </div>
        </div>
      ))}
    </div>
  );
}
