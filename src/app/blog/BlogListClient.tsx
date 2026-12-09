"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { isUnoptimizedImageSrc } from "@/lib/utils";
import {
  Search,
  Clock,
  ArrowRight,
  BookOpen,
  Phone,
  Sparkles,
  User,
  Calendar,
} from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import { BLOG_CATEGORIES, type BlogPostItem } from "@/lib/blogs/constants";
import {
  BlogOverviewContent,
  buildWhatsAppHref,
  DEFAULT_BLOG_OVERVIEW_CONTENT,
  DEFAULT_GLOBAL_CONTENT,
  GlobalBrandContent,
} from "@/lib/cms/pageContentDefaults";
import { useLiveCmsContent } from "@/lib/cms/useLiveCmsContent";

function formatArticleDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function BlogListClient({
  posts: initialPosts,
  headerContent: initialHeaderContent = DEFAULT_BLOG_OVERVIEW_CONTENT,
  globalContent: initialGlobalContent = DEFAULT_GLOBAL_CONTENT,
}: {
  posts: BlogPostItem[];
  headerContent?: BlogOverviewContent;
  globalContent?: GlobalBrandContent;
}) {
  const { content: headerContent, globalContent } = useLiveCmsContent(
    "blogOverview",
    initialHeaderContent,
    initialGlobalContent
  );
  const whatsappUrl = buildWhatsAppHref(
    globalContent.whatsappNumber,
    globalContent.whatsappGreeting
  );
  const [posts, setPosts] = useState<BlogPostItem[]>(initialPosts);
  const [search, setSearch] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  useEffect(() => {
    let active = true;
    fetch(`/api/blogs?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      })
      .catch(() => {
        // Keep SSR posts on transient fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory !== "ALL" && post.category !== selectedCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const hit =
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          post.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [posts, selectedCategory, search]);

  const featuredPost =
    selectedCategory === "ALL" && !search.trim()
      ? filteredPosts.find((p) => p.isFeatured) || filteredPosts[0] || null
      : null;

  const gridPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : filteredPosts;

  return (
    <div className="bg-brand-warm-bg min-h-screen font-sans pb-20">
      <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />

      {/* HERO BANNER */}
      <section className="relative bg-brand-navy text-white pt-10 pb-14 sm:pt-14 sm:pb-18 overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_80%_0%,rgba(242,140,0,0.16),transparent)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight font-manrope">
              {headerContent.heroTitle}{" "}
              <span className="text-brand-orange">{headerContent.heroTitleHighlight}</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {headerContent.heroSubtitle}
            </p>
          </div>

          {/* Search & Category Filter Pills */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
            <div className="relative w-full lg:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search driving guides, routes, topics..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder:text-slate-300 focus:bg-white focus:text-brand-navy focus:placeholder:text-slate-400 focus:outline-none transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                  selectedCategory === "ALL"
                    ? "bg-brand-orange text-white shadow-sm"
                    : "bg-white/10 text-slate-200 hover:bg-white/20"
                }`}
              >
                All Guides
              </button>
              {BLOG_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                    selectedCategory === cat
                      ? "bg-brand-orange text-white shadow-sm"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BLOG LISTINGS CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20 space-y-12">
        {/* Featured Spotlight Card */}
        {featuredPost && (
          <Link href={`/blog/${featuredPost.slug}`} className="block group">
            <article className="bg-white rounded-3xl border border-brand-border shadow-md hover:shadow-xl transition-all overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 relative h-64 sm:h-80 lg:h-auto min-h-[280px] bg-slate-900 overflow-hidden">
                <Image
                  src={featuredPost.coverImage}
                  alt={featuredPost.coverImageAlt || featuredPost.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  loading="eager"
                  fetchPriority="high"
                  unoptimized={isUnoptimizedImageSrc(featuredPost.coverImage)}
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-navy/90 backdrop-blur-sm text-white text-[11px] font-bold shadow">
                  <Sparkles className="w-3 h-3 text-brand-orange" />
                  <span>{headerContent.featuredBadge}</span>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="px-3 py-0.5 rounded-full bg-amber-50 text-brand-orange border border-amber-200 font-bold">
                      {featuredPost.category}
                    </span>
                    <span className="text-secondary-text inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {featuredPost.readTimeMinutes} min read
                    </span>
                    <span className="text-secondary-text inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatArticleDate(featuredPost.publishedAt)}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy font-manrope group-hover:text-brand-orange transition-colors leading-tight">
                    {featuredPost.title}
                  </h2>

                  <p className="text-sm sm:text-base text-secondary-text leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-brand-border/60 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-secondary-text">
                    <div className="w-8 h-8 rounded-full bg-brand-navy/5 border border-brand-border flex items-center justify-center text-brand-navy font-bold">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="font-bold text-brand-navy">{featuredPost.authorName}</div>
                      <div className="text-[11px]">{featuredPost.authorRole}</div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-navy group-hover:bg-brand-orange text-white text-xs font-bold transition-colors">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </article>
          </Link>
        )}

        {/* Regular Grid */}
        {gridPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridPosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="block group">
                <article className="bg-white rounded-3xl border border-brand-border shadow-xs hover:shadow-lg hover:border-brand-orange/50 transition-all overflow-hidden flex flex-col h-full">
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                    <Image
                      src={post.coverImage}
                      alt={post.coverImageAlt || post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      unoptimized={isUnoptimizedImageSrc(post.coverImage)}
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-brand-navy text-[11px] font-bold shadow-2xs">
                      {post.category}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3 text-[11px] text-secondary-text">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-brand-orange" />
                          {post.readTimeMinutes} min read
                        </span>
                        <span>•</span>
                        <span>{formatArticleDate(post.publishedAt)}</span>
                      </div>

                      {featuredPost ? (
                        <h3 className="text-lg font-extrabold text-brand-navy font-manrope group-hover:text-brand-orange transition-colors leading-snug line-clamp-2">
                          {post.title}
                        </h3>
                      ) : (
                        <h2 className="text-lg font-extrabold text-brand-navy font-manrope group-hover:text-brand-orange transition-colors leading-snug line-clamp-2">
                          {post.title}
                        </h2>
                      )}

                      <p className="text-xs sm:text-sm text-secondary-text leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-brand-border/60 flex items-center justify-between text-xs">
                      <span className="text-secondary-text font-medium truncate">
                        {post.authorName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-brand-navy group-hover:text-brand-orange shrink-0">
                        <span>Read More</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : !featuredPost ? (
          <div className="bg-white rounded-3xl border border-brand-border p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h2 className="text-lg font-bold text-brand-navy">No matching articles found</h2>
            <p className="text-xs sm:text-sm text-secondary-text">
              Try a different keyword or select &ldquo;All Guides&rdquo; to view all published travel articles.
            </p>
          </div>
        ) : null}

        {/* Bottom Dispatch Conversion Strip */}
        <section className="rounded-3xl bg-brand-navy text-white p-7 sm:p-10 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-manrope">
              Need an Acting Driver in Chennai Today?
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Call our 24/7 dispatch desk or message on WhatsApp for doorstep pickup in 30–45 minutes—for city errands, airport drops, or outstation family trips.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:${globalContent.phoneTel}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-transform active:scale-95"
            >
              <Phone className="w-4 h-4" />
              <span>Call {globalContent.phoneDisplay}</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs sm:text-sm shadow-md transition-transform active:scale-95"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current" />
              <span>WhatsApp Dispatch</span>
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
