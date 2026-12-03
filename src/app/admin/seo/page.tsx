"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Globe,
  Search,
  RefreshCw,
  Edit3,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  EyeOff,
  FileCode2,
  Layers,
  BookOpen,
  X,
  Check,
  Upload,
  ShieldCheck,
  FileEdit,
} from "lucide-react";
import { useAdminRole } from "../AdminLayoutClient";

interface CoreSeoPage {
  path: string;
  label: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  inSitemap: boolean;
  schemaType: "LocalBusiness" | "AboutPage" | "CollectionPage" | "ContactPage" | "WebPage";
  updatedAt: string;
}

interface DynamicSeoItem {
  id: string;
  slug: string;
  title: string;
  status: string;
  url: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  updatedAt: string;
}

interface SitemapEntry {
  url: string;
  source: "Core Page" | "Service" | "Blog";
  label: string;
  lastModified: string;
}

interface ExcludedUrl {
  url: string;
  reason: string;
  label: string;
}

type EditTarget =
  | { kind: "core"; item: CoreSeoPage }
  | { kind: "service"; item: DynamicSeoItem }
  | { kind: "blog"; item: DynamicSeoItem };

const OG_PRESETS = [
  { label: "About Driver", url: "/images/about-driver-indian.jpg" },
  { label: "Executive Driver", url: "/images/chauffeur-indian.jpg" },
  { label: "Airport Transfer", url: "/images/tariff-airport-indian.jpg" },
  { label: "Outstation Trips", url: "/images/tariff-outstation-indian.jpg" },
];

