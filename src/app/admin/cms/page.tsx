"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  FileEdit,
  Home,
  Info,
  Layers,
  Phone,
  BookOpen,
  FileText,
  Settings,
  Save,
  RotateCcw,
  ExternalLink,
  Upload,
  Video,
  Plus,
  Trash2,
  Globe,
  RefreshCw,
  MapPin,
} from "lucide-react";
import { buildGoogleMapsDirectionsUrl } from "@/lib/cms/mapUtils";
import {
  AllSitePageContents,
  DEFAULT_SITE_CONTENT,
  SitePageKey,
} from "@/lib/cms/pageContentDefaults";
import { useAdminRole } from "../AdminLayoutClient";

const TAB_CONFIG: Array<{
  key: SitePageKey;
  label: string;
  previewPath: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "home", label: "Home Page", previewPath: "/", icon: Home },
  { key: "about", label: "About Page", previewPath: "/about", icon: Info },
  { key: "servicesOverview", label: "Services Page", previewPath: "/services", icon: Layers },
  { key: "contact", label: "Contact Page", previewPath: "/contact", icon: Phone },
  { key: "blogOverview", label: "Blog Header", previewPath: "/blog", icon: BookOpen },
  { key: "terms", label: "Terms Page", previewPath: "/terms", icon: FileText },
  { key: "global", label: "Global Brand & Phone", previewPath: "/", icon: Settings },
];

