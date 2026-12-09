import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isUnoptimizedImageSrc } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import JsonLd from "@/components/seo/JsonLd";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import BlogContentRenderer from "@/components/blog/BlogContentRenderer";
import { getPublishedBlogBySlug, getPublishedBlogs } from "@/lib/blogs/blogRepository";
import { buildWhatsAppHref } from "@/lib/cms/pageContentDefaults";
import { getGlobalContent } from "@/lib/cms/pageContentRepository";
import { buildBlogPostingNode, buildSubPageGraph } from "@/lib/seo/schema";
import { isNonProdPreviewEnv } from "@/lib/seo/seoRepository";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) {
    return {
      title: "Article Not Found | Key2Drive Blog",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: {
      absolute: post.metaTitle || `${post.title} | Key2Drive`,
    },
    description: post.metaDescription || post.excerpt,
    keywords: post.focusKeyword ? [post.focusKeyword, ...post.tags] : post.tags,
    alternates: {
      canonical: `https://www.key2drivers.in/blog/${post.slug}`,
    },
    robots: isNonProdPreviewEnv()
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      url: `https://www.key2drivers.in/blog/${post.slug}`,
      type: "article",
      images: post.coverImage ? [{ url: post.coverImage, alt: post.coverImageAlt || post.title }] : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) notFound();

  const [allPosts, globalContent] = await Promise.all([
    getPublishedBlogs(),
    getGlobalContent(),
  ]);
  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const whatsappUrl = buildWhatsAppHref(
    globalContent.whatsappNumber,
    globalContent.whatsappGreeting
  );

  const formattedDate = new Date(post.publishedAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const blogGraph = buildSubPageGraph({
    path: `/blog/${post.slug}`,
    name: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Blog", url: "/blog" },
      { name: post.title, url: `/blog/${post.slug}` },
    ],
    extraNodes: [
      buildBlogPostingNode({
        slug: post.slug,
        headline: post.title,
        description: post.metaDescription || post.excerpt,
        image: post.coverImage || "/images/about-driver-indian.jpg",
        datePublished: new Date(post.publishedAt).toISOString(),
        dateModified: new Date(post.updatedAt || post.publishedAt).toISOString(),
        authorName: post.authorName || "Key2Drive Editorial Team",
      }),
    ],
  });

  return (
    <div className="bg-brand-warm-bg min-h-screen font-sans pb-20">
      <JsonLd data={blogGraph} />
      <PageBreadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      {/* ARTICLE HERO (Full site width max-w-7xl) */}
      <header className="bg-brand-navy text-white pt-10 pb-14 sm:pt-14 sm:pb-16 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_80%_0%,rgba(242,140,0,0.14),transparent)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="px-3 py-1 rounded-full bg-brand-orange/20 text-brand-orange border border-brand-orange/30 font-bold">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-brand-orange" />
                {post.readTimeMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-brand-orange" />
                {formattedDate}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight font-manrope">
              {post.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              {post.excerpt}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-brand-orange">
                <User className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">{post.authorName}</div>
                <div className="text-slate-300">{post.authorRole}</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ARTICLE BODY + SIDEBAR (Matched max-w-7xl two-side layout) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Main Editorial Column */}
          <div className="lg:col-span-8 space-y-8">
            {post.coverImage && (
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-white bg-slate-900 aspect-[16/9]">
                <Image
                  src={post.coverImage}
                  alt={post.coverImageAlt || post.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  loading="eager"
                  fetchPriority="high"
                  unoptimized={isUnoptimizedImageSrc(post.coverImage)}
                  className="object-cover object-top"
                />
              </div>
            )}

            <article className="bg-white rounded-3xl border border-brand-border p-6 sm:p-10 shadow-sm space-y-6">
              <BlogContentRenderer content={post.content} />

              {post.tags && post.tags.length > 0 && (
                <div className="pt-6 border-t border-brand-border/60 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Topics:
                  </span>
                  {post.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full bg-slate-100 text-brand-navy text-xs font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </div>

          {/* Right Sticky Dispatch & Guides Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Dispatch Booking Card */}
            <div className="rounded-3xl bg-brand-navy text-white p-6 sm:p-7 shadow-xl border border-white/10 space-y-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>24/7 Chennai Dispatch</span>
                </span>
                <h2 className="text-xl font-extrabold font-manrope leading-snug">
                  Need a Verified Acting Driver Today?
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Book an experienced, background-checked driver for your personal car with doorstep arrival in 30–45 minutes.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>RTO Driving Licence &amp; ID Verified</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Manual, Automatic, SUV &amp; EV Experts</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Transparent Hourly &amp; Outstation Rates</span>
                </li>
              </ul>

              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href={`tel:${globalContent.phoneTel}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-transform active:scale-95"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {globalContent.phoneDisplay}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-sm transition-transform active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current" />
                  <span>WhatsApp Instant Booking</span>
                </a>
              </div>
            </div>

            {/* Popular Services Quick Card */}
            <div className="rounded-3xl bg-white border border-brand-border p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-brand-navy font-extrabold text-sm font-manrope">
                <Car className="w-4 h-4 text-brand-orange" />
                <span>Popular Driver Services</span>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { label: "Hourly Acting Driver in Chennai", href: "/services/hourly-driver-chennai" },
                  { label: "Full-Day Driver (8 Hrs / 80 Km)", href: "/services/full-day-driver-chennai" },
                  { label: "Chennai Airport Drop & Pickup", href: "/services/airport-driver-chennai" },
                  { label: "Outstation Highway Trips", href: "/services/outstation-driver-chennai" },
                  { label: "Monthly Basis Driver", href: "/services/monthly-driver-chennai" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/70 text-brand-navy font-semibold transition-colors group"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-orange group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* RELATED ARTICLES */}
        {relatedPosts.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-brand-border/70">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-brand-navy font-manrope">
                More Chennai Driving Guides
              </h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Articles</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rel) => (
                <Link key={rel.id} href={`/blog/${rel.slug}`} className="block group">
                  <div className="bg-white rounded-3xl border border-brand-border overflow-hidden shadow-2xs hover:shadow-md hover:border-brand-orange/50 transition-all h-full flex flex-col justify-between">
                    <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                      <Image
                        src={rel.coverImage}
                        alt={rel.coverImageAlt || rel.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        loading="lazy"
                        unoptimized={isUnoptimizedImageSrc(rel.coverImage)}
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-brand-orange text-[10px] font-bold">
                          {rel.category}
                        </span>
                        <h3 className="text-sm font-bold text-brand-navy group-hover:text-brand-orange transition-colors line-clamp-2">
                          {rel.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-navy pt-2">
                        <span>Read Guide</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