export default function AdminSeoPage() {
  const { isReadOnly } = useAdminRole();
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"core" | "dynamic" | "sitemap">("core");
  const [search, setSearch] = useState<string>("");

  const [corePages, setCorePages] = useState<CoreSeoPage[]>([]);
  const [serviceSeoList, setServiceSeoList] = useState<DynamicSeoItem[]>([]);
  const [blogSeoList, setBlogSeoList] = useState<DynamicSeoItem[]>([]);
  const [sitemapEntries, setSitemapEntries] = useState<SitemapEntry[]>([]);
  const [excludedUrls, setExcludedUrls] = useState<ExcludedUrl[]>([]);
  const [robotsPreview, setRobotsPreview] = useState<string>("");
  const [isPreviewNoIndex, setIsPreviewNoIndex] = useState<boolean>(false);

  // Edit Modal State
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [metaTitle, setMetaTitle] = useState<string>("");
  const [metaDescription, setMetaDescription] = useState<string>("");
  const [focusKeyword, setFocusKeyword] = useState<string>("");
  const [canonicalUrl, setCanonicalUrl] = useState<string>("");
  const [ogTitle, setOgTitle] = useState<string>("");
  const [ogDescription, setOgDescription] = useState<string>("");
  const [ogImageUrl, setOgImageUrl] = useState<string>("");
  const [robotsIndex, setRobotsIndex] = useState<boolean>(true);
  const [robotsFollow, setRobotsFollow] = useState<boolean>(true);
  const [inSitemap, setInSitemap] = useState<boolean>(true);
  const [schemaType, setSchemaType] = useState<CoreSeoPage["schemaType"]>("WebPage");
  const [saving, setSaving] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadSeoData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const res = await fetch(`/api/admin/seo?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setCorePages(data.corePages || []);
        setServiceSeoList(data.serviceSeoList || []);
        setBlogSeoList(data.blogSeoList || []);
        setSitemapEntries(data.sitemapEntries || []);
        setExcludedUrls(data.excludedUrls || []);
        setRobotsPreview(data.robotsPreview || "");
        setIsPreviewNoIndex(Boolean(data.isPreviewNoIndex));
      } else {
        toast.error(data.error || "Failed to load SEO configuration");
      }
    } catch {
      toast.error("Failed to fetch SEO data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSeoData();
  }, [loadSeoData]);

  const openEditModal = (target: EditTarget) => {
    setEditTarget(target);
    const it = target.item;
    setMetaTitle(it.metaTitle || "");
    setMetaDescription(it.metaDescription || "");
    setFocusKeyword(it.focusKeyword || "");
    setCanonicalUrl(it.canonicalUrl || "");
    setOgTitle(it.ogTitle || it.metaTitle || "");
    setOgDescription(it.ogDescription || it.metaDescription || "");
    setOgImageUrl(it.ogImageUrl || "/images/about-driver-indian.jpg");
    setRobotsIndex(it.robotsIndex);
    setRobotsFollow(it.robotsFollow);
    if (target.kind === "core") {
      setInSitemap(target.item.inSitemap);
      setSchemaType(target.item.schemaType);
    }
  };

  const handleUploadOg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        setOgImageUrl(data.url);
        toast.success("Social share image uploaded!");
      } else {
        toast.error(data.error || "Upload failed");
      }
    } catch {
      toast.error("Failed to upload OG image");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSaveSeo = async () => {
    if (isReadOnly) {
      toast.error("Read-Only Admin access: only Super Admin can update SEO.");
      return;
    }
    if (!editTarget) return;
    if (!metaTitle.trim() || !metaDescription.trim()) {
      toast.error("SEO Meta Title and Meta Description are required.");
      return;
    }

    try {
      setSaving(true);
      if (editTarget.kind === "core") {
        const res = await fetch("/api/admin/seo/pages", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            path: editTarget.item.path,
            metaTitle: metaTitle.trim(),
            metaDescription: metaDescription.trim(),
            focusKeyword: focusKeyword.trim(),
            canonicalUrl: canonicalUrl.trim(),
            ogTitle: ogTitle.trim() || metaTitle.trim(),
            ogDescription: ogDescription.trim() || metaDescription.trim(),
            ogImageUrl: ogImageUrl.trim(),
            robotsIndex,
            robotsFollow,
            inSitemap,
            schemaType,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Update failed");
      } else if (editTarget.kind === "service") {
        const res = await fetch(`/api/admin/services/${editTarget.item.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            seo: {
              metaTitle: metaTitle.trim(),
              metaDescription: metaDescription.trim(),
              focusKeyword: focusKeyword.trim(),
              canonicalUrl: canonicalUrl.trim(),
              ogTitle: ogTitle.trim() || metaTitle.trim(),
              ogDescription: ogDescription.trim() || metaDescription.trim(),
              ogImageUrl: ogImageUrl.trim(),
              robotsIndex,
              robotsFollow,
            },
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Service SEO update failed");
      } else if (editTarget.kind === "blog") {
        const res = await fetch(`/api/admin/blogs/${editTarget.item.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            metaTitle: metaTitle.trim(),
            metaDescription: metaDescription.trim(),
            focusKeyword: focusKeyword.trim(),
            coverImage: ogImageUrl.trim() || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Blog SEO update failed");
      }

      toast.success("SEO metadata & sitemap updated!");
      setEditTarget(null);
      loadSeoData(true);
    } catch (err: any) {
      toast.error(err.message || "Failed to save SEO settings");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleCore = async (
    page: CoreSeoPage,
    field: "robotsIndex" | "inSitemap"
  ) => {
    if (isReadOnly) {
      toast.error("Read-Only Admin access: only Super Admin can toggle SEO settings.");
      return;
    }
    try {
      const nextVal = !page[field];
      const res = await fetch("/api/admin/seo/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: page.path,
          [field]: nextVal,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Updated ${page.label}`);
        loadSeoData(true);
      }
    } catch {
      toast.error("Failed to toggle setting");
    }
  };

  const filteredDynamicItems = useMemo(() => {
    const combined = [
      ...serviceSeoList.map((s) => ({ kind: "service" as const, item: s })),
      ...blogSeoList.map((b) => ({ kind: "blog" as const, item: b })),
    ];
    if (!search.trim()) return combined;
    const q = search.toLowerCase().trim();
    return combined.filter(
      ({ item }) =>
        item.title.toLowerCase().includes(q) ||
        item.metaTitle.toLowerCase().includes(q) ||
        item.focusKeyword.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
    );
  }, [serviceSeoList, blogSeoList, search]);

  const filteredSitemap = useMemo(() => {
    if (!search.trim()) return sitemapEntries;
    const q = search.toLowerCase().trim();
    return sitemapEntries.filter(
      (e) =>
        e.url.toLowerCase().includes(q) ||
        e.label.toLowerCase().includes(q) ||
        e.source.toLowerCase().includes(q)
    );
  }, [sitemapEntries, search]);

  const seoWarningsCount = useMemo(() => {
    const all = [
      ...corePages.filter((p) => p.robotsIndex),
      ...serviceSeoList.filter((s) => s.status === "PUBLISHED"),
      ...blogSeoList.filter((b) => b.status === "PUBLISHED"),
    ];
    return all.filter(
      (x) =>
        !x.focusKeyword?.trim() ||
        x.metaTitle.length > 65 ||
        x.metaDescription.length < 70 ||
        x.metaDescription.length > 165
    ).length;
  }, [corePages, serviceSeoList, blogSeoList]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans pb-16 text-slate-800">
      <input
        type="file"
        ref={fileRef}
        onChange={handleUploadOg}
        accept="image/*"
        className="hidden"
      />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-orange uppercase tracking-wider mb-1">
            <Globe className="w-4 h-4" />
            <span>Technical SEO &amp; Sitemap Control</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy font-manrope">
            SEO Focus &amp; Metadata CMS
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-1">
            Manage meta titles, descriptions, focus keywords, Open Graph tags, indexing rules, and{" "}
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-orange font-semibold hover:underline"
            >
              /sitemap.xml
            </a>{" "}
            across every page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/cms"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs font-bold text-brand-navy hover:bg-slate-50 shadow-2xs"
          >
            <FileEdit className="w-3.5 h-3.5 text-brand-orange" />
            <span>Page Content &amp; Images</span>
          </Link>

          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs font-bold text-brand-navy hover:bg-slate-50 shadow-2xs"
          >
            <FileCode2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Open sitemap.xml</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs font-bold text-brand-navy hover:bg-slate-50 shadow-2xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>robots.txt</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              loadSeoData(true);
            }}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-slate-800 shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-brand-orange" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* PREVIEW / STAGING WARNING BANNER */}
      {isPreviewNoIndex && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <strong>Preview / Staging Indexing Lock Active:</strong> `SITE_ENV=staging` or `VERCEL_ENV=preview` is active, so all pages automatically output `noindex, nofollow` and `robots.txt` disallows crawlers.
          </div>
        </div>
      )}

      {/* KPI SUMMARY CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-secondary-text uppercase tracking-wider">
            Live Sitemap URLs
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 font-manrope">
            {sitemapEntries.length}
          </div>
          <p className="text-[11px] text-secondary-text mt-1">
            {excludedUrls.length} excluded / noindex
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-secondary-text uppercase tracking-wider">
            Core Pages Registry
          </span>
          <div className="text-2xl sm:text-3xl font-black text-brand-navy mt-1 font-manrope">
            {corePages.length}
          </div>
          <p className="text-[11px] text-secondary-text mt-1">
            {corePages.filter((p) => p.robotsIndex).length} indexable routes
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-secondary-text uppercase tracking-wider">
            Dynamic Pages
          </span>
          <div className="text-2xl sm:text-3xl font-black text-indigo-700 mt-1 font-manrope">
            {serviceSeoList.length + blogSeoList.length}
          </div>
          <p className="text-[11px] text-secondary-text mt-1">
            {serviceSeoList.length} services · {blogSeoList.length} blogs
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (seoWarningsCount > 0) {
              setActiveTab("dynamic");
              toast.info(`${seoWarningsCount} SEO alert(s): filter or review missing keywords / length.`);
            }
          }}
          className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs hover:border-brand-orange/40 transition-colors"
        >
          <span className="text-[11px] font-bold text-secondary-text uppercase tracking-wider">
            SEO Health Alerts
          </span>
          <div
            className={`text-2xl sm:text-3xl font-black mt-1 font-manrope ${
              seoWarningsCount > 0 ? "text-amber-600" : "text-emerald-700"
            }`}
          >
            {seoWarningsCount}
          </div>
          <p className="text-[11px] text-secondary-text mt-1">
            {seoWarningsCount === 0 ? "All published metas tuned" : "Missing keyword or length check"}
          </p>
        </button>
      </div>

      {/* TABS & SEARCH BAR */}
      <div className="bg-white rounded-3xl border border-brand-border p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-brand-border pb-4">
          <div className="inline-flex flex-wrap items-center bg-brand-warm-bg p-1 rounded-xl border border-brand-border text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab("core")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === "core"
                  ? "bg-white text-brand-navy shadow-2xs"
                  : "text-secondary-text hover:text-brand-navy"
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-brand-orange" />
              <span>Core Pages Meta ({corePages.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("dynamic")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === "dynamic"
                  ? "bg-white text-brand-navy shadow-2xs"
                  : "text-secondary-text hover:text-brand-navy"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Services &amp; Blogs SEO ({serviceSeoList.length + blogSeoList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sitemap")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === "sitemap"
                  ? "bg-white text-brand-navy shadow-2xs"
                  : "text-secondary-text hover:text-brand-navy"
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sitemap &amp; Robots ({sitemapEntries.length})</span>
            </button>
          </div>

          {activeTab !== "core" && (
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by URL, title, or keyword..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-brand-border text-xs text-brand-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-secondary-text">Loading SEO records...</div>
        ) : activeTab === "core" ? (
          /* TAB 1: CORE PAGES META */
          <div className="overflow-x-auto rounded-2xl border border-brand-border">
            <table className="w-full text-left text-xs tabular-nums border-collapse">
              <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text">
                <tr>
                  <th className="px-4 py-3">Page &amp; Route</th>
                  <th className="px-4 py-3">SEO Meta Title &amp; Description</th>
                  <th className="px-4 py-3">Focus Keyword</th>
                  <th className="px-4 py-3">Indexing</th>
                  <th className="px-4 py-3">Sitemap</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {corePages.map((pg) => {
                  const titleOk = pg.metaTitle.length >= 40 && pg.metaTitle.length <= 65;
                  const descOk = pg.metaDescription.length >= 110 && pg.metaDescription.length <= 165;
                  return (
                    <tr key={pg.path} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-brand-navy">{pg.label}</div>
                        <div className="text-[11px] font-mono text-slate-500">{pg.path}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                          Schema: {pg.schemaType}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 max-w-md space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-brand-navy line-clamp-1">{pg.metaTitle}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              titleOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {pg.metaTitle.length}c
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-[11px] text-secondary-text line-clamp-2">{pg.metaDescription}</p>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              descOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {pg.metaDescription.length}c
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {pg.focusKeyword ? (
                          <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-semibold">
                            {pg.focusKeyword}
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-600 font-semibold">Missing keyword</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleQuickToggleCore(pg, "robotsIndex")}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border disabled:opacity-60 disabled:cursor-not-allowed ${
                            pg.robotsIndex
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-300"
                          }`}
                        >
                          {pg.robotsIndex ? "index" : "noindex"}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleQuickToggleCore(pg, "inSitemap")}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border disabled:opacity-60 disabled:cursor-not-allowed ${
                            pg.inSitemap && pg.robotsIndex
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {pg.inSitemap && pg.robotsIndex ? "Included" : "Excluded"}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={pg.path}
                            target="_blank"
                            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-brand-navy hover:bg-slate-50"
                            title="Open Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal({ kind: "core", item: pg })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-navy text-white font-bold hover:bg-slate-800"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>{isReadOnly ? "View" : "Edit Meta"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : activeTab === "dynamic" ? (
          /* TAB 2: SERVICES & BLOGS SEO */
          <div className="overflow-x-auto rounded-2xl border border-brand-border">
            <table className="w-full text-left text-xs tabular-nums border-collapse">
              <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Page &amp; URL</th>
                  <th className="px-4 py-3">Meta Title &amp; Description</th>
                  <th className="px-4 py-3">Focus Keyword</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {filteredDynamicItems.map(({ kind, item }) => (
                  <tr key={`${kind}-${item.id}`} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          kind === "service"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-indigo-50 text-indigo-800 border-indigo-200"
                        }`}
                      >
                        {kind === "service" ? (
                          <Layers className="w-3 h-3" />
                        ) : (
                          <BookOpen className="w-3 h-3" />
                        )}
                        {kind === "service" ? "Service" : "Blog"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="font-bold text-brand-navy truncate">{item.title}</div>
                      <div className="text-[11px] font-mono text-slate-400 truncate">
                        /{kind === "service" ? "services" : "blog"}/{item.slug}
                      </div>
                      {item.status !== "PUBLISHED" && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                          DRAFT (noindex)
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 max-w-md space-y-1">
                      <div className="font-semibold text-brand-navy line-clamp-1">
                        {item.metaTitle}{" "}
                        <span className="text-[10px] text-slate-400">({item.metaTitle.length}c)</span>
                      </div>
                      <p className="text-[11px] text-secondary-text line-clamp-2">
                        {item.metaDescription}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {item.focusKeyword ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                          {item.focusKeyword}
                        </span>
                      ) : (
                        <span className="text-[11px] text-amber-600 font-semibold">Unset</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal({ kind, item })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-navy text-white font-bold hover:bg-slate-800"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{isReadOnly ? "View" : "Edit SEO"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* TAB 3: LIVE SITEMAP & ROBOTS INSPECTOR */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-brand-navy flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Indexable URLs in /sitemap.xml ({filteredSitemap.length})</span>
                </h2>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-brand-border max-h-[520px] overflow-y-auto">
                <table className="w-full text-left text-xs tabular-nums border-collapse">
                  <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text sticky top-0">
                    <tr>
                      <th className="px-4 py-2.5">Source</th>
                      <th className="px-4 py-2.5">Canonical URL</th>
                      <th className="px-4 py-2.5 text-right">Last Modified</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border/70">
                    {filteredSitemap.map((entry) => (
                      <tr key={entry.url} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-brand-navy text-[10px] font-bold">
                            {entry.source}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <a
                            href={entry.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] text-indigo-700 hover:underline flex items-center gap-1"
                          >
                            <span>{entry.url}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          <div className="text-[11px] text-secondary-text">{entry.label}</div>
                        </td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap text-[11px] text-slate-500">
                          {new Date(entry.lastModified).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-brand-orange uppercase tracking-wider text-[11px]">
                    Active /robots.txt Rules
                  </span>
                  <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-slate-300 hover:text-white underline"
                  >
                    View Raw
                  </a>
                </div>
                <pre className="text-[11px] font-mono leading-relaxed text-emerald-300 whitespace-pre-wrap">
                  {robotsPreview}
                </pre>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-brand-border space-y-3">
                <h3 className="text-xs font-bold text-brand-navy flex items-center gap-1.5">
                  <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                  <span>Excluded from Sitemap ({excludedUrls.length})</span>
                </h3>
                {excludedUrls.length > 0 ? (
                  <ul className="space-y-2 text-[11px]">
                    {excludedUrls.map((ex, i) => (
                      <li
                        key={i}
                        className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="truncate">
                          <div className="font-bold text-brand-navy truncate">{ex.label}</div>
                          <div className="font-mono text-[10px] text-slate-400 truncate">{ex.url}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold text-[10px] shrink-0">
                          {ex.reason}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-secondary-text">No excluded pages.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* EDIT META MODAL (CORE / SERVICE / BLOG) */}
      {/* ========================================================================= */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-[#FAF9F6] border border-slate-300 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-orange">
                  {editTarget.kind === "core"
                    ? "Core Page SEO"
                    : editTarget.kind === "service"
                    ? "Service SEO"
                    : "Blog SEO"}
                </span>
                <h2 className="text-base sm:text-lg font-black text-brand-navy">
                  Edit SEO:{" "}
                  {editTarget.kind === "core" ? editTarget.item.label : editTarget.item.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {!isReadOnly && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveSeo}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#F28C00] hover:bg-[#e08200] text-white text-xs font-bold shadow-md disabled:opacity-45 disabled:pointer-events-none"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{saving ? "Saving..." : "Save SEO"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <fieldset disabled={isReadOnly} className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">SEO Meta Title (50–60 chars ideal)</label>
                    <span
                      className={`font-bold ${
                        metaTitle.length >= 45 && metaTitle.length <= 65
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {metaTitle.length} / 60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">SEO Meta Description (140–160 chars ideal)</label>
                    <span
                      className={`font-bold ${
                        metaDescription.length >= 120 && metaDescription.length <= 165
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {metaDescription.length} / 160 chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Focus Keyword</label>
                  <input
                    type="text"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    placeholder="e.g. acting driver in chennai"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Canonical URL</label>
                  <input
                    type="text"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-mono text-[11px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Open Graph Title</label>
                  <input
                    type="text"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">Open Graph Image URL</label>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline"
                    >
                      <Upload className="w-3 h-3" />
                      <span>{uploading ? "Uploading..." : "Upload"}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={ogImageUrl}
                    onChange={(e) => setOgImageUrl(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-mono text-[11px]"
                  />
                  <div className="flex flex-wrap gap-1 pt-1">
                    {OG_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setOgImageUrl(p.url)}
                        className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="font-bold text-slate-700">Open Graph Description</label>
                  <textarea
                    rows={2}
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                {editTarget.kind !== "blog" && (
                  <div className="md:col-span-2 flex flex-wrap items-center gap-5 pt-1">
                    <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={robotsIndex}
                        onChange={(e) => setRobotsIndex(e.target.checked)}
                        className="w-4 h-4 accent-[#F28C00]"
                      />
                      <span>Allow Search Engine Indexing (index)</span>
                    </label>

                    <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={robotsFollow}
                        onChange={(e) => setRobotsFollow(e.target.checked)}
                        className="w-4 h-4 accent-[#F28C00]"
                      />
                      <span>Follow Links (follow)</span>
                    </label>

                    {editTarget.kind === "core" && (
                      <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={inSitemap}
                          onChange={(e) => setInSitemap(e.target.checked)}
                          className="w-4 h-4 accent-[#F28C00]"
                        />
                        <span>Include in /sitemap.xml</span>
                      </label>
                    )}
                  </div>
                )}
              </div>

              {/* Live SERP Preview */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Live Google Search Result Preview
                </div>
                <div className="text-[11px] font-mono text-slate-500">
                  {canonicalUrl || "https://www.key2drivers.in"}
                </div>
                <div className="text-base text-[#1a0dab] font-medium leading-snug">
                  {metaTitle || "Key2Drive Page Title"}
                </div>
                <div className="text-xs text-[#4d5156] leading-relaxed">
                  {metaDescription || "Page meta description shown in Google Search results..."}
                </div>
              </div>
            </fieldset>
          </div>
        </div>
      )}
    </div>
  );
}
