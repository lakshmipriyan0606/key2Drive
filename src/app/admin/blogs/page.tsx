"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAdminRole } from "../AdminLayoutClient";
import {
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  Eye,
  ExternalLink,
  Check,
  X,
  Star,
  Globe,
  FileText,
  Image as ImageIcon,
  Upload,
  Bold,
  Italic,
  Heading,
  List,
  Quote,
  Clock,
  Monitor,
  Smartphone,
  User,
} from "lucide-react";
import BlogContentRenderer from "@/components/blog/BlogContentRenderer";

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  category: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  readTimeMinutes: number;
  status: "PUBLISHED" | "DRAFT";
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

const BLOG_CATEGORIES = [
  "Driving Guides",
  "Chennai Travel",
  "Safety & Verification",
  "Outstation Trips",
  "Corporate Mobility",
];

const COVER_PRESETS = [
  { label: "About Driver", url: "/images/about-driver-indian.jpg" },
  { label: "Airport Transfer", url: "/images/tariff-airport-indian.jpg" },
  { label: "Outstation Highway", url: "/images/tariff-outstation-indian.jpg" },
  { label: "Executive Driver", url: "/images/chauffeur-indian.jpg" },
];

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminBlogsPage() {
  const router = useRouter();
  const { isReadOnly } = useAdminRole();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  // Studio Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [currentId, setCurrentId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"content" | "media" | "seo">("content");
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Preview Modal State
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Form Fields
  const [title, setTitle] = useState<string>("");
  const [slug, setSlug] = useState<string>("");
  const [slugTouched, setSlugTouched] = useState<boolean>(false);
  const [category, setCategory] = useState<string>("Driving Guides");
  const [status, setStatus] = useState<"PUBLISHED" | "DRAFT">("PUBLISHED");
  const [isFeatured, setIsFeatured] = useState<boolean>(false);
  const [excerpt, setExcerpt] = useState<string>("");
  const [content, setContent] = useState<string>("");

  const [coverImage, setCoverImage] = useState<string>("/images/about-driver-indian.jpg");
  const [coverImageAlt, setCoverImageAlt] = useState<string>("");
  const [authorName, setAuthorName] = useState<string>("Key2Drive Editorial");
  const [authorRole, setAuthorRole] = useState<string>("Chennai Dispatch Desk");

  const [metaTitle, setMetaTitle] = useState<string>("");
  const [metaDescription, setMetaDescription] = useState<string>("");
  const [focusKeyword, setFocusKeyword] = useState<string>("");
  const [tagsInput, setTagsInput] = useState<string>("Chennai, Acting Driver");

  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const fetchPosts = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const res = await fetch(`/api/admin/blogs?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.posts)) {
        setPosts(data.posts);
      } else {
        toast.error(data.error || "Failed to load blog posts");
      }
    } catch {
      toast.error("Failed to fetch blogs from server");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (filterStatus !== "ALL" && p.status !== filterStatus) return false;
      if (filterCategory !== "ALL" && p.category !== filterCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [posts, filterStatus, filterCategory, searchQuery]);

  const wordCount = useMemo(() => {
    return content
      .replace(/[#*_`>-]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }, [content]);

  const estReadMins = Math.max(1, Math.round(wordCount / 180));

  const parsedTags = useMemo(() => {
    return tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [tagsInput]);

  const openCreateModal = () => {
    setModalMode("create");
    setCurrentId("");
    setActiveTab("content");
    setTitle("");
    setSlug("");
    setSlugTouched(false);
    setCategory("Driving Guides");
    setStatus("PUBLISHED");
    setIsFeatured(false);
    setExcerpt("");
    setContent("## Overview\n\nWrite helpful tips for Chennai personal car owners here.\n\n### Key Takeaways\n- Verified RTO licensed drivers\n- 24/7 doorstep arrival across Chennai");
    setCoverImage("/images/about-driver-indian.jpg");
    setCoverImageAlt("");
    setAuthorName("Key2Drive Editorial");
    setAuthorRole("Chennai Dispatch Desk");
    setMetaTitle("");
    setMetaDescription("");
    setFocusKeyword("");
    setTagsInput("Chennai, Acting Driver");
    setIsModalOpen(true);
  };

  const openEditModal = (post: BlogPost) => {
    setModalMode("edit");
    setCurrentId(post.id);
    setActiveTab("content");
    setTitle(post.title);
    setSlug(post.slug);
    setSlugTouched(true);
    setCategory(post.category || "Driving Guides");
    setStatus(post.status);
    setIsFeatured(post.isFeatured);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setCoverImage(post.coverImage || "/images/about-driver-indian.jpg");
    setCoverImageAlt(post.coverImageAlt || post.title);
    setAuthorName(post.authorName || "Key2Drive Editorial");
    setAuthorRole(post.authorRole || "Chennai Dispatch Desk");
    setMetaTitle(post.metaTitle || "");
    setMetaDescription(post.metaDescription || "");
    setFocusKeyword(post.focusKeyword || "");
    setTagsInput((post.tags || []).join(", "));
    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched && modalMode === "create") {
      setSlug(toSlug(val));
    }
  };

  const insertFormatting = (prefix: string, suffix = "") => {
    const el = contentRef.current;
    if (!el) {
      setContent((prev) => `${prev}\n${prefix}${suffix}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || (suffix ? "text" : "Heading");
    const updated = content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(updated);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 10);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingImage(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        setCoverImage(data.url);
        toast.success("Cover image uploaded!");
      } else {
        toast.error(data.error || "Upload failed");
      }
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (targetStatus: "PUBLISHED" | "DRAFT") => {
    if (!title.trim() || !content.trim()) {
      toast.error("Article title and body content are required.");
      setActiveTab("content");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        title: title.trim(),
        slug: slug.trim() || toSlug(title),
        excerpt: excerpt.trim() || content.replace(/[#*_`>-]/g, "").slice(0, 155).trim(),
        content: content.trim(),
        coverImage: coverImage.trim() || "/images/about-driver-indian.jpg",
        coverImageAlt: coverImageAlt.trim() || title.trim(),
        category,
        tags: parsedTags,
        authorName: authorName.trim() || "Key2Drive Editorial",
        authorRole: authorRole.trim() || "Chennai Dispatch Desk",
        status: targetStatus,
        isFeatured,
        metaTitle: metaTitle.trim() || `${title.trim()} | Key2Drive`,
        metaDescription: metaDescription.trim() || excerpt.trim(),
        focusKeyword: focusKeyword.trim(),
      };

      const endpoint = modalMode === "create" ? "/api/admin/blogs" : `/api/admin/blogs/${currentId}`;
      const method = modalMode === "create" ? "POST" : "PUT";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          targetStatus === "PUBLISHED" ? "Blog post published to live site!" : "Saved as draft."
        );
        setIsModalOpen(false);
        fetchPosts(true);
        router.refresh();
      } else {
        toast.error(data.error || "Failed to save article");
      }
    } catch {
      toast.error("Network error saving article");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickToggleStatus = async (post: BlogPost) => {
    const nextStatus = post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/admin/blogs/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Moved "${post.title.slice(0, 32)}..." to ${nextStatus}`);
        fetchPosts(true);
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleToggleFeatured = async (post: BlogPost) => {
    try {
      const res = await fetch(`/api/admin/blogs/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !post.isFeatured }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(!post.isFeatured ? "Marked as Featured Spotlight" : "Removed from Featured");
        fetchPosts(true);
      }
    } catch {
      toast.error("Failed to update featured flag");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    try {
      setDeleting(true);
      const res = await fetch(`/api/admin/blogs/${targetId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) => prev.filter((p) => p.id !== targetId));
        toast.success("Article deleted.");
        setDeleteTarget(null);
        await fetchPosts(true);
        router.refresh();
      } else {
        toast.error(data.error || "Delete failed");
      }
    } catch {
      toast.error("Network error deleting article");
    } finally {
      setDeleting(false);
    }
  };

  const publishedCount = posts.filter((p) => p.status === "PUBLISHED").length;
  const draftCount = posts.filter((p) => p.status === "DRAFT").length;
  const featuredCount = posts.filter((p) => p.isFeatured).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans pb-16 text-slate-800">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleCoverUpload}
        accept="image/*"
        className="hidden"
      />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-orange uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Key2Drive Editorial CMS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy font-manrope">
            Manage Blogs &amp; Travel Guides
          </h1>
          <p className="text-xs sm:text-sm text-secondary-text mt-1">
            Publish Chennai driving guides, airport checklists, safety stories, and SEO articles directly to{" "}
            <Link href="/blog" target="_blank" className="text-brand-orange font-semibold hover:underline">
              /blog
            </Link>
            .
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              fetchPosts(true);
            }}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs font-bold text-brand-navy hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-brand-orange" : ""}`} />
            <span>Refresh</span>
          </button>

          {!isReadOnly && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F28C00] hover:bg-[#e08200] text-white text-xs font-bold shadow-md transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Write New Post</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI SUMMARY CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-secondary-text uppercase tracking-wider">
            Total Articles
          </span>
          <div className="text-2xl sm:text-3xl font-black text-brand-navy mt-1 font-manrope">
            {posts.length}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
            Published Live
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 font-manrope">
            {publishedCount}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
            Drafts
          </span>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 mt-1 font-manrope">
            {draftCount}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-2xs">
          <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
            Featured Spotlight
          </span>
          <div className="text-2xl sm:text-3xl font-black text-indigo-700 mt-1 font-manrope">
            {featuredCount}
          </div>
        </div>
      </div>

      {/* SEARCH & FILTER BAR */}
      <div className="p-4 rounded-2xl bg-white border border-brand-border shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by article title, slug, or tag..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-brand-border text-xs text-brand-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
                filterStatus === st
                  ? "bg-brand-navy text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st === "ALL" ? `All (${posts.length})` : st === "PUBLISHED" ? `Published (${publishedCount})` : `Drafts (${draftCount})`}
            </button>
          ))}

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-brand-border text-xs font-semibold text-brand-navy"
          >
            <option value="ALL">All Categories</option>
            {BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ARTICLES TABLE */}
      <div className="bg-white rounded-3xl border border-brand-border shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-secondary-text">Loading blog articles...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-brand-navy">No Blog Articles Found</div>
            <p className="text-xs text-secondary-text">
              Adjust your filters or click &ldquo;Write New Post&rdquo; to publish an article.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums border-collapse">
              <thead className="bg-slate-50 border-b border-brand-border text-[11px] uppercase font-bold text-secondary-text">
                <tr>
                  <th className="py-3.5 px-4">Article</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Read Time &amp; Published</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 max-w-md">
                      <div className="flex items-start gap-3">
                        <div className="w-20 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.coverImage}
                            alt={post.coverImageAlt || post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-brand-navy text-xs sm:text-sm line-clamp-1">
                              {post.title}
                            </span>
                            {post.isFeatured && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-secondary-text line-clamp-1">{post.excerpt}</p>
                          <div className="text-[10px] font-mono text-slate-400">/blog/{post.slug}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-semibold">
                        {post.category}
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isReadOnly}
                        onClick={() => handleQuickToggleStatus(post)}
                        title={isReadOnly ? "Read-only Admin" : "Click to toggle Published / Draft"}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                        }`}
                      >
                        {post.status === "PUBLISHED" ? "Published" : "Draft"}
                      </button>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap text-secondary-text">
                      <div className="font-semibold text-brand-navy flex items-center gap-1">
                        <Clock className="w-3 h-3 text-brand-orange" />
                        <span>{post.readTimeMinutes} min read</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleToggleFeatured(post)}
                          title={isReadOnly ? "Super Admin only" : post.isFeatured ? "Unmark Featured" : "Set as Featured Spotlight"}
                          className={`p-2 rounded-lg border transition-colors disabled:opacity-45 disabled:pointer-events-none ${
                            post.isFeatured
                              ? "border-amber-300 bg-amber-50 text-amber-600"
                              : "border-slate-200 text-slate-400 hover:text-amber-600 hover:bg-slate-50"
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${post.isFeatured ? "fill-amber-500" : ""}`} />
                        </button>

                        {post.status === "PUBLISHED" && (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            title="View Live Article"
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-brand-navy hover:bg-slate-50 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}

                        {!isReadOnly && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(post)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-navy text-white font-bold hover:bg-slate-800 transition-colors"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(post)}
                              title="Delete Article"
                              className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* CREATE / EDIT BLOG STUDIO MODAL */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#FAF9F6] border border-slate-300 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800">
            {/* Sticky Modal Header */}
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-brand-orange">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-[#11243D]">
                      {modalMode === "create" ? "Write New Blog Article" : `Edit: ${title.slice(0, 42)}`}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {wordCount} words · ~{estReadMins} min read
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSave("DRAFT")}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors shadow-2xs"
                >
                  Save Draft
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSave("PUBLISHED")}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#F28C00] hover:bg-[#e08200] text-white text-xs font-bold shadow-md transition-transform active:scale-95"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Publishing..." : "Publish Post"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body with 3 Clean Tabs */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50">
              {/* Left Tabs */}
              <div className="w-full md:w-60 bg-white border-r border-slate-200 p-3 shrink-0 flex md:flex-col gap-1 text-xs">
                {[
                  { id: "content", label: "1. Content & Copy", icon: FileText, desc: "Title, excerpt & article body" },
                  { id: "media", label: "2. Cover & Author", icon: ImageIcon, desc: "Cover photo, alt & writer" },
                  { id: "seo", label: "3. SEO & Tags", icon: Globe, desc: "Meta tags, keywords & SERP" },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as "content" | "media" | "seo")}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-all ${
                        active
                          ? "bg-[#11243D] text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? "text-[#F28C00]" : "text-slate-400"}`} />
                      <div className="truncate">
                        <div className="font-bold truncate">{t.label}</div>
                        <div className={`text-[10px] truncate ${active ? "text-slate-300" : "text-slate-400"}`}>
                          {t.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Tab Form Area */}
              <div className="flex-1 p-6 overflow-y-auto bg-[#FAF9F6]">
                {activeTab === "content" && (
                  <div className="space-y-5 max-w-3xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Article Title *</label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => handleTitleChange(e.target.value)}
                          placeholder="e.g. How to Choose a Verified Acting Driver in Chennai"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-bold"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">URL Slug</label>
                        <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden">
                          <span className="px-2.5 py-2 text-[11px] bg-slate-100 text-slate-500 font-mono border-r border-slate-200">
                            /blog/
                          </span>
                          <input
                            type="text"
                            value={slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setSlug(e.target.value);
                            }}
                            placeholder="my-article-slug"
                            className="w-full px-3 py-2 text-xs font-mono focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        >
                          {BLOG_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2 flex flex-wrap items-center gap-4 pt-1">
                        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isFeatured}
                            onChange={(e) => setIsFeatured(e.target.checked)}
                            className="w-4 h-4 accent-[#F28C00] rounded cursor-pointer"
                          />
                          <span>Feature as Spotlight Article on /blog</span>
                        </label>
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-xs font-bold text-slate-700">Short Summary / Excerpt</label>
                        <textarea
                          rows={2}
                          value={excerpt}
                          onChange={(e) => setExcerpt(e.target.value)}
                          placeholder="1-2 sentence hook shown on blog listing cards and social previews..."
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      {/* Article Markdown Body */}
                      <div className="space-y-1.5 md:col-span-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="text-xs font-bold text-slate-700">Article Content *</label>
                          <div className="inline-flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg">
                            <button
                              type="button"
                              onClick={() => insertFormatting("## ")}
                              title="Section Heading (H2)"
                              className="px-2 py-1 hover:bg-slate-100 rounded text-[11px] font-bold text-slate-700 inline-flex items-center gap-1"
                            >
                              <Heading className="w-3 h-3" /> H2
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting("### ")}
                              title="Subheading (H3)"
                              className="px-2 py-1 hover:bg-slate-100 rounded text-[11px] font-bold text-slate-700"
                            >
                              H3
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting("**", "**")}
                              title="Bold"
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-700"
                            >
                              <Bold className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting("*", "*")}
                              title="Italic"
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-700"
                            >
                              <Italic className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting("- ")}
                              title="Bullet Item"
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-700"
                            >
                              <List className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting("> ")}
                              title="Callout Quote"
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-700"
                            >
                              <Quote className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <textarea
                          ref={contentRef}
                          rows={12}
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          placeholder="## Main Section Heading&#10;&#10;Write your guide using ## headings, **bold**, and - bullet points..."
                          className="w-full p-3.5 text-xs rounded-xl border border-slate-300 bg-white leading-relaxed font-sans"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "media" && (
                  <div className="space-y-5 max-w-3xl">
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">Cover Image</label>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingImage}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange hover:underline"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        value={coverImage}
                        onChange={(e) => setCoverImage(e.target.value)}
                        placeholder="/images/about-driver-indian.jpg"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 font-mono"
                      />

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {COVER_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setCoverImage(preset.url)}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      {coverImage && (
                        <div className="w-full h-48 rounded-2xl overflow-hidden border border-slate-200 mt-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverImage}
                            alt={coverImageAlt || title || "Cover preview"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div className="space-y-1 pt-2">
                        <label className="text-xs font-bold text-slate-700">Cover Image Alt Text</label>
                        <input
                          type="text"
                          value={coverImageAlt}
                          onChange={(e) => setCoverImageAlt(e.target.value)}
                          placeholder="Descriptive accessibility alt text..."
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Author Name</label>
                        <input
                          type="text"
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder="Key2Drive Editorial"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Author Role</label>
                        <input
                          type="text"
                          value={authorRole}
                          onChange={(e) => setAuthorRole(e.target.value)}
                          placeholder="Chennai Dispatch Desk"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "seo" && (
                  <div className="space-y-5 max-w-3xl">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">SEO Meta Title</label>
                        <span className="text-[11px] text-slate-400">
                          {(metaTitle || `${title} | Key2Drive`).length} / 65 chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                        placeholder={`${title || "Article Title"} | Key2Drive`}
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white font-semibold"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">SEO Meta Description</label>
                        <span className="text-[11px] text-slate-400">
                          {(metaDescription || excerpt).length} / 160 chars
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={metaDescription}
                        onChange={(e) => setMetaDescription(e.target.value)}
                        placeholder={excerpt || "Compelling summary shown on Google Search..."}
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Focus Keyword</label>
                        <input
                          type="text"
                          value={focusKeyword}
                          onChange={(e) => setFocusKeyword(e.target.value)}
                          placeholder="e.g. acting driver chennai safety"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Tags (comma separated)</label>
                        <input
                          type="text"
                          value={tagsInput}
                          onChange={(e) => setTagsInput(e.target.value)}
                          placeholder="Chennai, Airport Transfer, Safety"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    </div>

                    {parsedTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {parsedTags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-brand-navy"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* SERP Preview */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Google Search Preview
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        https://www.key2drivers.in &gt; blog &gt; {slug || toSlug(title) || "article"}
                      </div>
                      <div className="text-base text-[#1a0dab] font-medium leading-snug">
                        {metaTitle || `${title || "Untitled Article"} | Key2Drive`}
                      </div>
                      <div className="text-xs text-[#4d5156] leading-relaxed">
                        {metaDescription || excerpt || "Article excerpt preview shown on search engines..."}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LIVE ARTICLE PREVIEW MODAL */}
      {/* ========================================================================= */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-hidden"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-[#FAF9F6] border border-slate-300 rounded-3xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-brand-orange uppercase tracking-wider">
                  Live Article Preview
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-bold text-brand-navy truncate max-w-xs">{title || "Untitled"}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold ${
                      previewDevice === "desktop" ? "bg-white text-brand-navy shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold ${
                      previewDevice === "mobile" ? "bg-white text-brand-navy shadow-2xs" : "text-slate-600"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Mobile
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-900/10 p-4 sm:p-6 overflow-y-auto flex items-start justify-center">
              <div
                className={`bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden transition-all ${
                  previewDevice === "desktop" ? "w-full max-w-3xl" : "w-[375px]"
                }`}
              >
                {coverImage && (
                  <div className="w-full h-56 sm:h-72 bg-slate-900 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverImage}
                      alt={coverImageAlt || title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}

                <div className="p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-brand-orange border border-amber-200 font-bold">
                      {category}
                    </span>
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {estReadMins} min read
                    </span>
                    <span className="text-slate-500 flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> {authorName}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy font-manrope leading-tight">
                    {title || "Article Title"}
                  </h1>

                  {excerpt && (
                    <p className="text-sm text-secondary-text leading-relaxed border-l-2 border-brand-orange pl-3">
                      {excerpt}
                    </p>
                  )}

                  <div className="pt-3 border-t border-slate-100">
                    <BlogContentRenderer content={content} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
              <Trash2 className="w-4 h-4" />
              <span>Delete Blog Article?</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-brand-navy">&ldquo;{deleteTarget.title}&rdquo;</strong>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                {deleting ? "Deleting..." : "Delete Article"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
