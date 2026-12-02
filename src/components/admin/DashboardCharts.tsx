"use client";

import React, { useMemo, useState } from "react";
import { Smartphone, Laptop, Tablet, TrendingUp, Eye, Zap, Users } from "lucide-react";

export interface ChartPoint {
  label: string;
  hour?: number;
  date?: string;
  uniqueVisitors: number;
  pageViews: number;
  actionClicks: number;
  leadsCount?: number;
}

export function formatFriendlyPageName(rawPath: string): string {
  const path = (rawPath || "/").split("?")[0].toLowerCase();
  const map: Record<string, string> = {
    "/": "Home Page",
    "/about": "About Us",
    "/blog": "Blog & Travel Guides",
    "/services": "All Services Directory",
    "/pricing": "Pricing & Tariffs",
    "/tariffs": "Pricing & Tariffs",
    "/book": "Online Booking Form",
    "/contact": "Contact Page",
    "/terms": "Terms & Conditions",
    "/services/hourly-driver": "Hourly Driver",
    "/services/hourly-driver-chennai": "Hourly Acting Driver",
    "/services/full-day-driver": "Full-Day Driver",
    "/services/full-day-driver-chennai": "Full-Day Driver",
    "/services/airport-transfer": "Airport Pickup / Drop",
    "/services/airport-driver-chennai": "Airport Pickup / Drop",
    "/services/outstation-driver": "Outstation Trips",
    "/services/outstation-driver-chennai": "Outstation Trips",
    "/services/monthly-driver-chennai": "Monthly Basis Driver",
    "/services/corporate-chauffeur": "Corporate Driver",
    "/services/corporate-services": "Corporate Driver",
    "/services/personal-chauffeur": "Personal Driver",
  };
  if (map[path]) return map[path];
  if (path.startsWith("/services/")) {
    const slug = path.replace("/services/", "").replace(/-/g, " ");
    return slug.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  if (path.startsWith("/blog/")) {
    const slug = path.replace("/blog/", "").replace(/-/g, " ");
    return `Blog: ${slug.replace(/\b\w/g, (c) => c.toUpperCase())}`;
  }
  return rawPath;
}

/* ============================================================================
 * 1. TRAFFIC & LEADS COMBO BAR + LINE CHART
 * ========================================================================== */
export const TrafficComboChart = React.memo(function TrafficComboChart({
  points,
  rangeLabel,
  totalUniqueVisitors,
}: {
  points: ChartPoint[];
  rangeLabel: string;
  totalUniqueVisitors?: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [metricMode, setMetricMode] = useState<"visitors" | "views">("visitors");

  const maxPrimary = useMemo(() => {
    if (!points.length) return 10;
    const vals = points.map((p) => (metricMode === "visitors" ? p.uniqueVisitors : p.pageViews));
    return Math.max(...vals, 5);
  }, [points, metricMode]);

  const maxLeads = useMemo(() => {
    if (!points.length) return 5;
    const vals = points.map((p) => p.leadsCount ?? p.actionClicks ?? 0);
    return Math.max(...vals, 3);
  }, [points]);

  const totalVisitorsInSeries =
    typeof totalUniqueVisitors === "number"
      ? totalUniqueVisitors
      : points.reduce((acc, p) => acc + p.uniqueVisitors, 0);
  const totalViewsInSeries = points.reduce((acc, p) => acc + p.pageViews, 0);
  const totalLeadsInSeries = points.reduce((acc, p) => acc + (p.leadsCount ?? p.actionClicks), 0);

  return (
    <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      {/* Header & Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-brand-border/70">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-orange" />
            <h2 className="text-base font-bold text-brand-navy font-manrope">
              Website Traffic &amp; Leads ({rangeLabel})
            </h2>
          </div>
          <p className="text-xs text-secondary-text mt-0.5">
            Daily comparison of website visitors vs. customer lead actions
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold self-start sm:self-center">
          <button
            type="button"
            onClick={() => setMetricMode("visitors")}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              metricMode === "visitors" ? "bg-white text-brand-navy shadow-2xs" : "text-slate-600 hover:text-brand-navy"
            }`}
          >
            Unique Visitors ({totalVisitorsInSeries})
          </button>
          <button
            type="button"
            onClick={() => setMetricMode("views")}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              metricMode === "views" ? "bg-white text-brand-navy shadow-2xs" : "text-slate-600 hover:text-brand-navy"
            }`}
          >
            Page Views ({totalViewsInSeries})
          </button>
        </div>
      </div>

      {/* Legend + Active Point Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold text-brand-navy">
            <span className="w-3 h-3 rounded-xs bg-indigo-500 inline-block" />
            {metricMode === "visitors" ? "Unique Visitors" : "Page Views"}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-brand-navy">
            <span className="w-3 h-3 rounded-xs bg-brand-orange inline-block" />
            Customer Leads ({totalLeadsInSeries})
          </span>
        </div>

        {hoveredIdx !== null && points[hoveredIdx] ? (
          <div className="px-2.5 py-1 rounded-lg bg-brand-navy text-white text-[11px] font-bold flex items-center gap-3">
            <span className="text-brand-orange">{points[hoveredIdx].label}</span>
            <span>Visitors: {points[hoveredIdx].uniqueVisitors}</span>
            <span>Views: {points[hoveredIdx].pageViews}</span>
            <span className="text-emerald-300">
              Leads: {points[hoveredIdx].leadsCount ?? points[hoveredIdx].actionClicks}
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400">Hover any bar for exact daily numbers</span>
        )}
      </div>

      {/* Grouped Vertical Column Bar Chart */}
      <div className="relative pt-4 pb-1">
        {points.length > 0 ? (
          <div
            className="grid gap-1.5 sm:gap-2.5 items-end h-52 px-1 sm:px-2 border-b border-slate-200 pb-2 bg-gradient-to-b from-slate-50/60 to-transparent rounded-t-xl"
            style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {points.map((pt, idx) => {
              const primaryVal = metricMode === "visitors" ? pt.uniqueVisitors : pt.pageViews;
              const leadsVal = pt.leadsCount ?? pt.actionClicks ?? 0;
              const primaryPct = primaryVal > 0 ? Math.max(8, Math.round((primaryVal / maxPrimary) * 100)) : 2;
              const leadsPct = leadsVal > 0 ? Math.max(10, Math.round((leadsVal / maxLeads) * 82)) : 0;
              const isHovered = hoveredIdx === idx;

              return (
                <div
                  key={`${pt.label}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className={`h-full flex flex-col justify-end items-center group cursor-pointer rounded-lg px-0.5 transition-colors ${
                    isHovered ? "bg-indigo-50/70" : ""
                  }`}
                >
                  <div className="w-full h-44 flex items-end justify-center gap-1">
                    {/* Primary Metric Bar */}
                    <div className="relative flex-1 max-w-[22px] h-full flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          primaryVal > 0
                            ? isHovered
                              ? "bg-indigo-600"
                              : "bg-indigo-500/90"
                            : "bg-slate-200"
                        }`}
                        style={{ height: `${primaryPct}%` }}
                        title={`${pt.label}: ${primaryVal} ${metricMode === "visitors" ? "Unique Visitors" : "Page Views"}`}
                      >
                        {primaryVal > 0 && points.length <= 14 && (
                          <span className="hidden sm:block text-[10px] font-bold text-indigo-700 text-center -mt-4">
                            {primaryVal}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Customer Leads Bar */}
                    <div className="relative flex-1 max-w-[16px] h-full flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          leadsVal > 0
                            ? isHovered
                              ? "bg-amber-600"
                              : "bg-brand-orange"
                            : "bg-slate-100"
                        }`}
                        style={{ height: `${leadsPct}%` }}
                        title={`${pt.label}: ${leadsVal} Leads/Actions`}
                      >
                        {leadsVal > 0 && points.length <= 14 && (
                          <span className="hidden sm:block text-[10px] font-bold text-brand-orange text-center -mt-4">
                            {leadsVal}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-52 flex items-center justify-center text-xs text-slate-400">
            No traffic data recorded for this period yet.
          </div>
        )}

        {/* X-Axis Date Labels */}
        {points.length > 0 && (
          <div
            className="grid gap-1 pt-2 px-1 sm:px-2 text-center"
            style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
          >
            {points.map((pt, idx) => {
              // On 30-day chart, show every ~5th label cleanly so labels don't collide
              const showLabel = points.length <= 14 || idx === 0 || idx === points.length - 1 || idx % 5 === 0;
              return (
                <span
                  key={`${pt.label}-lbl-${idx}`}
                  className={`text-[10px] sm:text-[11px] font-semibold truncate ${
                    hoveredIdx === idx ? "text-brand-orange font-bold" : "text-secondary-text"
                  }`}
                >
                  {showLabel ? pt.label : ""}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

/* ============================================================================
 * 2. LEAD CONVERSION DONUT & CHANNEL BREAKDOWN CHART
 * ========================================================================== */
export function LeadChannelsChart({
  whatsappClicks,
  callClicks,
  bookingSubmits,
  enquirySubmits,
  totalVisitors,
}: {
  whatsappClicks: number;
  callClicks: number;
  bookingSubmits: number;
  enquirySubmits: number;
  totalVisitors: number;
}) {
  const totalLeads = whatsappClicks + callClicks + bookingSubmits + enquirySubmits;
  const conversionRate =
    totalVisitors > 0 ? Math.min(100, Math.round((totalLeads / totalVisitors) * 1000) / 10) : 0;

  const channels = [
    { label: "WhatsApp Clicks", value: whatsappClicks, color: "#10B981", bg: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800 border-emerald-200" },
    { label: "Direct Phone Calls", value: callClicks, color: "#F28C00", bg: "bg-brand-orange", pill: "bg-amber-50 text-amber-800 border-amber-200" },
    { label: "Online Bookings", value: bookingSubmits, color: "#3B82F6", bg: "bg-blue-500", pill: "bg-blue-50 text-blue-800 border-blue-200" },
    { label: "Contact Enquiries", value: enquirySubmits, color: "#8B5CF6", bg: "bg-purple-500", pill: "bg-purple-50 text-purple-800 border-purple-200" },
  ];

  // SVG Donut Arc Calculation
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      <div className="pb-4 border-b border-brand-border/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-orange" />
            <h2 className="text-base font-bold text-brand-navy font-manrope">
              Where Leads Come From
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            {totalLeads} Total Leads
          </span>
        </div>
        <p className="text-xs text-secondary-text mt-0.5">
          Customer actions that generate direct enquiries or bookings
        </p>
      </div>

      {/* Donut Chart + Legend */}
      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 py-4">
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="12"
            />
            {totalLeads > 0 &&
              channels.map((ch) => {
                if (ch.value <= 0) return null;
                const sliceLen = (ch.value / totalLeads) * circumference;
                const dashArray = `${sliceLen} ${circumference - sliceLen}`;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += sliceLen;
                return (
                  <circle
                    key={ch.label}
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    stroke={ch.color}
                    strokeWidth="12"
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-black text-brand-navy leading-none font-manrope">
              {totalLeads}
            </span>
            <span className="text-[10px] font-bold text-secondary-text mt-0.5">
              Leads
            </span>
          </div>
        </div>

        {/* Channel Bars */}
        <div className="flex-1 w-full space-y-2.5 text-xs tabular-nums">
          {channels.map((ch) => {
            const pct = totalLeads > 0 ? Math.round((ch.value / totalLeads) * 100) : 0;
            return (
              <div key={ch.label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-brand-navy flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${ch.bg}`} />
                    {ch.label}
                  </span>
                  <span className="font-bold text-brand-navy">
                    {ch.value} <span className="text-[10px] text-slate-400 font-medium">({pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${ch.bg} transition-all duration-500`}
                    style={{ width: `${ch.value > 0 ? Math.max(4, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Conversion Rate Footer */}
      <div className="pt-3 border-t border-brand-border/60 flex items-center justify-between text-xs">
        <span className="text-secondary-text font-medium">Visitor-to-Lead Rate:</span>
        <span className="font-extrabold text-brand-navy">
          {conversionRate}% <span className="text-slate-400 font-normal">({totalLeads} of {totalVisitors} visitors)</span>
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. TOP PAGES & SERVICES BAR CHART
 * ========================================================================== */
export function TopPagesBarChart({
  topPages,
  totalViews,
}: {
  topPages: Array<{ page: string; views: number }>;
  totalViews: number;
}) {
  const maxViews = topPages.length > 0 ? Math.max(...topPages.map((p) => p.views), 1) : 1;

  return (
    <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-brand-border/70">
        <div>
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-bold text-brand-navy font-manrope">
              Most Visited Pages &amp; Services
            </h2>
          </div>
          <p className="text-xs text-secondary-text mt-0.5">
            What customers are checking out most on your website
          </p>
        </div>
        <span className="text-xs font-bold text-slate-500 tabular-nums">{totalViews} Views</span>
      </div>

      {topPages.length > 0 ? (
        <div className="space-y-3 text-xs tabular-nums">
          {topPages.slice(0, 6).map((item, idx) => {
            const pct = Math.round((item.views / maxViews) * 100);
            const sharePct = totalViews > 0 ? Math.round((item.views / totalViews) * 100) : 0;
            const friendlyName = formatFriendlyPageName(item.page);

            return (
              <div key={`${item.page}-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-600 font-bold text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-brand-navy truncate">{friendlyName}</span>
                    <span className="text-[10px] font-mono text-slate-400 hidden sm:inline truncate">
                      {item.page}
                    </span>
                  </div>
                  <span className="font-bold text-brand-navy shrink-0">
                    {item.views} <span className="text-[10px] font-normal text-slate-400">({sharePct}%)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? "bg-brand-orange" : idx === 1 ? "bg-blue-500" : "bg-indigo-400"
                    }`}
                    style={{ width: `${Math.max(5, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-10 text-center text-xs text-slate-400">
          No page views recorded in this date range yet.
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. DEVICE & RETURNING VISITOR BREAKDOWN VISUAL CARD
 * ========================================================================== */
export function AudienceBreakdownChart({
  mobile,
  desktop,
  tablet,
  returningCount,
  sameUserRepeatCount,
  totalVisitors,
}: {
  mobile: number;
  desktop: number;
  tablet: number;
  returningCount: number;
  sameUserRepeatCount?: number;
  totalVisitors: number;
}) {
  const deviceTotal = mobile + desktop + tablet;
  const mobilePct = deviceTotal > 0 ? Math.round((mobile / deviceTotal) * 100) : 0;
  const desktopPct = deviceTotal > 0 ? Math.round((desktop / deviceTotal) * 100) : 0;
  const tabletPct = deviceTotal > 0 ? Math.max(0, 100 - mobilePct - desktopPct) : 0;

  const repeatUsers = Math.max(returningCount, sameUserRepeatCount ?? returningCount);
  const newVisitors = Math.max(0, totalVisitors - repeatUsers);
  const returningPct = totalVisitors > 0 ? Math.min(100, Math.round((repeatUsers / totalVisitors) * 100)) : 0;
  const newPct = totalVisitors > 0 ? 100 - returningPct : 0;

  return (
    <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm space-y-5">
      <div className="pb-3 border-b border-brand-border/70">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-600" />
          <h2 className="text-base font-bold text-brand-navy font-manrope">
            Customer Devices &amp; Repeat Visitors
          </h2>
        </div>
        <p className="text-xs text-secondary-text mt-0.5">
          How customers browse and whether they return across multiple days
        </p>
      </div>

      {/* Stacked Device Share Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-brand-navy">Device Usage Share</span>
          <span className="text-[11px] text-slate-500">{deviceTotal} visitors</span>
        </div>

        <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden flex">
          {mobilePct > 0 && (
            <div className="bg-brand-orange h-full transition-all" style={{ width: `${mobilePct}%` }} title={`Mobile: ${mobilePct}%`} />
          )}
          {desktopPct > 0 && (
            <div className="bg-indigo-600 h-full transition-all" style={{ width: `${desktopPct}%` }} title={`Desktop: ${desktopPct}%`} />
          )}
          {tabletPct > 0 && (
            <div className="bg-emerald-500 h-full transition-all" style={{ width: `${tabletPct}%` }} title={`Tablet: ${tabletPct}%`} />
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs pt-1 tabular-nums">
          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-900">
              <Smartphone className="w-3.5 h-3.5 text-brand-orange" /> Mobile
            </span>
            <p className="text-base font-black text-brand-navy mt-0.5">
              {mobile} <span className="text-[10px] font-semibold text-slate-500">({mobilePct}%)</span>
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <span className="flex items-center gap-1 text-[11px] font-bold text-indigo-900">
              <Laptop className="w-3.5 h-3.5 text-indigo-600" /> Desktop
            </span>
            <p className="text-base font-black text-brand-navy mt-0.5">
              {desktop} <span className="text-[10px] font-semibold text-slate-500">({desktopPct}%)</span>
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-900">
              <Tablet className="w-3.5 h-3.5 text-emerald-600" /> Tablet
            </span>
            <p className="text-base font-black text-brand-navy mt-0.5">
              {tablet} <span className="text-[10px] font-semibold text-slate-500">({tabletPct}%)</span>
            </p>
          </div>
        </div>
      </div>

      {/* Visitor Loyalty Bar */}
      <div className="space-y-2.5 pt-3 border-t border-brand-border/60">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-brand-navy">First-Time vs. Same-User Repeat</span>
          <span className="text-[11px] text-slate-500">Repeat user rate: {returningPct}%</span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
          {newPct > 0 && <div className="bg-sky-500 h-full" style={{ width: `${newPct}%` }} />}
          {returningPct > 0 && <div className="bg-purple-600 h-full" style={{ width: `${returningPct}%` }} />}
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold text-secondary-text">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
            Single-Visit Users: <strong className="text-brand-navy">{newVisitors}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
            Same-User Repeat / Multi-Day: <strong className="text-brand-navy">{repeatUsers}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
