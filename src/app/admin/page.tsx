"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  Car,
  RefreshCw,
  ArrowRight,
  MessageSquare,
  PhoneCall,
  Activity,
  Users,
  Smartphone,
  Laptop,
  Radio,
  Eye,
  Zap,
  BarChart3,
  UserCheck,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle2,
  Phone,
  Trash2,
} from "lucide-react";
import CustomSelect, { CustomSelectOption } from "@/components/ui/CustomSelect";
import { useAdminRole } from "./AdminLayoutClient";
import { runMockDataCleanup } from "@/lib/admin/cleanupMockClient";
import {
  TrafficComboChart,
  LeadChannelsChart,
  TopPagesBarChart,
  AudienceBreakdownChart,
  ChartPoint,
  formatFriendlyPageName,
} from "@/components/admin/DashboardCharts";

const RANGE_OPTIONS: CustomSelectOption[] = [
  { value: "7d", label: "Last 7 Days" },
  { value: "today", label: "Today" },
  { value: "30d", label: "Last 30 Days" },
  { value: "all", label: "All Time" },
];

const RANGE_LABELS: Record<string, string> = {
  today: "Today",
  "7d": "Last 7 Days",
  "30d": "Last 30 Days",
  all: "All Time",
};

interface MetricsData {
  totalBookings?: number;
  requestedCount?: number;
  confirmedCount?: number;
  completedCount?: number;
  cancelledCount?: number;
  rejectedCount?: number;
  totalEnquiries?: number;
  pendingEnquiries?: number;
  resolvedEnquiries?: number;
  recentBookings?: Array<{
    id: string;
    reference: string;
    customerName: string;
    customerPhone: string;
    status: string;
    pickupDateTime: string;
    createdAt: string;
    service?: { title: string };
  }>;
  recentEnquiries?: Array<{
    id: string;
    name: string;
    phone?: string;
    subject: string;
    status: string;
    isResolved: boolean;
    createdAt: string;
  }>;
}

interface DayVisitRecord {
  date: string;
  dateFormatted: string;
  firstSeenAt: string;
  lastSeenAt: string;
  durationSeconds: number;
  durationFormatted: string;
  visitsCount?: number;
  isLive: boolean;
  pageViewsCount: number;
  actionsCount: number;
  totalEventsCount: number;
  pages: Array<{ page: string; views: number }>;
  actions: Array<{ eventType: string; label: string | null; count: number }>;
}

interface UniqueClientItem {
  visitorId: string;
  displayId?: string;
  fingerprint?: string | null;
  device: string;
  browser: string;
  os: string;
  firstSeenAt: string;
  firstSeenDate?: string;
  lastSeenAt: string;
  pageViewsCount: number;
  actionsCount: number;
  isLive: boolean;
  lastPage: string;
  lastAction: string;
  intent: "HIGH" | "ENGAGED" | "BROWSING";
  durationSeconds?: number;
  durationFormatted?: string;
  visitsCount?: number;
  totalDaysVisited?: number;
  isMultiDay?: boolean;
  isSameUserRepeat?: boolean;
  sameUserType?: "MULTI_DAY" | "SAME_DAY_REPEAT" | "SINGLE_VISIT";
  dealStatus?: "WHATSAPP_LEAD" | "CALL_LEAD" | "BOOKING_LEAD" | "ENQUIRY_LEAD" | "BROWSING";
  pageWiseList?: Array<{ page: string; views: number }>;
  actionsList?: Array<{ eventType: string; label: string | null; count: number }>;
  dayVisits?: DayVisitRecord[];
}

interface DayVisitorEntry {
  visitorId: string;
  displayId: string;
  device: string;
  browser: string;
  os: string;
  firstSeenAt: string;
  lastSeenAt: string;
  visitsCount: number;
  pageViewsCount: number;
  actionsCount: number;
  durationFormatted: string;
  isReturningOnDate: boolean;
  isLive: boolean;
  pages: Array<{ page: string; views: number }>;
  actions: Array<{ eventType: string; label: string | null; count: number }>;
}

interface DayWiseSummary {
  date: string;
  dateFormatted: string;
  uniqueVisitors: number;
  newVisitorsCount?: number;
  returningVisitorsCount?: number;
  totalVisitsCount?: number;
  pageViews: number;
  actionClicks: number;
  dealsCount: number;
  bookingsCount?: number;
  enquiriesCount?: number;
  clientCount: number;
  topPages: Array<{ page: string; views: number }>;
  dateVisitors?: DayVisitorEntry[];
}

interface AnalyticsStats {
  range?: string;
  liveVisitors: number;
  uniqueVisitorsToday: number;
  totalUniqueVisitors: number;
  returningVisitorsCount?: number;
  sameUserRepeatCount?: number;
  dateWiseUniqueTotal?: number;
  avgSessionDurationFormatted?: string;
  totalPageViews: number;
  totalActionClicks: number;
  totalLeads?: number;
  actionsToday: number;
  actionBreakdown: {
    whatsappClicks: number;
    callClicks: number;
    bookingClicks: number;
    enquirySubmits: number;
  };
  deviceBreakdown: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  topPages: Array<{ page: string; views: number }>;
  chartData?: ChartPoint[];
  uniqueClients?: UniqueClientItem[];
  dayWiseSummaries?: DayWiseSummary[];
  recentEvents: Array<{
    id: string;
    visitorId: string;
    displayId?: string;
    eventType: string;
    page: string;
    label: string | null;
    device: string;
    browser: string;
    createdAt: string;
  }>;
}