const IMAGE_PRESETS = [
  { label: "Indian Chauffeur Hero", url: "/images/chauffeur-indian.jpg" },
  { label: "About Verified Driver", url: "/images/about-driver-indian.jpg" },
  { label: "Airport & Highway", url: "/images/service-airport.jpg" },
  { label: "Dispatch City View", url: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?q=80&w=1000&auto=format&fit=crop" },
];

export default function AdminCmsPage() {
  const router = useRouter();
  const { isReadOnly } = useAdminRole();
  const [contents, setContents] = useState<AllSitePageContents>(() =>
    structuredClone(DEFAULT_SITE_CONTENT)
  );
  const [updatedAtByKey, setUpdatedAtByKey] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<SitePageKey>("home");
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const pendingUploadTargetRef = useRef<{
    onUrl: (url: string) => void;
    fieldId: string;
  } | null>(null);

  const fetchAllCms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/cms?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success && data.contents) {
        setContents(data.contents);
        setUpdatedAtByKey(data.updatedAtByKey || {});
      } else {
        toast.error(data.error || "Failed to load Page Content CMS");
      }
    } catch {
      toast.error("Network error while loading CMS content");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllCms();
  }, [fetchAllCms]);

  const triggerUpload = (fieldId: string, onUrl: (url: string) => void) => {
    pendingUploadTargetRef.current = { fieldId, onUrl };
    fileInputRef.current?.click();
  };

  const triggerVideoUpload = (fieldId: string, onUrl: (url: string) => void) => {
    pendingUploadTargetRef.current = { fieldId, onUrl };
    videoInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = pendingUploadTargetRef.current;
    const isVideoInput = e.target === videoInputRef.current;
    if (!file || !target) return;

    try {
      setUploadingField(target.fieldId);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        target.onUrl(data.url);
        toast.success(
          `${isVideoInput ? "Video" : "Image"} uploaded! Click Save Changes to publish live.`
        );
      } else {
        toast.error(data.error || `${isVideoInput ? "Video" : "Image"} upload failed`);
      }
    } catch {
      toast.error(`Failed to upload ${isVideoInput ? "video" : "image"}`);
    } finally {
      setUploadingField(null);
      pendingUploadTargetRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    if (isReadOnly) {
      toast.error("Read-Only Admin access: only Super Admin can save CMS changes.");
      return;
    }
    try {
      setSaving(true);
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageKey: activeTab,
          content: contents[activeTab],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save CMS section");
      }
      setContents((prev) => ({ ...prev, [activeTab]: data.content }));
      setUpdatedAtByKey((prev) => ({ ...prev, [activeTab]: new Date().toISOString() }));
      toast.success(`${currentTabMeta.label} updated live!`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Error saving CMS content");
    } finally {
      setSaving(false);
    }
  };

  const handleResetSection = async () => {
    if (isReadOnly) {
      toast.error("Read-Only Admin access: only Super Admin can reset CMS content.");
      return;
    }
    try {
      setSaving(true);
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageKey: activeTab,
          action: "reset",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to reset section");
      }
      setContents((prev) => ({ ...prev, [activeTab]: data.content }));
      setUpdatedAtByKey((prev) => ({ ...prev, [activeTab]: new Date().toISOString() }));
      toast.success(`${currentTabMeta.label} restored to default copy.`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Reset failed");
    } finally {
      setSaving(false);
    }
  };

  const updateSection = <K extends SitePageKey>(
    key: K,
    updater: (prev: AllSitePageContents[K]) => AllSitePageContents[K]
  ) => {
    setContents((prev) => ({
      ...prev,
      [key]: updater(prev[key]),
    }));
  };

  const currentTabMeta = TAB_CONFIG.find((t) => t.key === activeTab) || TAB_CONFIG[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans pb-20 text-slate-800">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={videoInputRef}
        onChange={handleFileChange}
        accept="video/mp4,video/webm,video/quicktime,video/ogg"
        className="hidden"
      />

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-orange uppercase tracking-wider mb-1">
            <FileEdit className="w-4 h-4" />
            <span>Dynamic Website Content Control</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy font-manrope">
            Page Content &amp; Image CMS
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-1">
            Edit headlines, copy, images, areas, FAQs, phone numbers, and sections across every customer page—live without code changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/seo"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-brand-border text-xs font-bold text-brand-navy hover:bg-slate-50 shadow-2xs"
          >
            <Globe className="w-3.5 h-3.5 text-brand-orange" />
            <span>SEO Meta &amp; Sitemap</span>
          </Link>

          <a
            href={currentTabMeta.previewPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-brand-border text-xs font-bold text-brand-navy hover:bg-slate-50 shadow-2xs"
          >
            <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
            <span>View Live {currentTabMeta.label}</span>
          </a>

          {!isReadOnly && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={handleResetSection}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-brand-border text-xs font-bold text-slate-600 hover:text-red-700 hover:border-red-200 hover:bg-red-50/40 disabled:opacity-45 disabled:pointer-events-none"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Section</span>
              </button>

              <button
                type="button"
                disabled={saving || loading}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#F28C00] hover:bg-[#e08200] text-white text-xs font-extrabold shadow-md disabled:opacity-45 disabled:pointer-events-none"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : `Save ${currentTabMeta.label}`}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* SECTION TABS */}
      <div className="bg-white rounded-3xl border border-brand-border p-4 sm:p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-brand-warm-bg p-1.5 rounded-2xl border border-brand-border text-xs font-bold">
            {TAB_CONFIG.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all ${
                    isActive
                      ? "bg-brand-navy text-white shadow-sm"
                      : "text-secondary-text hover:text-brand-navy hover:bg-white/60"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-brand-orange" : ""}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={fetchAllCms}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {updatedAtByKey[activeTab] && (
          <div className="text-[11px] text-slate-500">
            Last updated:{" "}
            <span className="font-semibold text-brand-navy">
              {new Date(updatedAtByKey[activeTab]).toLocaleString("en-IN")}
            </span>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-xs text-secondary-text">
            Loading page content configuration...
          </div>
        ) : (
          <fieldset disabled={isReadOnly} className="space-y-6 text-xs disabled:opacity-90">
            {/* ============================================================== */}
            {/* TAB 1: HOME PAGE CMS */}
            {/* ============================================================== */}
            {activeTab === "home" && (
              <div className="space-y-6">
                {/* Home Hero */}
                <SectionCard title="1. Home Hero Headline, Subcopy & Buttons">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="Hero H1 Line 1 (White)"
                      value={contents.home.heroTitleLine1}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroTitleLine1: v }))}
                    />
                    <Field
                      label="Hero H1 Line 2 (Orange Highlight)"
                      value={contents.home.heroTitleHighlight}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroTitleHighlight: v }))}
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Hero Subtitle Paragraph"
                        rows={3}
                        value={contents.home.heroSubtitle}
                        onChange={(v) => updateSection("home", (p) => ({ ...p, heroSubtitle: v }))}
                      />
                    </div>
                    <Field
                      label="Primary Button Text"
                      value={contents.home.primaryCtaLabel}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, primaryCtaLabel: v }))}
                    />
                    <Field
                      label="Primary Button Link"
                      value={contents.home.primaryCtaHref}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, primaryCtaHref: v }))}
                    />
                    <Field
                      label="Secondary Button Text"
                      value={contents.home.secondaryCtaLabel}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, secondaryCtaLabel: v }))}
                    />
                    <Field
                      label="Secondary Button Link"
                      value={contents.home.secondaryCtaHref}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, secondaryCtaHref: v }))}
                    />
                  </div>
                </SectionCard>

                {/* Home Hero Image / Video */}
                <SectionCard title="2. Home Hero Visual (Image Upload / Video)">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ImageUploaderField
                      label="Hero Main / Fallback Photo URL"
                      value={contents.home.heroPosterImage}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroPosterImage: v }))}
                      uploading={uploadingField === "home-hero"}
                      onUpload={() =>
                        triggerUpload("home-hero", (url) =>
                          updateSection("home", (p) => ({ ...p, heroPosterImage: url }))
                        )
                      }
                    />
                    <Field
                      label="Hero Image Alt Text (for SEO)"
                      value={contents.home.heroImageAlt}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroImageAlt: v }))}
                    />
                    <Field
                      label="Badge Top-Left (Verified)"
                      value={contents.home.heroBadgeVerified}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroBadgeVerified: v }))}
                    />
                    <Field
                      label="Badge Bottom-Right (Location)"
                      value={contents.home.heroBadgeLocation}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroBadgeLocation: v }))}
                    />
                    <VideoUploaderField
                      label="Hero Video (MP4 / WebM Upload or URL)"
                      value={contents.home.heroVideoUrl}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, heroVideoUrl: v }))}
                      uploading={uploadingField === "home-video"}
                      onUpload={() =>
                        triggerVideoUpload("home-video", (url) =>
                          updateSection("home", (p) => ({ ...p, heroVideoUrl: url, heroShowVideo: true }))
                        )
                      }
                    />
                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 font-bold text-brand-navy cursor-pointer">
                        <input
                          type="checkbox"
                          checked={contents.home.heroShowVideo}
                          onChange={(e) =>
                            updateSection("home", (p) => ({ ...p, heroShowVideo: e.target.checked }))
                          }
                          className="w-4 h-4 accent-[#F28C00]"
                        />
                        <span>Play Looping Video Over Hero Image (Uncheck for Photo Only)</span>
                      </label>
                    </div>
                  </div>
                </SectionCard>

                {/* Trust Strip */}
                <SectionCard title="3. Floating Quick Trust Strip (4 Pillars)">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {contents.home.trustStrip.map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                        <div className="font-bold text-brand-navy">Trust Item #{idx + 1}</div>
                        <Field
                          label="Title"
                          value={item.title}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.trustStrip];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, trustStrip: next };
                            })
                          }
                        />
                        <Field
                          label="Subtitle"
                          value={item.subtitle}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.trustStrip];
                              next[idx] = { ...next[idx], subtitle: v };
                              return { ...p, trustStrip: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* 3-Step Journey */}
                <SectionCard title="4. How to Book (3-Step Booking Section)">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Field
                      label="Eyebrow Badge"
                      value={contents.home.journeyBadge}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, journeyBadge: v }))}
                    />
                    <Field
                      label="Section Heading"
                      value={contents.home.journeyHeading}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, journeyHeading: v }))}
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Section Subtitle"
                        rows={2}
                        value={contents.home.journeySubtitle}
                        onChange={(v) => updateSection("home", (p) => ({ ...p, journeySubtitle: v }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {contents.home.journeySteps.map((st, idx) => (
                      <div key={st.num} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                        <div className="font-bold text-brand-orange">Step {st.num}</div>
                        <Field
                          label="Step Title"
                          value={st.title}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.journeySteps];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, journeySteps: next };
                            })
                          }
                        />
                        <Field
                          label="Eyebrow Label"
                          value={st.eyebrow}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.journeySteps];
                              next[idx] = { ...next[idx], eyebrow: v };
                              return { ...p, journeySteps: next };
                            })
                          }
                        />
                        <Field
                          label="Sub-label"
                          value={st.sublabel}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.journeySteps];
                              next[idx] = { ...next[idx], sublabel: v };
                              return { ...p, journeySteps: next };
                            })
                          }
                        />
                        <TextAreaField
                          label="Step Description"
                          rows={3}
                          value={st.description}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.journeySteps];
                              next[idx] = { ...next[idx], description: v };
                              return { ...p, journeySteps: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* Service Areas */}
                <SectionCard
                  title="5. Areas We Serve in Chennai"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("home", (p) => ({
                          ...p,
                          areas: [...p.areas, { name: "New Area Name", desc: "Coverage description..." }],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-navy text-white text-[11px] font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Area</span>
                    </button>
                  }
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Field
                      label="Eyebrow Badge"
                      value={contents.home.areasBadge}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, areasBadge: v }))}
                    />
                    <Field
                      label="Heading"
                      value={contents.home.areasHeading}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, areasHeading: v }))}
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Subtitle"
                        rows={2}
                        value={contents.home.areasSubtitle}
                        onChange={(v) => updateSection("home", (p) => ({ ...p, areasSubtitle: v }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {contents.home.areas.map((area, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 relative">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-brand-navy">Area #{idx + 1}</span>
                          {contents.home.areas.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection("home", (p) => ({
                                  ...p,
                                  areas: p.areas.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-600"
                              title="Remove Area"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <Field
                          label="Locality Name"
                          value={area.name}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.areas];
                              next[idx] = { ...next[idx], name: v };
                              return { ...p, areas: next };
                            })
                          }
                        />
                        <TextAreaField
                          label="Description"
                          rows={2}
                          value={area.desc}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.areas];
                              next[idx] = { ...next[idx], desc: v };
                              return { ...p, areas: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* FAQs */}
                <SectionCard
                  title="6. Home Frequently Asked Questions"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("home", (p) => ({
                          ...p,
                          faqs: [...p.faqs, { question: "New question?", answer: "Answer details..." }],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-navy text-white text-[11px] font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add FAQ</span>
                    </button>
                  }
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Field
                      label="FAQ Eyebrow"
                      value={contents.home.faqBadge}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, faqBadge: v }))}
                    />
                    <Field
                      label="FAQ Heading"
                      value={contents.home.faqHeading}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, faqHeading: v }))}
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="FAQ Subtitle"
                        rows={2}
                        value={contents.home.faqSubtitle}
                        onChange={(v) => updateSection("home", (p) => ({ ...p, faqSubtitle: v }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    {contents.home.faqs.map((faq, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-brand-navy">FAQ #{idx + 1}</span>
                          {contents.home.faqs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection("home", (p) => ({
                                  ...p,
                                  faqs: p.faqs.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-600"
                              title="Remove FAQ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <Field
                          label="Question"
                          value={faq.question}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.faqs];
                              next[idx] = { ...next[idx], question: v };
                              return { ...p, faqs: next };
                            })
                          }
                        />
                        <TextAreaField
                          label="Answer"
                          rows={2}
                          value={faq.answer}
                          onChange={(v) =>
                            updateSection("home", (p) => {
                              const next = [...p.faqs];
                              next[idx] = { ...next[idx], answer: v };
                              return { ...p, faqs: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* Final CTA */}
                <SectionCard title="7. Home Final Call-To-Action Banner">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="CTA Heading"
                      value={contents.home.ctaHeading}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, ctaHeading: v }))}
                    />
                    <Field
                      label="Primary CTA Button Label"
                      value={contents.home.ctaPrimaryLabel}
                      onChange={(v) => updateSection("home", (p) => ({ ...p, ctaPrimaryLabel: v }))}
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="CTA Subtitle"
                        rows={2}
                        value={contents.home.ctaSubtitle}
                        onChange={(v) => updateSection("home", (p) => ({ ...p, ctaSubtitle: v }))}
                      />
                    </div>
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: ABOUT PAGE CMS */}
            {/* ============================================================== */}
            {activeTab === "about" && (
              <div className="space-y-6">
                <SectionCard title="1. About Hero Section & Verified Driver Image">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Field
                        label="About Hero H1 Heading"
                        value={contents.about.heroTitle}
                        onChange={(v) => updateSection("about", (p) => ({ ...p, heroTitle: v }))}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="About Hero Intro Paragraph"
                        rows={3}
                        value={contents.about.heroDescription}
                        onChange={(v) => updateSection("about", (p) => ({ ...p, heroDescription: v }))}
                      />
                    </div>
                    <ImageUploaderField
                      label="About Hero Photo URL"
                      value={contents.about.heroImage}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, heroImage: v }))}
                      uploading={uploadingField === "about-hero"}
                      onUpload={() =>
                        triggerUpload("about-hero", (url) =>
                          updateSection("about", (p) => ({ ...p, heroImage: url }))
                        )
                      }
                    />
                    <Field
                      label="Image Alt Text"
                      value={contents.about.heroImageAlt}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, heroImageAlt: v }))}
                    />
                    <Field
                      label="Photo Green Badge"
                      value={contents.about.heroBadgeVerified}
                      onChange={(v) =>
                        updateSection("about", (p) => ({ ...p, heroBadgeVerified: v }))
                      }
                    />
                    <Field
                      label="Photo Location Pill"
                      value={contents.about.heroBadgeLocation}
                      onChange={(v) =>
                        updateSection("about", (p) => ({ ...p, heroBadgeLocation: v }))
                      }
                    />
                  </div>
                </SectionCard>

                <SectionCard title="2. Trust Metrics Strip (4 Boxes)">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {contents.about.metrics.map((m, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <Field
                          label="Number / Score"
                          value={m.value}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.metrics];
                              next[idx] = { ...next[idx], value: v };
                              return { ...p, metrics: next };
                            })
                          }
                        />
                        <Field
                          label="Suffix (+ / Mins / %)"
                          value={m.suffix}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.metrics];
                              next[idx] = { ...next[idx], suffix: v };
                              return { ...p, metrics: next };
                            })
                          }
                        />
                        <Field
                          label="Label"
                          value={m.label}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.metrics];
                              next[idx] = { ...next[idx], label: v };
                              return { ...p, metrics: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard title="3. Core Value Pillars (4 Cards)">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Field
                      label="Pillars Eyebrow"
                      value={contents.about.pillarsBadge}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, pillarsBadge: v }))}
                    />
                    <Field
                      label="Pillars Heading"
                      value={contents.about.pillarsHeading}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, pillarsHeading: v }))}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {contents.about.pillars.map((pillar, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <Field
                          label={`Pillar #${idx + 1} Title`}
                          value={pillar.title}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.pillars];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, pillars: next };
                            })
                          }
                        />
                        <TextAreaField
                          label="Description"
                          rows={2}
                          value={pillar.description}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.pillars];
                              next[idx] = { ...next[idx], description: v };
                              return { ...p, pillars: next };
                            })
                          }
                        />
                        <Field
                          label="Bottom Badge Text"
                          value={pillar.badge}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.pillars];
                              next[idx] = { ...next[idx], badge: v };
                              return { ...p, pillars: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard title="4. Our Story & Safety Guarantee Box">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="Story Eyebrow"
                      value={contents.about.storyBadge}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, storyBadge: v }))}
                    />
                    <Field
                      label="Story Heading"
                      value={contents.about.storyHeading}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, storyHeading: v }))}
                    />
                    <div className="md:col-span-2 space-y-2">
                      <label className="font-bold text-slate-700 block">
                        Story Paragraphs (one paragraph per box)
                      </label>
                      {contents.about.storyParagraphs.map((para, idx) => (
                        <TextAreaField
                          key={idx}
                          label={`Paragraph ${idx + 1}`}
                          rows={2}
                          value={para}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.storyParagraphs];
                              next[idx] = v;
                              return { ...p, storyParagraphs: next };
                            })
                          }
                        />
                      ))}
                    </div>
                    <Field
                      label="Guarantee Card Title"
                      value={contents.about.guaranteeTitle}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, guaranteeTitle: v }))}
                    />
                    <Field
                      label="Guarantee Box Subheading"
                      value={contents.about.guaranteeBoxTitle}
                      onChange={(v) =>
                        updateSection("about", (p) => ({ ...p, guaranteeBoxTitle: v }))
                      }
                    />
                    <TextAreaField
                      label="Guarantee Description"
                      rows={2}
                      value={contents.about.guaranteeDescription}
                      onChange={(v) =>
                        updateSection("about", (p) => ({ ...p, guaranteeDescription: v }))
                      }
                    />
                    <TextAreaField
                      label="Guarantee Direct Promise"
                      rows={2}
                      value={contents.about.guaranteeBoxBody}
                      onChange={(v) =>
                        updateSection("about", (p) => ({ ...p, guaranteeBoxBody: v }))
                      }
                    />
                  </div>
                </SectionCard>

                <SectionCard title="5. 6-Step Driver Verification Process & Bottom CTA">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Field
                      label="Verification Eyebrow"
                      value={contents.about.vettingBadge}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, vettingBadge: v }))}
                    />
                    <Field
                      label="Verification Heading"
                      value={contents.about.vettingHeading}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, vettingHeading: v }))}
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Verification Subtitle"
                        rows={2}
                        value={contents.about.vettingSubtitle}
                        onChange={(v) =>
                          updateSection("about", (p) => ({ ...p, vettingSubtitle: v }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
                    {contents.about.vettingSteps.map((st, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <Field
                          label={`Step ${st.step} Title`}
                          value={st.title}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.vettingSteps];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, vettingSteps: next };
                            })
                          }
                        />
                        <TextAreaField
                          label="Description"
                          rows={2}
                          value={st.desc}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.vettingSteps];
                              next[idx] = { ...next[idx], desc: v };
                              return { ...p, vettingSteps: next };
                            })
                          }
                        />
                        <Field
                          label="Badge"
                          value={st.badge}
                          onChange={(v) =>
                            updateSection("about", (p) => {
                              const next = [...p.vettingSteps];
                              next[idx] = { ...next[idx], badge: v };
                              return { ...p, vettingSteps: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                    <Field
                      label="Bottom CTA Heading"
                      value={contents.about.ctaHeading}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, ctaHeading: v }))}
                    />
                    <Field
                      label="Bottom CTA Subtitle"
                      value={contents.about.ctaSubtitle}
                      onChange={(v) => updateSection("about", (p) => ({ ...p, ctaSubtitle: v }))}
                    />
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: SERVICES OVERVIEW PAGE CMS */}
            {/* ============================================================== */}
            {activeTab === "servicesOverview" && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-amber-950 text-sm">
                      Looking to edit individual Services (Hourly, Full Day, Airport, Outstation, etc.)?
                    </div>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Each service card, detail page content, hero banner, FAQs, and image lives in Services CMS.
                    </p>
                  </div>
                  <Link
                    href="/admin/services"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold shrink-0 hover:bg-slate-800"
                  >
                    <Layers className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Open Services CMS</span>
                  </Link>
                </div>

                <SectionCard title="Services Directory Header, Photo & Help Banner">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Field
                        label="Services Page H1 Title"
                        value={contents.servicesOverview.heroTitle}
                        onChange={(v) =>
                          updateSection("servicesOverview", (p) => ({ ...p, heroTitle: v }))
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Services Page Subtitle"
                        rows={3}
                        value={contents.servicesOverview.heroSubtitle}
                        onChange={(v) =>
                          updateSection("servicesOverview", (p) => ({ ...p, heroSubtitle: v }))
                        }
                      />
                    </div>
                    <ImageUploaderField
                      label="Services Header Feature Image"
                      value={contents.servicesOverview.heroImage}
                      onChange={(v) =>
                        updateSection("servicesOverview", (p) => ({ ...p, heroImage: v }))
                      }
                      uploading={uploadingField === "services-hero"}
                      onUpload={() =>
                        triggerUpload("services-hero", (url) =>
                          updateSection("servicesOverview", (p) => ({ ...p, heroImage: url }))
                        )
                      }
                    />
                    <Field
                      label="Image Alt Text"
                      value={contents.servicesOverview.heroImageAlt}
                      onChange={(v) =>
                        updateSection("servicesOverview", (p) => ({ ...p, heroImageAlt: v }))
                      }
                    />
                    <Field
                      label="Overlay Banner Text"
                      value={contents.servicesOverview.heroBannerTitle}
                      onChange={(v) =>
                        updateSection("servicesOverview", (p) => ({ ...p, heroBannerTitle: v }))
                      }
                    />
                    <Field
                      label="Overlay Status Badge"
                      value={contents.servicesOverview.heroBannerStatus}
                      onChange={(v) =>
                        updateSection("servicesOverview", (p) => ({ ...p, heroBannerStatus: v }))
                      }
                    />
                    <Field
                      label="Bottom Help Banner Heading"
                      value={contents.servicesOverview.helpBannerTitle}
                      onChange={(v) =>
                        updateSection("servicesOverview", (p) => ({ ...p, helpBannerTitle: v }))
                      }
                    />
                    <Field
                      label="Bottom Help Banner Subtitle"
                      value={contents.servicesOverview.helpBannerSubtitle}
                      onChange={(v) =>
                        updateSection("servicesOverview", (p) => ({ ...p, helpBannerSubtitle: v }))
                      }
                    />
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 4: CONTACT PAGE CMS */}
            {/* ============================================================== */}
            {activeTab === "contact" && (
              <div className="space-y-6">
                <SectionCard title="Contact Page Headline, Dispatch Photo & Form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Field
                        label="Contact Page H1 Title"
                        value={contents.contact.heroTitle}
                        onChange={(v) => updateSection("contact", (p) => ({ ...p, heroTitle: v }))}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Contact Page Subtitle"
                        rows={2}
                        value={contents.contact.heroSubtitle}
                        onChange={(v) => updateSection("contact", (p) => ({ ...p, heroSubtitle: v }))}
                      />
                    </div>
                    <ImageUploaderField
                      label="Left Panel Background Image"
                      value={contents.contact.backgroundImage}
                      onChange={(v) => updateSection("contact", (p) => ({ ...p, backgroundImage: v }))}
                      uploading={uploadingField === "contact-bg"}
                      onUpload={() =>
                        triggerUpload("contact-bg", (url) =>
                          updateSection("contact", (p) => ({ ...p, backgroundImage: url }))
                        )
                      }
                    />
                    <Field
                      label="Background Image Alt Text"
                      value={contents.contact.backgroundImageAlt}
                      onChange={(v) =>
                        updateSection("contact", (p) => ({ ...p, backgroundImageAlt: v }))
                      }
                    />
                    <Field
                      label="Message Form Heading"
                      value={contents.contact.formHeading}
                      onChange={(v) => updateSection("contact", (p) => ({ ...p, formHeading: v }))}
                    />
                    <Field
                      label="Bottom Helpline Note"
                      value={contents.contact.bottomNotice}
                      onChange={(v) => updateSection("contact", (p) => ({ ...p, bottomNotice: v }))}
                    />
                  </div>
                </SectionCard>

                {/* SEO-Friendly Interactive Map Settings */}
                <SectionCard
                  title="Contact Page Map & Google Maps Settings"
                  action={
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-brand-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contents.contact.mapEnabled !== false}
                        onChange={(e) =>
                          updateSection("contact", (p) => ({
                            ...p,
                            mapEnabled: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-300 text-brand-orange focus:ring-brand-orange"
                      />
                      <span>Show Map &amp; Locations on /contact</span>
                    </label>
                  }
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Field
                        label="Map Section H2 Heading"
                        value={contents.contact.mapHeading}
                        onChange={(v) => updateSection("contact", (p) => ({ ...p, mapHeading: v }))}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Map Section Subtitle"
                        rows={2}
                        value={contents.contact.mapSubtitle}
                        onChange={(v) => updateSection("contact", (p) => ({ ...p, mapSubtitle: v }))}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Field
                        label="Primary Map Location (Address, Landmark, or Latitude,Longitude)"
                        value={contents.contact.mapQuery}
                        onChange={(v) => updateSection("contact", (p) => ({ ...p, mapQuery: v }))}
                      />
                      {contents.contact.mapQuery && (
                        <a
                          href={buildGoogleMapsDirectionsUrl({
                            directionsUrl: contents.contact.mapDirectionsUrl,
                            mapQuery: contents.contact.mapQuery,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline mt-1"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Test Location in Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Optional Custom Google Maps Embed URL (or paste <iframe> code)"
                        rows={2}
                        value={contents.contact.mapEmbedUrl}
                        onChange={(v) => updateSection("contact", (p) => ({ ...p, mapEmbedUrl: v }))}
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Leave blank to automatically generate the map embed from your Primary Map Location or selected Location card.
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <Field
                        label="Optional Custom Google Maps Directions Link (for Open in Google Maps button)"
                        value={contents.contact.mapDirectionsUrl}
                        onChange={(v) =>
                          updateSection("contact", (p) => ({ ...p, mapDirectionsUrl: v }))
                        }
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* Dynamic Multi-Location Manager (Admin can add ANY location) */}
                <SectionCard
                  title="Dispatch Hubs & Branch Locations (Add Any Location)"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("contact", (p) => ({
                          ...p,
                          locations: [
                            ...(p.locations || []),
                            {
                              id: `loc-${Date.now().toString(36)}`,
                              name: "New Dispatch Hub",
                              address: "",
                              city: "Chennai, Tamil Nadu",
                              phone: contents.global.phoneDisplay,
                              hours: "24 Hours / 7 Days",
                              mapQuery: "",
                              directionsUrl: "",
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-slate-800"
                    >
                      <Plus className="w-3.5 h-3.5 text-brand-orange" />
                      <span>Add Location</span>
                    </button>
                  }
                >
                  <p className="text-xs text-slate-600">
                    Every location listed here renders in server HTML, structured Schema (`Place`), and switches the interactive map on the Contact page when clicked.
                  </p>
                  <div className="space-y-4">
                    {(contents.contact.locations || []).map((loc, idx) => (
                      <div
                        key={loc.id || idx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-brand-navy flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                            <span>Location #{idx + 1}</span>
                          </span>
                          {(contents.contact.locations || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection("contact", (p) => ({
                                  ...p,
                                  locations: (p.locations || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[11px] font-bold"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Field
                            label="Location / Hub Name"
                            value={loc.name}
                            onChange={(v) =>
                              updateSection("contact", (p) => ({
                                ...p,
                                locations: (p.locations || []).map((item, i) =>
                                  i === idx ? { ...item, name: v } : item
                                ),
                              }))
                            }
                          />
                          <Field
                            label="City / Region"
                            value={loc.city}
                            onChange={(v) =>
                              updateSection("contact", (p) => ({
                                ...p,
                                locations: (p.locations || []).map((item, i) =>
                                  i === idx ? { ...item, city: v } : item
                                ),
                              }))
                            }
                          />
                          <div className="md:col-span-2">
                            <Field
                              label="Full Street Address"
                              value={loc.address}
                              onChange={(v) =>
                                updateSection("contact", (p) => ({
                                  ...p,
                                  locations: (p.locations || []).map((item, i) =>
                                    i === idx ? { ...item, address: v } : item
                                  ),
                                }))
                              }
                            />
                          </div>
                          <Field
                            label="Location Phone"
                            value={loc.phone}
                            onChange={(v) =>
                              updateSection("contact", (p) => ({
                                ...p,
                                locations: (p.locations || []).map((item, i) =>
                                  i === idx ? { ...item, phone: v } : item
                                ),
                              }))
                            }
                          />
                          <Field
                            label="Operating Hours"
                            value={loc.hours}
                            onChange={(v) =>
                              updateSection("contact", (p) => ({
                                ...p,
                                locations: (p.locations || []).map((item, i) =>
                                  i === idx ? { ...item, hours: v } : item
                                ),
                              }))
                            }
                          />
                          <Field
                            label="Map Query / Coordinates (e.g. Anna Nagar, Chennai or 13.0850,80.2101)"
                            value={loc.mapQuery}
                            onChange={(v) =>
                              updateSection("contact", (p) => ({
                                ...p,
                                locations: (p.locations || []).map((item, i) =>
                                  i === idx ? { ...item, mapQuery: v } : item
                                ),
                              }))
                            }
                          />
                          <Field
                            label="Optional Google Maps Link"
                            value={loc.directionsUrl}
                            onChange={(v) =>
                              updateSection("contact", (p) => ({
                                ...p,
                                locations: (p.locations || []).map((item, i) =>
                                  i === idx ? { ...item, directionsUrl: v } : item
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                {/* Service Coverage Locality Tags */}
                <SectionCard
                  title="Service Coverage Area Tags"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("contact", (p) => ({
                          ...p,
                          serviceAreasList: [...(p.serviceAreasList || []), "New Chennai Locality"],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-slate-800"
                    >
                      <Plus className="w-3.5 h-3.5 text-brand-orange" />
                      <span>Add Area Tag</span>
                    </button>
                  }
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="Coverage Box Heading"
                      value={contents.contact.areasHeading}
                      onChange={(v) => updateSection("contact", (p) => ({ ...p, areasHeading: v }))}
                    />
                    <Field
                      label="Coverage Note"
                      value={contents.contact.areasNote}
                      onChange={(v) => updateSection("contact", (p) => ({ ...p, areasNote: v }))}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(contents.contact.serviceAreasList || []).map((area, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={area}
                          onChange={(e) =>
                            updateSection("contact", (p) => ({
                              ...p,
                              serviceAreasList: (p.serviceAreasList || []).map((a, i) =>
                                i === idx ? e.target.value : a
                              ),
                            }))
                          }
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-xs text-brand-navy"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSection("contact", (p) => ({
                              ...p,
                              serviceAreasList: (p.serviceAreasList || []).filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          aria-label={`Remove area ${area}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 5: BLOG HEADER CMS */}
            {/* ============================================================== */}
            {activeTab === "blogOverview" && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-indigo-950 text-sm">
                      Looking to write or edit individual Blog Posts?
                    </div>
                    <p className="text-[11px] text-indigo-800 mt-0.5">
                      Add, edit, upload cover images, and set focus SEO keywords per post in Blogs CMS.
                    </p>
                  </div>
                  <Link
                    href="/admin/blogs"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold shrink-0 hover:bg-slate-800"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Open Blogs CMS</span>
                  </Link>
                </div>

                <SectionCard title="Blog Index Header & Badge Text">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="Hero H1 Main Part (White)"
                      value={contents.blogOverview.heroTitle}
                      onChange={(v) =>
                        updateSection("blogOverview", (p) => ({ ...p, heroTitle: v }))
                      }
                    />
                    <Field
                      label="Hero H1 Highlight (Orange)"
                      value={contents.blogOverview.heroTitleHighlight}
                      onChange={(v) =>
                        updateSection("blogOverview", (p) => ({ ...p, heroTitleHighlight: v }))
                      }
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Blog Page Subtitle"
                        rows={2}
                        value={contents.blogOverview.heroSubtitle}
                        onChange={(v) =>
                          updateSection("blogOverview", (p) => ({ ...p, heroSubtitle: v }))
                        }
                      />
                    </div>
                    <Field
                      label="Featured Article Pill Label"
                      value={contents.blogOverview.featuredBadge}
                      onChange={(v) =>
                        updateSection("blogOverview", (p) => ({ ...p, featuredBadge: v }))
                      }
                    />
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 6: TERMS PAGE CMS */}
            {/* ============================================================== */}
            {activeTab === "terms" && (
              <div className="space-y-6">
                <SectionCard title="1. Terms Page Header & Notice">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label="Terms H1 Heading"
                      value={contents.terms.heroTitle}
                      onChange={(v) => updateSection("terms", (p) => ({ ...p, heroTitle: v }))}
                    />
                    <Field
                      label="Right Summary Card Title"
                      value={contents.terms.summaryCardTitle}
                      onChange={(v) =>
                        updateSection("terms", (p) => ({ ...p, summaryCardTitle: v }))
                      }
                    />
                    <div className="md:col-span-2">
                      <TextAreaField
                        label="Terms Hero Subtitle"
                        rows={2}
                        value={contents.terms.heroSubtitle}
                        onChange={(v) => updateSection("terms", (p) => ({ ...p, heroSubtitle: v }))}
                      />
                    </div>
                    <Field
                      label="Notice Banner Prefix"
                      value={contents.terms.noticeTitle}
                      onChange={(v) => updateSection("terms", (p) => ({ ...p, noticeTitle: v }))}
                    />
                    <TextAreaField
                      label="Notice Banner Body"
                      rows={2}
                      value={contents.terms.noticeBody}
                      onChange={(v) => updateSection("terms", (p) => ({ ...p, noticeBody: v }))}
                    />
                  </div>
                </SectionCard>

                <SectionCard
                  title="2. Terms & Policy Accordion Clauses"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("terms", (p) => ({
                          ...p,
                          sections: [
                            ...p.sections,
                            {
                              id: p.sections.length + 1,
                              title: "New Policy Clause",
                              content: ["Policy detail paragraph..."],
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-navy text-white text-[11px] font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Clause</span>
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {contents.terms.sections.map((sec, idx) => (
                      <div key={sec.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-brand-navy">Clause #{idx + 1}</span>
                          {contents.terms.sections.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection("terms", (p) => ({
                                  ...p,
                                  sections: p.sections
                                    .filter((_, i) => i !== idx)
                                    .map((s, newIdx) => ({ ...s, id: newIdx + 1 })),
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-red-600"
                              title="Delete Clause"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <Field
                          label="Clause Heading"
                          value={sec.title}
                          onChange={(v) =>
                            updateSection("terms", (p) => {
                              const next = [...p.sections];
                              next[idx] = { ...next[idx], title: v };
                              return { ...p, sections: next };
                            })
                          }
                        />
                        <TextAreaField
                          label="Points (one line per bullet/paragraph)"
                          rows={3}
                          value={sec.content.join("\n")}
                          onChange={(v) =>
                            updateSection("terms", (p) => {
                              const next = [...p.sections];
                              next[idx] = {
                                ...next[idx],
                                content: v
                                  .split("\n")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              };
                              return { ...p, sections: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 7: GLOBAL BRAND, PHONE, WHATSAPP & FOOTER */}
            {/* ============================================================== */}
            {activeTab === "global" && (
              <SectionCard title="Global Brand, Dispatch Phone, WhatsApp, Address & Footer">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    label="Brand Display Name"
                    value={contents.global.brandName}
                    onChange={(v) => updateSection("global", (p) => ({ ...p, brandName: v }))}
                  />
                  <Field
                    label="Support / Booking Email"
                    value={contents.global.emailDisplay}
                    onChange={(v) => updateSection("global", (p) => ({ ...p, emailDisplay: v }))}
                  />
                  <Field
                    label="Phone Display (+91 72001 32709)"
                    value={contents.global.phoneDisplay}
                    onChange={(v) => updateSection("global", (p) => ({ ...p, phoneDisplay: v }))}
                  />
                  <Field
                    label="Phone Dial URI (+917200132709)"
                    value={contents.global.phoneTel}
                    onChange={(v) => updateSection("global", (p) => ({ ...p, phoneTel: v }))}
                  />
                  <Field
                    label="WhatsApp Number (with 91, digits only)"
                    value={contents.global.whatsappNumber}
                    onChange={(v) => updateSection("global", (p) => ({ ...p, whatsappNumber: v }))}
                  />
                  <Field
                    label="Office Headquarters Address"
                    value={contents.global.addressDisplay}
                    onChange={(v) => updateSection("global", (p) => ({ ...p, addressDisplay: v }))}
                  />
                  <div className="md:col-span-2">
                    <TextAreaField
                      label="Default WhatsApp Pre-filled Booking Message"
                      rows={5}
                      value={contents.global.whatsappGreeting}
                      onChange={(v) =>
                        updateSection("global", (p) => ({ ...p, whatsappGreeting: v }))
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <TextAreaField
                      label="Footer Brand Summary Paragraph"
                      rows={2}
                      value={contents.global.footerTagline}
                      onChange={(v) => updateSection("global", (p) => ({ ...p, footerTagline: v }))}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Field
                      label="Copyright Legal Text"
                      value={contents.global.copyrightText}
                      onChange={(v) => updateSection("global", (p) => ({ ...p, copyrightText: v }))}
                    />
                  </div>
                </div>
              </SectionCard>
            )}
          </fieldset>
        )}
      </div>
    </div>
  );
}

function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 className="text-sm sm:text-base font-black text-brand-navy">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="font-bold text-slate-700 block">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange text-brand-navy"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  rows = 3,
  onChange,
}: {
  label: string;
  value: string;
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="font-bold text-slate-700 block">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange text-brand-navy"
      />
    </div>
  );
}

function VideoUploaderField({
  label,
  value,
  onChange,
  uploading,
  onUpload,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  uploading: boolean;
  onUpload: () => void;
}) {
  return (
    <div className="space-y-2 md:col-span-2 pt-2 border-t border-slate-100">
      <label className="font-bold text-slate-700 block">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {value && (
          <div className="w-28 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shrink-0">
            <video
              key={value}
              src={value}
              muted
              playsInline
              controls
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              placeholder="/videos/heroclip.mp4 or uploaded video URL"
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white font-mono text-[11px] text-brand-navy"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={onUpload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold shrink-0 hover:bg-slate-800 disabled:opacity-60"
            >
              <Video className="w-3.5 h-3.5 text-brand-orange" />
              <span>{uploading ? "Uploading..." : "Upload Video"}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
            <button
              type="button"
              onClick={() => onChange("/videos/heroclip.mp4")}
              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
            >
              Default Hero Clip (/videos/heroclip.mp4)
            </button>
            <span>Supports MP4, WebM, MOV up to 25MB.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageUploaderField({
  label,
  value,
  onChange,
  uploading,
  onUpload,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  uploading: boolean;
  onUpload: () => void;
}) {
  return (
    <div className="space-y-2 md:col-span-2">
      <label className="font-bold text-slate-700 block">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {value && (
          <div className="w-24 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={label} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white font-mono text-[11px] text-brand-navy"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={onUpload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold shrink-0 hover:bg-slate-800 disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 text-brand-orange" />
              <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {IMAGE_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => onChange(preset.url)}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold text-slate-700"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