function getReadableVisitorId(visitorId: string, firstSeenAt?: string, displayId?: string): string {
  if (displayId) return displayId;
  if (/^K2D-\d{6}-[A-Z0-9]+$/i.test(visitorId)) return visitorId.toUpperCase();
  const suffix = visitorId.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase() || "VIS001";
  const datePart =
    firstSeenAt && /^\d{4}-\d{2}-\d{2}/.test(firstSeenAt)
      ? firstSeenAt.slice(2, 10).replace(/-/g, "")
      : new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `K2D-${datePart}-${suffix}`;
}

export default function AdminOverviewPage() {
  const { isSuperAdmin } = useAdminRole();
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsStats | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [cleaningMock, setCleaningMock] = useState<boolean>(false);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [timeRange, setTimeRange] = useState<string>("7d");

  // Detail Table Tabs: 'visitors' | 'daily' | 'events'
  const [tableTab, setTableTab] = useState<"visitors" | "daily" | "events">("visitors");
  const [visitorSearch, setVisitorSearch] = useState<string>("");
  const [visitorFilter, setVisitorFilter] = useState<"all" | "leads" | "returning" | "live">("all");
  const [expandedVisitorIds, setExpandedVisitorIds] = useState<Set<string>>(new Set());
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());
  const [visitorPage, setVisitorPage] = useState<number>(1);
  const PAGE_SIZE = 10;

  const toggleVisitorExpanded = (id: string) => {
    setExpandedVisitorIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleDateExpanded = (dateStr: string) => {
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(dateStr)) next.delete(dateStr);
      else next.add(dateStr);
      return next;
    });
  };

  const fetchData = useCallback(
    async (isSilent = false, rangeOverride?: string) => {
      const activeRange = rangeOverride || timeRange;
      try {
        if (!isSilent) setRefreshing(true);

        const [metricsRes, analyticsRes] = await Promise.all([
          fetch(`/api/admin/metrics?range=${encodeURIComponent(activeRange)}`, { cache: "no-store" }),
          fetch(`/api/admin/analytics?range=${encodeURIComponent(activeRange)}`, { cache: "no-store" }),
        ]);

        if (metricsRes.ok) {
          const mData = await metricsRes.json();
          if (mData.success && mData.metrics) {
            setMetrics(mData.metrics);
          }
        }

        if (analyticsRes.ok) {
          const aData = await analyticsRes.json();
          if (aData.success && aData.stats) {
            setAnalytics(aData.stats);
          }
        }
      } catch (err: any) {
        if (!isSilent) {
          toast.error(err.message || "Failed to load dashboard metrics");
        }
      } finally {
        if (!isSilent) setRefreshing(false);
      }
    },
    [timeRange]
  );

  // Reload whenever date filter changes
  useEffect(() => {
    fetchData(false, timeRange);
  }, [timeRange, fetchData]);

  const handleCleanupMock = async () => {
    setCleaningMock(true);
    try {
      const result = await runMockDataCleanup();
      if (result) {
        await fetchData(false, timeRange);
      }
    } finally {
      setCleaningMock(false);
    }
  };

  // Auto-refresh every 60s when tab is active
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      fetchData(true, timeRange);
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh, timeRange, fetchData]);

  const formatRelativeTime = (isoString: string) => {
    try {
      const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
      if (diff < 15) return "Just now";
      if (diff < 60) return `${diff}s ago`;
      if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
      return `${Math.floor(diff / 86400)}d ago`;
    } catch {
      return "Recent";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "REQUESTED":
      case "PENDING":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            Pending
          </span>
        );
      case "CONFIRMED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Confirmed
          </span>
        );
      case "COMPLETED":
      case "RESOLVED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {status === "RESOLVED" ? "Resolved" : "Completed"}
          </span>
        );
      case "CANCELLED":
      case "REJECTED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const getLeadStatusBadge = (client: UniqueClientItem) => {
    if (client.dealStatus === "WHATSAPP_LEAD") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          WhatsApp Lead
        </span>
      );
    }
    if (client.dealStatus === "CALL_LEAD") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
          <PhoneCall className="w-3 h-3" />
          Call Lead
        </span>
      );
    }
    if (client.dealStatus === "BOOKING_LEAD") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
          <Car className="w-3 h-3" />
          Booking Lead
        </span>
      );
    }
    if (client.dealStatus === "ENQUIRY_LEAD") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
          <MessageSquare className="w-3 h-3" />
          Enquiry Lead
        </span>
      );
    }
    if (client.intent === "ENGAGED") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
          Interested ({client.pageViewsCount} views)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
        Browsing
      </span>
    );
  };

  const getActionBadge = (eventType: string, label: string | null) => {
    switch (eventType) {
      case "click_whatsapp":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            WhatsApp Clicked
          </span>
        );
      case "click_call":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            Phone Call Clicked
          </span>
        );
      case "submit_booking":
      case "click_book":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Booking Started / Sent
          </span>
        );
      case "submit_enquiry":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            Contact Form Sent
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
            {label || "Viewed Page"}
          </span>
        );
    }
  };

  const rangeLabel = RANGE_LABELS[timeRange] || "Last 7 Days";
  const totalBookingsCount = metrics?.totalBookings ?? 0;
  const pendingRequestsCount = metrics?.requestedCount ?? 0;
  const totalEnquiriesCount = metrics?.totalEnquiries ?? 0;
  const pendingEnquiriesCount = metrics?.pendingEnquiries ?? 0;

  const liveCount = analytics?.liveVisitors ?? 0;
  const uniqueTodayCount = analytics?.uniqueVisitorsToday ?? 0;
  const totalUniqueCount = analytics?.totalUniqueVisitors ?? 0;
  const totalPageViews = analytics?.totalPageViews ?? 0;
  const returningCount = analytics?.returningVisitorsCount ?? 0;
  const sameUserRepeatCount = analytics?.sameUserRepeatCount ?? returningCount;
  const avgDuration = analytics?.avgSessionDurationFormatted ?? "0s";

  const whatsappClicks = analytics?.actionBreakdown.whatsappClicks ?? 0;
  const callClicks = analytics?.actionBreakdown.callClicks ?? 0;
  const totalLeadsGenerated = whatsappClicks + callClicks + totalBookingsCount + totalEnquiriesCount;
  const leadRatePct =
    totalUniqueCount > 0
      ? Math.min(100, Math.round((totalLeadsGenerated / totalUniqueCount) * 1000) / 10)
      : 0;

  const recentBookingsList = metrics?.recentBookings ?? [];
  const recentEnquiriesList = metrics?.recentEnquiries ?? [];
  const chartPoints = useMemo(() => analytics?.chartData || [], [analytics?.chartData]);
  const uniqueClients = useMemo(() => analytics?.uniqueClients || [], [analytics?.uniqueClients]);
  const dayWiseSummaries = useMemo(() => analytics?.dayWiseSummaries || [], [analytics?.dayWiseSummaries]);

  const filteredVisitors = useMemo(() => {
    return uniqueClients.filter((client) => {
      if (visitorSearch.trim()) {
        const q = visitorSearch.toLowerCase().trim();
        const readableId = getReadableVisitorId(client.visitorId, client.firstSeenAt, client.displayId).toLowerCase();
        const matchesId =
          client.visitorId.toLowerCase().includes(q) || readableId.includes(q);
        const matchesDev = `${client.device} ${client.browser} ${client.os}`.toLowerCase().includes(q);
        const matchesPage =
          client.pageWiseList?.some(
            (p) =>
              p.page.toLowerCase().includes(q) ||
              formatFriendlyPageName(p.page).toLowerCase().includes(q)
          ) || client.lastPage.toLowerCase().includes(q);
        if (!matchesId && !matchesDev && !matchesPage) return false;
      }

      if (visitorFilter === "leads") return client.actionsCount > 0;
      if (visitorFilter === "returning")
        return Boolean(
          client.isSameUserRepeat ||
            client.isMultiDay ||
            (client.totalDaysVisited && client.totalDaysVisited > 1) ||
            (client.visitsCount && client.visitsCount > 1)
        );
      if (visitorFilter === "live") return client.isLive;
      return true;
    });
  }, [uniqueClients, visitorSearch, visitorFilter]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* 1. TOP HEADER WITH GLOBAL DATE RANGE FILTER (DEFAULT: LAST 7 DAYS) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-brand-border">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-brand-navy tracking-tight font-manrope">
              Dashboard Overview
            </h1>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                liveCount > 0
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  liveCount > 0 ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                }`}
              />
              <span>{liveCount} Live on Site</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-secondary-text mt-1">
            Showing actual customer traffic, leads, bookings &amp; enquiries for{" "}
            <strong className="text-brand-navy">{rangeLabel}</strong>
          </p>
        </div>

        {/* Global Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Date Filter Pills (Desktop) */}
          <div className="hidden md:inline-flex items-center p-1 rounded-xl bg-white border border-brand-border shadow-2xs text-xs font-bold">
            {RANGE_OPTIONS.map((opt) => {
              const active = timeRange === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTimeRange(opt.value)}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    active
                      ? "bg-brand-navy text-white shadow-2xs"
                      : "text-secondary-text hover:text-brand-navy hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Mobile Date Dropdown */}
          <div className="w-36 md:hidden shrink-0">
            <CustomSelect
              options={RANGE_OPTIONS}
              value={timeRange}
              onChange={(val) => setTimeRange(val)}
              size="sm"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !autoRefresh;
              setAutoRefresh(next);
              toast.info(next ? "Live auto-refresh enabled (60s)" : "Auto-refresh paused");
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
              autoRefresh
                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                : "bg-white text-slate-600 border-brand-border hover:bg-slate-50"
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${autoRefresh ? "animate-pulse text-emerald-600" : ""}`} />
            <span>{autoRefresh ? "Auto Live" : "Paused"}</span>
          </button>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleCleanupMock}
              disabled={cleaningMock || refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-100 transition-colors disabled:opacity-50"
              title="Remove known automated mock/test records"
              aria-label="Remove automated mock and test data"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{cleaningMock ? "Cleaning..." : "Remove Mock Data"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fetchData(false, timeRange)}
            disabled={refreshing}
            className="p-2 rounded-xl bg-white border border-brand-border text-brand-navy hover:bg-gray-50 transition-colors shadow-2xs"
            title="Refresh Data Now"
            aria-label="Refresh dashboard metrics"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-brand-orange" : ""}`} />
          </button>
        </div>
      </div>

      {/* 2. FOUR CLEAR EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        {/* Card 1: Live Now */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-200">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Last 5 mins
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-secondary-text">Active Visitors Now</p>
            <p className="text-2xl sm:text-3xl font-black text-brand-navy mt-0.5 font-manrope">
              {liveCount}
            </p>
            <p className="text-[11px] text-secondary-text mt-1">
              Today&apos;s visitors: <strong className="text-brand-navy">{uniqueTodayCount}</strong> • Avg stay:{" "}
              <strong className="text-brand-navy">{avgDuration}</strong>
            </p>
          </div>
        </div>

        {/* Card 2: Total Unique Visitors */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-200">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
              {rangeLabel}
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-secondary-text">Unique Website Visitors</p>
            <p className="text-2xl sm:text-3xl font-black text-brand-navy mt-0.5 font-manrope">
              {totalUniqueCount}
            </p>
            <p className="text-[11px] text-secondary-text mt-1">
              <strong className="text-brand-navy">{totalPageViews}</strong> views •{" "}
              <strong className="text-indigo-700">{returningCount}</strong> multi-day •{" "}
              <strong className="text-brand-navy">{sameUserRepeatCount}</strong> repeat
            </p>
          </div>
        </div>

        {/* Card 3: Customer Leads Generated */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-brand-orange border border-amber-200">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-brand-orange bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              {leadRatePct}% Conv. Rate
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-secondary-text">Customer Leads Generated</p>
            <p className="text-2xl sm:text-3xl font-black text-brand-navy mt-0.5 font-manrope">
              {totalLeadsGenerated}
            </p>
            <p className="text-[11px] text-secondary-text mt-1">
              <strong className="text-emerald-700">{whatsappClicks}</strong> WhatsApp •{" "}
              <strong className="text-amber-700">{callClicks}</strong> Calls •{" "}
              <strong className="text-blue-700">{totalBookingsCount + totalEnquiriesCount}</strong> Forms
            </p>
          </div>
        </div>

        {/* Card 4: Bookings & Enquiries Desk */}
        <Link href="/admin/bookings" className="block group">
          <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-xs space-y-2 hover:border-brand-orange/60 transition-colors h-full">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-200">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-orange group-hover:translate-x-0.5 transition-transform">
                Manage <ArrowRight className="w-3 h-3" />
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-secondary-text">Bookings &amp; Contact Forms</p>
              <p className="text-2xl sm:text-3xl font-black text-brand-navy mt-0.5 font-manrope">
                {totalBookingsCount}
                <span className="text-sm font-bold text-slate-400 ml-1.5">
                  Bookings • {totalEnquiriesCount} Enquiries
                </span>
              </p>
              <p className="text-[11px] text-secondary-text mt-1">
                Pending action:{" "}
                <strong className="text-amber-700">
                  {pendingRequestsCount} bookings, {pendingEnquiriesCount} enquiries
                </strong>
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* 3. VISUAL CHARTS ROW 1: TRAFFIC & LEADS COMBO CHART + LEAD SOURCE DONUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <TrafficComboChart
            points={chartPoints}
            rangeLabel={rangeLabel}
            totalUniqueVisitors={totalUniqueCount}
          />
        </div>
        <div className="lg:col-span-5">
          <LeadChannelsChart
            whatsappClicks={whatsappClicks}
            callClicks={callClicks}
            bookingSubmits={totalBookingsCount}
            enquirySubmits={totalEnquiriesCount}
            totalVisitors={totalUniqueCount}
          />
        </div>
      </div>

      {/* 4. VISUAL CHARTS ROW 2: TOP SERVICES/PAGES BAR CHART + DEVICES & LOYALTY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <TopPagesBarChart
            topPages={analytics?.topPages || []}
            totalViews={totalPageViews}
          />
        </div>
        <div className="lg:col-span-6">
          <AudienceBreakdownChart
            mobile={analytics?.deviceBreakdown.mobile ?? 0}
            desktop={analytics?.deviceBreakdown.desktop ?? 0}
            tablet={analytics?.deviceBreakdown.tablet ?? 0}
            returningCount={returningCount}
            sameUserRepeatCount={sameUserRepeatCount}
            totalVisitors={totalUniqueCount}
          />
        </div>
      </div>

      {/* 5. DETAIL TABLES HUB (CLEAN TABULAR FORMAT) */}
      <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm space-y-5">
        {/* Table Hub Header & Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-orange" />
              <h2 className="text-base sm:text-lg font-bold text-brand-navy font-manrope">
                Detailed Visitor &amp; Lead Reports ({rangeLabel})
              </h2>
            </div>
            <p className="text-xs text-secondary-text mt-0.5">
              Clean tabular breakdown of individual visitors, daily totals, and live customer actions
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center bg-brand-warm-bg p-1 rounded-xl border border-brand-border text-xs font-bold">
            <button
              type="button"
              onClick={() => setTableTab("visitors")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                tableTab === "visitors" ? "bg-white text-brand-navy shadow-2xs" : "text-secondary-text hover:text-brand-navy"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-brand-orange" />
              <span>Visitors &amp; Leads ({uniqueClients.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setTableTab("daily")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                tableTab === "daily" ? "bg-white text-brand-navy shadow-2xs" : "text-secondary-text hover:text-brand-navy"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5 text-indigo-600" />
              <span>Date-Wise Unique ({dayWiseSummaries.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setTableTab("events")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                tableTab === "events" ? "bg-white text-brand-navy shadow-2xs" : "text-secondary-text hover:text-brand-navy"
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Action Log</span>
            </button>
          </div>
        </div>

        {/* TAB 1: VISITORS & LEADS DETAIL TABLE */}
        {tableTab === "visitors" && (
          <div className="space-y-4">
            {/* Search & Quick Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search visitor ID, browser, device, or page..."
                  value={visitorSearch}
                  onChange={(e) => {
                    setVisitorSearch(e.target.value);
                    setVisitorPage(1);
                  }}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-brand-border text-xs text-brand-navy placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setVisitorFilter("all");
                    setVisitorPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    visitorFilter === "all"
                      ? "bg-brand-navy text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All ({uniqueClients.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisitorFilter("leads");
                    setVisitorPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    visitorFilter === "leads"
                      ? "bg-amber-500 text-slate-950"
                      : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                  }`}
                >
                  Lead Actions ({uniqueClients.filter((c) => c.actionsCount > 0).length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisitorFilter("returning");
                    setVisitorPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    visitorFilter === "returning"
                      ? "bg-indigo-600 text-white"
                      : "bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                  }`}
                >
                  Same-User Repeat (
                  {
                    uniqueClients.filter(
                      (c) =>
                        c.isSameUserRepeat ||
                        c.isMultiDay ||
                        (c.visitsCount && c.visitsCount > 1)
                    ).length
                  }
                  )
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisitorFilter("live");
                    setVisitorPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    visitorFilter === "live"
                      ? "bg-emerald-600 text-white"
                      : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  }`}
                >
                  Live ({uniqueClients.filter((c) => c.isLive).length})
                </button>
              </div>
            </div>

            {filteredVisitors.length > 0 ? (() => {
              const totalPages = Math.max(1, Math.ceil(filteredVisitors.length / PAGE_SIZE));
              const safePage = Math.min(visitorPage, totalPages);
              const startIdx = (safePage - 1) * PAGE_SIZE;
              const pageRows = filteredVisitors.slice(startIdx, startIdx + PAGE_SIZE);

              return (
                <div className="space-y-3">
                  <div className="overflow-x-auto rounded-2xl border border-brand-border">
                    <table className="w-full text-left text-xs tabular-nums border-collapse">
                      <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text">
                        <tr>
                          <th scope="col" className="px-4 py-3">Visitor</th>
                          <th scope="col" className="px-4 py-3">Device &amp; Browser</th>
                          <th scope="col" className="px-4 py-3">Lead / Status</th>
                          <th scope="col" className="px-4 py-3">Pages Viewed</th>
                          <th scope="col" className="px-4 py-3">Active Time</th>
                          <th scope="col" className="px-4 py-3 text-right">Last Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border/70">
                        {pageRows.map((client) => {
                      const isExpanded = expandedVisitorIds.has(client.visitorId);
                      const pagesList =
                        client.pageWiseList && client.pageWiseList.length > 0
                          ? client.pageWiseList
                          : [{ page: client.lastPage || "/", views: client.pageViewsCount || 1 }];
                      const hasDetails = (client.dayVisits?.length ?? 0) > 0;

                      return (
                        <React.Fragment key={client.visitorId}>
                          <tr
                            onClick={() => hasDetails && toggleVisitorExpanded(client.visitorId)}
                            className={`hover:bg-slate-50/80 transition-colors ${hasDetails ? "cursor-pointer" : ""}`}
                          >
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {client.device === "Mobile" ? (
                                  <Smartphone className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                                ) : (
                                  <Laptop className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                )}
                                <span
                                  title={client.visitorId}
                                  className="font-mono font-bold text-brand-navy bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 text-[11px]"
                                >
                                  {getReadableVisitorId(client.visitorId, client.firstSeenAt, client.displayId)}
                                </span>
                                {client.isLive && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                    Live
                                  </span>
                                )}
                                {client.isMultiDay ? (
                                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-200">
                                    {client.totalDaysVisited}d Return
                                  </span>
                                ) : (client.visitsCount ?? 1) > 1 ? (
                                  <span className="px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-200">
                                    {client.visitsCount}× Repeat
                                  </span>
                                ) : null}
                              </div>
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap text-secondary-text">
                              {client.device} • {client.browser} ({client.os})
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap">
                              {getLeadStatusBadge(client)}
                            </td>

                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-1 max-w-xs">
                                {pagesList.slice(0, 2).map((p, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-brand-navy text-[11px] font-medium"
                                  >
                                    <span>{formatFriendlyPageName(p.page)}</span>
                                    <span className="text-slate-500 font-bold">×{p.views}</span>
                                  </span>
                                ))}
                                {pagesList.length > 2 && (
                                  <span className="text-[11px] font-bold text-indigo-600 px-1">
                                    +{pagesList.length - 2} more
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap font-semibold text-brand-navy">
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                                <span>{client.durationFormatted || "< 1 min"}</span>
                                {client.visitsCount && client.visitsCount > 1 ? (
                                  <span className="text-[10px] text-slate-500">
                                    ({client.visitsCount} visits)
                                  </span>
                                ) : null}
                              </div>
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1.5 font-semibold text-secondary-text">
                                <span>{formatRelativeTime(client.lastSeenAt)}</span>
                                {hasDetails &&
                                  (isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                  ))}
                              </div>
                            </td>
                          </tr>

                          {/* Expandable Same-User Analysis & Date-Wise Journey */}
                          {isExpanded && (
                            <tr className="bg-slate-50/90">
                              <td colSpan={6} className="px-4 py-4 space-y-3.5">
                                {/* Same-User Summary Strip */}
                                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white border border-brand-border text-[11px]">
                                  <div className="flex flex-wrap items-center gap-3">
                                    <span className="font-bold text-brand-navy uppercase tracking-wider text-[10px]">
                                      Same-User Analysis
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-brand-navy">
                                      {getReadableVisitorId(client.visitorId, client.firstSeenAt, client.displayId)}
                                    </span>
                                    <span className="text-secondary-text">
                                      First seen:{" "}
                                      <strong className="text-brand-navy">
                                        {client.firstSeenDate || client.firstSeenAt.slice(0, 10)}
                                      </strong>
                                    </span>
                                    <span className="text-secondary-text">
                                      Total Visits:{" "}
                                      <strong className="text-brand-navy">
                                        {client.visitsCount || 1} session(s)
                                      </strong>{" "}
                                      across{" "}
                                      <strong className="text-indigo-700">
                                        {client.totalDaysVisited || 1} day(s)
                                      </strong>
                                    </span>
                                  </div>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                      client.isMultiDay
                                        ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                                        : (client.visitsCount ?? 1) > 1
                                        ? "bg-purple-50 text-purple-800 border-purple-200"
                                        : "bg-slate-100 text-slate-600 border-slate-200"
                                    }`}
                                  >
                                    {client.isMultiDay
                                      ? "Multi-Day Returning User"
                                      : (client.visitsCount ?? 1) > 1
                                      ? "Same-Day Repeat User"
                                      : "Single Session User"}
                                  </span>
                                </div>

                                {/* All Pages Summary Pills */}
                                <div className="flex flex-wrap gap-1.5 items-center">
                                  <span className="text-[10px] font-bold uppercase text-slate-500 mr-1">
                                    All Pages Viewed ({client.pageViewsCount}):
                                  </span>
                                  {pagesList.map((p, i) => (
                                    <span
                                      key={i}
                                      title={p.page}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-brand-border text-[11px] font-medium text-brand-navy shadow-2xs"
                                    >
                                      <span>{formatFriendlyPageName(p.page)}</span>
                                      <span className="text-brand-orange font-bold">×{p.views}</span>
                                    </span>
                                  ))}
                                </div>

                                {/* Date-Wise Breakdown Cards (Full Width for 1 day, 2 columns for multi-day) */}
                                {client.dayVisits && client.dayVisits.length > 0 && (
                                  <div
                                    className={`grid gap-2.5 ${
                                      client.dayVisits.length === 1
                                        ? "grid-cols-1"
                                        : "grid-cols-1 lg:grid-cols-2"
                                    }`}
                                  >
                                    {client.dayVisits.map((dv, dIdx) => (
                                      <div
                                        key={dIdx}
                                        className="p-3 rounded-xl bg-white border border-slate-200 text-[11px] space-y-2 shadow-2xs"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                                          <div className="flex items-center gap-2">
                                            <span className="font-bold text-brand-navy">
                                              {dv.dateFormatted} ({dv.date})
                                            </span>
                                            {dv.isLive && (
                                              <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                                Live
                                              </span>
                                            )}
                                          </div>
                                          <div className="flex items-center gap-2 text-[11px]">
                                            <span className="text-secondary-text">
                                              {dv.pageViewsCount} views • {dv.visitsCount || 1} visit(s)
                                            </span>
                                            <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                                              {dv.durationFormatted}
                                            </span>
                                          </div>
                                        </div>

                                        {dv.pages && dv.pages.length > 0 && (
                                          <div className="flex flex-wrap gap-1 items-center">
                                            <span className="text-[10px] font-semibold text-slate-400 mr-1">
                                              Pages:
                                            </span>
                                            {dv.pages.map((pg, pIdx) => (
                                              <span
                                                key={pIdx}
                                                title={pg.page}
                                                className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[10px] font-medium text-brand-navy"
                                              >
                                                {formatFriendlyPageName(pg.page)}{" "}
                                                <strong className="text-slate-500">×{pg.views}</strong>
                                              </span>
                                            ))}
                                          </div>
                                        )}

                                        {dv.actions && dv.actions.length > 0 && (
                                          <div className="flex flex-wrap gap-1 items-center pt-0.5">
                                            <span className="text-[10px] font-semibold text-emerald-700 mr-1">
                                              Actions:
                                            </span>
                                            {dv.actions.map((act, aIdx) => (
                                              <span key={aIdx}>{getActionBadge(act.eventType, act.label)}</span>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-secondary-text">
                    Showing <strong className="text-brand-navy">{startIdx + 1}</strong>–
                    <strong className="text-brand-navy">{Math.min(startIdx + PAGE_SIZE, filteredVisitors.length)}</strong> of{" "}
                    <strong className="text-brand-navy">{filteredVisitors.length}</strong> visitors
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setVisitorPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-lg border border-brand-border font-bold text-brand-navy hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-2 font-bold text-brand-navy">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setVisitorPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1.5 rounded-lg border border-brand-border font-bold text-brand-navy hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
              );
            })() : (
              <div className="py-10 text-center text-xs text-secondary-text bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                No visitor records match the current date range or filters.
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DATE-WISE UNIQUE & SAME-USER REPORT */}
        {tableTab === "daily" && (
          <div className="overflow-x-auto rounded-2xl border border-brand-border">
            {dayWiseSummaries.length > 0 ? (
              <table className="w-full text-left text-xs tabular-nums border-collapse">
                <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text">
                  <tr>
                    <th scope="col" className="px-4 py-3">Date</th>
                    <th scope="col" className="px-4 py-3 text-right">Date-Wise Unique IDs</th>
                    <th scope="col" className="px-4 py-3">Same-User Split (New / Return)</th>
                    <th scope="col" className="px-4 py-3 text-right">Visits &amp; Views</th>
                    <th scope="col" className="px-4 py-3 text-right">Leads &amp; Forms</th>
                    <th scope="col" className="px-4 py-3">Most Visited Page</th>
                    <th scope="col" className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {dayWiseSummaries.map((day) => {
                    const isDateOpen = expandedDates.has(day.date);
                    const hasDateVisitors = (day.dateVisitors?.length ?? 0) > 0;
                    const newCount = day.newVisitorsCount ?? day.uniqueVisitors;
                    const retCount = day.returningVisitorsCount ?? 0;

                    return (
                      <React.Fragment key={day.date}>
                        <tr
                          onClick={() => hasDateVisitors && toggleDateExpanded(day.date)}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            hasDateVisitors ? "cursor-pointer" : ""
                          }`}
                        >
                          <td className="px-4 py-3 font-bold text-brand-navy whitespace-nowrap">
                            {day.dateFormatted}{" "}
                            <span className="text-[11px] font-normal text-slate-400 font-mono">
                              ({day.date})
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold">
                              {day.uniqueVisitors} Unique
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200 font-semibold">
                                {newCount} New
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 font-semibold">
                                {retCount} Same-User
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <span className="font-bold text-blue-700">{day.pageViews} views</span>
                            <span className="text-[11px] text-slate-400 ml-1">
                              ({day.totalVisitsCount ?? day.uniqueVisitors} visits)
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <span className="font-semibold text-emerald-700">{day.actionClicks} clicks</span>
                            {(day.bookingsCount || 0) + (day.enquiriesCount || 0) > 0 && (
                              <span className="text-brand-orange font-bold ml-1.5">
                                + {(day.bookingsCount || 0) + (day.enquiriesCount || 0)} forms
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {day.topPages[0] ? (
                              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-brand-navy font-medium">
                                {formatFriendlyPageName(day.topPages[0].page)} ({day.topPages[0].views})
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap text-slate-400">
                            {hasDateVisitors ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600">
                                <span>{isDateOpen ? "Hide" : "Inspect"}</span>
                                {isDateOpen ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>

                        {/* Expandable Date-Wise Unique Users Table */}
                        {isDateOpen && day.dateVisitors && day.dateVisitors.length > 0 && (
                          <tr className="bg-slate-50/90">
                            <td colSpan={7} className="px-4 py-3.5 space-y-2.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold uppercase tracking-wider text-slate-500">
                                  Unique Visitor IDs Active on {day.dateFormatted} ({day.date})
                                </span>
                                <span className="text-secondary-text">
                                  Each ID counted once on this date ({day.uniqueVisitors} unique IDs total)
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {day.dateVisitors.map((dv) => (
                                  <div
                                    key={`${day.date}-${dv.visitorId}`}
                                    className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5 text-[11px] shadow-2xs"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-brand-navy bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                          {dv.displayId}
                                        </span>
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            dv.isReturningOnDate
                                              ? "bg-purple-50 text-purple-800 border-purple-200"
                                              : "bg-sky-50 text-sky-800 border-sky-200"
                                          }`}
                                        >
                                          {dv.isReturningOnDate ? "Same-User Returning" : "New Unique"}
                                        </span>
                                        {dv.isLive && (
                                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                            Live
                                          </span>
                                        )}
                                      </div>
                                      <span className="font-bold text-indigo-700">{dv.durationFormatted}</span>
                                    </div>
                                    <div className="text-secondary-text flex flex-wrap items-center justify-between gap-2">
                                      <span>
                                        {dv.device} • {dv.browser} ({dv.os})
                                      </span>
                                      <span>
                                        {dv.pageViewsCount} views • {dv.visitsCount} visit(s)
                                        {dv.actionsCount > 0 ? ` • ${dv.actionsCount} lead action(s)` : ""}
                                      </span>
                                    </div>
                                    {dv.pages.length > 0 && (
                                      <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-100">
                                        {dv.pages.map((pg, idx) => (
                                          <span
                                            key={idx}
                                            title={pg.page}
                                            className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[10px] text-brand-navy"
                                          >
                                            {formatFriendlyPageName(pg.page)} <strong>×{pg.views}</strong>
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="py-10 text-center text-xs text-secondary-text bg-slate-50">
                No daily summary records found for {rangeLabel}.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LIVE EVENT LOG TABLE */}
        {tableTab === "events" && (
          <div className="overflow-x-auto rounded-2xl border border-brand-border">
            {analytics?.recentEvents && analytics.recentEvents.length > 0 ? (
              <table className="w-full text-left text-xs tabular-nums border-collapse">
                <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text">
                  <tr>
                    <th scope="col" className="px-4 py-3">Time</th>
                    <th scope="col" className="px-4 py-3">Visitor</th>
                    <th scope="col" className="px-4 py-3">Page Viewed</th>
                    <th scope="col" className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {analytics.recentEvents.map((event) => (
                    <tr key={event.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-secondary-text whitespace-nowrap">
                        {formatRelativeTime(event.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          title={event.visitorId}
                          className="font-mono font-bold text-brand-navy bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-[11px]"
                        >
                          {getReadableVisitorId(event.visitorId, event.createdAt, event.displayId)}
                        </span>{" "}
                        <span className="text-slate-400">({event.device})</span>
                      </td>
                      <td className="px-4 py-3 font-medium text-brand-navy">
                        {formatFriendlyPageName(event.page)}{" "}
                        <span className="text-[10px] font-mono text-slate-400">({event.page})</span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {getActionBadge(event.eventType, event.label)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-10 text-center text-xs text-secondary-text bg-slate-50">
                No visitor events logged in {rangeLabel}.
              </div>
            )}
          </div>
        )}
      </div>

      {/* 6. BOTTOM LEADS DESK: RECENT BOOKINGS & CONTACT ENQUIRIES TABLES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Driver Bookings Table */}
        <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-3">
            <div>
              <h2 className="text-base font-bold text-brand-navy font-manrope">
                Recent Driver Bookings
              </h2>
              <p className="text-xs text-secondary-text">
                Customer booking submissions ({rangeLabel})
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentBookingsList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-brand-border">
                  <tr>
                    <th className="py-2 pr-3">Reference</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/60">
                  {recentBookingsList.slice(0, 5).map((booking) => (
                    <tr key={booking.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 font-mono font-bold text-brand-navy whitespace-nowrap">
                        <Link
                          href={`/admin/bookings?search=${booking.reference}`}
                          className="hover:text-brand-orange"
                        >
                          {booking.reference}
                        </Link>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-brand-navy">{booking.customerName}</div>
                        <div className="text-[11px] text-secondary-text">
                          {booking.service?.title || "Acting Driver"} • {booking.customerPhone}
                        </div>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">{getStatusBadge(booking.status)}</td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/bookings?search=${booking.reference}`}
                          className="px-2.5 py-1 rounded-lg border border-brand-border text-brand-navy font-bold hover:bg-slate-50"
                        >
                          Attend
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center space-y-1.5">
              <Car className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-brand-navy">No Bookings in {rangeLabel}</p>
              <p className="text-[11px] text-secondary-text">
                Submitted website bookings will appear here immediately.
              </p>
            </div>
          )}
        </div>

        {/* Recent Contact Enquiries Table */}
        <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-3">
            <div>
              <h2 className="text-base font-bold text-brand-navy font-manrope">
                Recent Contact Enquiries
              </h2>
              <p className="text-xs text-secondary-text">
                Callback &amp; general messages ({rangeLabel})
              </p>
            </div>
            <Link
              href="/admin/enquiries"
              className="text-xs font-bold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentEnquiriesList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-brand-border">
                  <tr>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Subject</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/60">
                  {recentEnquiriesList.slice(0, 5).map((enq) => (
                    <tr key={enq.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-brand-navy">{enq.name}</div>
                        {enq.phone && (
                          <a
                            href={`tel:${enq.phone}`}
                            className="inline-flex items-center gap-1 text-[11px] text-brand-orange font-semibold hover:underline"
                          >
                            <Phone className="w-2.5 h-2.5" />
                            {enq.phone}
                          </a>
                        )}
                      </td>
                      <td className="py-3 pr-3 text-secondary-text max-w-[180px] truncate">
                        {enq.subject}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        {enq.isResolved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> Resolved
                          </span>
                        ) : (
                          getStatusBadge(enq.status || "PENDING")
                        )}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Link
                          href="/admin/enquiries"
                          className="px-2.5 py-1 rounded-lg border border-brand-border text-brand-navy font-bold hover:bg-slate-50"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center space-y-1.5">
              <MessageSquare className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-brand-navy">No Enquiries in {rangeLabel}</p>
              <p className="text-[11px] text-secondary-text">
                Contact form enquiries will appear here in real time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
