import prisma, { ensureCloudDbReady } from "@/lib/db";
import { cachedQuery, invalidateCacheScope } from "@/lib/cache";
import { BLOG_CATEGORIES, type BlogPostItem } from "./constants";

export { BLOG_CATEGORIES, type BlogPostItem };

let blogTableInitialized = false;

export function slugifyBlogTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadTime(content: string): number {
  const words = content
    .replace(/[#*_`>-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export const DEFAULT_SEED_POSTS: Array<Omit<BlogPostItem, "createdAt" | "updatedAt">> = [
  {
    id: "blog_seed_1",
    slug: "how-to-choose-safe-acting-driver-chennai",
    title: "How to Choose a Safe, Background-Verified Acting Driver in Chennai",
    excerpt:
      "Handing over the keys to your own car requires complete trust. Learn the 5 essential checks Key2Drive enforces before assigning any driver to your doorstep.",
    content: `## Why Driver Verification Matters for Personal Car Owners

Handing over your personal sedan, SUV, or luxury car to an acting driver should feel effortless and reassuring. Whether you are commuting through Anna Salai traffic or sending elderly parents to a hospital appointment in Adyar, driver safety and professionalism come first.

## 5 Things Every Car Owner Should Verify

### 1. Valid RTO Driving Licence & Aadhaar KYC
Always make sure your acting driver carries a valid permanent Tamil Nadu / Indian RTO driving licence suited for Light Motor Vehicles (LMV), backed by verified Aadhaar and residential address records.

### 2. Automatic, EV & Luxury Gearbox Experience
Modern cars range from manual hatchbacks to DCT/CVT automatics, hybrids, and electric vehicles like Tata Nexon EV or MG ZS EV. Confirm that your driver has hands-on experience with your specific transmission before starting the trip.

### 3. Punctual Local Route Familiarity
A reliable Chennai acting driver knows shortcuts around Guindy, OMR, Velachery, T. Nagar, and Tambaram peak traffic while driving smoothly without harsh braking.

### 4. Zero Surge, Transparent Billing
Avoid surprise add-ons at the end of a trip. With Key2Drive, hourly rates, waiting charges, and outstation bata are communicated upfront by our 24/7 dispatch desk.

### 5. Dedicated Live Support
Having a live dispatch helpline available throughout your journey gives families and corporate travellers total peace of mind—day or night.`,
    coverImage: "/images/about-driver-indian.jpg",
    coverImageAlt: "Verified South Indian acting driver holding car keys in Chennai",
    category: "Safety & Verification",
    tags: ["Chennai", "Driver Safety", "Verified Drivers", "Personal Car"],
    authorName: "Key2Drive Safety Team",
    authorRole: "Verification & Training Desk",
    readTimeMinutes: 4,
    status: "PUBLISHED",
    isFeatured: true,
    metaTitle: "How to Choose a Verified Acting Driver in Chennai | Key2Drive",
    metaDescription:
      "Learn the 5 crucial safety, RTO licence, and automatic car checks before hiring an acting driver for your personal car in Chennai.",
    focusKeyword: "verified acting driver chennai",
    publishedAt: "2026-11-28T09:00:00.000Z",
  },
  {
    id: "blog_seed_2",
    slug: "chennai-airport-drop-pickup-timing-guide",
    title: "Chennai Airport Drop & Midnight Pickup: Stress-Free Travel in Your Own Car",
    excerpt:
      "Catching an early morning domestic flight or landing past midnight at MAA? Here is why booking a doorstep acting driver beats juggling surge-priced cabs.",
    content: `## Skip Airport Parking Hassles & Late-Night Cab Uncertainty

Heading to Chennai International Airport (MAA) from OMR, Anna Nagar, or New Perungalathur with family luggage is easiest in the comfort of your own car. Instead of leaving your vehicle in long-term airport parking or waiting for unpredictable surge-priced rideshares at 2:00 AM, an acting driver arrives at your doorstep 15 minutes early.

## Benefits of Booking an Airport Acting Driver

- **Your Own Clean, Spacious Boot:** Pack suitcases, strollers, and fragile items without squeezing into compact cabs.
- **24/7 Early-Morning & Red-Eye Reliability:** Our dispatch team assigns drivers beforehand for 3:00 AM and 4:00 AM departures.
- **Safe Return Drive:** After landing tired from a long flight, step straight into your parked car and relax while a courteous driver navigates GST Road safely.

## Quick Tips Before Your Airport Trip

- Share your terminal (T1/T4 Domestic or T2 International) and flight schedule with dispatch.
- Allow an extra 25–30 minutes buffer during weekday GST Road and Kathipara peak hours.
- Message us on WhatsApp anytime if your flight arrival shifts.`,
    coverImage: "/images/tariff-airport-indian.jpg",
    coverImageAlt: "Acting driver assisting with Chennai airport car transfer",
    category: "Chennai Travel",
    tags: ["Chennai Airport", "Airport Drop", "GST Road", "24/7 Driver"],
    authorName: "Key2Drive Operations Team",
    authorRole: "Airport Dispatch Desk, Chennai",
    readTimeMinutes: 3,
    status: "PUBLISHED",
    isFeatured: false,
    metaTitle: "Chennai Airport Drop & Pickup Acting Driver Guide | Key2Drive",
    metaDescription:
      "Travel comfortably to Chennai Airport (MAA) in your own car with a 24/7 verified acting driver. Zero parking stress or midnight cab surge.",
    focusKeyword: "chennai airport acting driver",
    publishedAt: "2026-11-24T10:30:00.000Z",
  },
  {
    id: "blog_seed_3",
    slug: "weekend-outstation-trips-from-chennai-highway-tips",
    title: "Top Weekend Outstation Drives from Chennai & Highway Driver Checklist",
    excerpt:
      "Planning a family trip from Chennai to Pondicherry, Tirupati, Mahabalipuram, or Bengaluru? Make the highway journey restful with a seasoned outstation driver.",
    content: `## Enjoy the Highway While an Experienced Driver Takes the Wheel

Tamil Nadu and neighbouring destinations like Pondicherry (ECR), Tirupati, Vellore, Kanchipuram, Trichy, and Bengaluru make wonderful family road trips. Driving 300–700 km yourself often leaves you exhausted before the holiday even begins. Hiring a vetted outstation acting driver lets every family member enjoy the journey together.

## Popular Outstation Routes We Serve Daily

### 1. Chennai to Pondicherry & Mahabalipuram (ECR)
Smooth coastal cruising with steady speed discipline and zero fatigue during weekend return traffic.

### 2. Chennai to Tirupati & Vellore
Early morning darshan departures handled reliably with experienced ghat-road steering control.

### 3. Chennai to Bengaluru, Coimbatore & Madurai
Comfortable long-distance highway pacing, planned rest stops, and courteous overnight coordination.

## Outstation Preparation Checklist

- Keep RC book, valid insurance, PUC certificate, and FASTag topped up.
- Confirm round-trip or drop schedule with Key2Drive dispatch for transparent day-wise bata and hourly tariffs.`,
    coverImage: "/images/tariff-outstation-indian.jpg",
    coverImageAlt: "Family highway outstation road trip from Chennai",
    category: "Outstation Trips",
    tags: ["Outstation Driver", "ECR Pondicherry", "Tirupati", "Highway Safety"],
    authorName: "Key2Drive Editorial",
    authorRole: "Chennai Dispatch Desk",
    readTimeMinutes: 4,
    status: "PUBLISHED",
    isFeatured: false,
    metaTitle: "Weekend Outstation Trips from Chennai with Acting Driver | Key2Drive",
    metaDescription:
      "Plan safe outstation car trips from Chennai to Pondicherry, Tirupati, Bengaluru & Madurai with experienced highway acting drivers.",
    focusKeyword: "outstation acting driver chennai",
    publishedAt: "2026-11-19T08:15:00.000Z",
  },
  {
    id: "blog_seed_4",
    slug: "hourly-vs-full-day-acting-driver-which-package-fits",
    title: "Hourly vs. Full-Day Acting Driver in Chennai: Which Package Saves More?",
    excerpt:
      "Running short errands in T. Nagar or spending 8 hours across client meetings in OMR and Guindy? Compare our hourly and full-day packages to pick the best value.",
    content: `## Choosing the Right Driver Package for Your Schedule

Every car trip in Chennai has a different rhythm. A 3-hour medical visit calls for a different plan than an all-day wedding reception or back-to-back corporate site visits across Ambattur, Guindy, and Sholinganallur.

## When to Pick an Hourly Acting Driver

- **Shopping & Errands:** Quick round trips to T. Nagar, Express Avenue, or Phoenix Marketcity.
- **Medical & Senior Visits:** Calm assistance and unhurried waiting at Apollo, MIOT, or Kauvery Hospital.
- **Evening Dinners & Events:** Enjoy family celebrations safely without worrying about late-night driving.

## When a Full-Day (8 Hr / 80 Km) Package Wins

- **Multiple Business Meetings:** Dedicated driver stays with your car all day across OMR IT corridors and central Chennai.
- **Wedding & Temple Schedules:** Seamless multi-stop family coordination from morning until evening.
- **Corporate Executives:** Predictable flat-rate billing with zero mid-day rebooking hassle.

Still unsure which fits best? Call or WhatsApp Key2Drive dispatch at +91 72001 32709 for an instant recommendation tailored to your route.`,
    coverImage: "/images/chauffeur-indian.jpg",
    coverImageAlt: "Executive acting driver standing beside personal sedan in Chennai",
    category: "Driving Guides",
    tags: ["Hourly Driver", "Full Day Driver", "Tariff Tips", "OMR Chennai"],
    authorName: "Key2Drive Dispatch Team",
    authorRole: "Customer Advisory",
    readTimeMinutes: 3,
    status: "PUBLISHED",
    isFeatured: false,
    metaTitle: "Hourly vs Full-Day Acting Driver in Chennai | Key2Drive",
    metaDescription:
      "Compare hourly and full-day acting driver packages in Chennai so you pick the most cost-effective plan for meetings, hospitals, and shopping.",
    focusKeyword: "hourly vs full day acting driver chennai",
    publishedAt: "2026-11-12T11:00:00.000Z",
  },
  {
    id: "blog_seed_5",
    slug: "acting-driver-rates-charges-chennai-guide",
    title: "Acting Driver Charges in Chennai: Hourly, Full-Day, Night & Outstation Guide",
    excerpt:
      "Wondering how acting driver billing works in Chennai? Understand hourly minimums, 8-hour full-day slabs, night allowances, and outstation bata with zero surge.",
    content: `## How Acting Driver Billing Works in Chennai

When hiring a call driver or acting driver for your personal car in Chennai, transparent billing matters just as much as safe driving. Unlike app-based cabs that multiply fares during rain or peak office hours, a dedicated acting driver service prices based on duty duration, trip type, and time of day.

## 1. Hourly City Driver Packages

- **Minimum Duty Slab:** Hourly acting drivers are typically booked for short city errands, hospital visits, shopping in T. Nagar, or evening dining with a standard minimum 4-hour slab.
- **Extra Hour Calculation:** If your meeting or family function runs longer, additional time is billed transparently at standard extra-hour increments without penalty.
- **Zero Surge Pricing:** Rainy evenings on OMR, Anna Salai traffic, or festival weekends do not trigger dynamic surge multipliers.

## 2. Full-Day Packages (8 Hours / 80 Km & Extended 12 Hours)

- **All-Day Standby:** Ideal for corporate visits across Guindy, Ambattur, and Sholinganallur or wedding schedules with multiple stops inside Chennai city limits.
- **Predictable Billing:** Covers both included hours and city kilometer limits under one clear slab before extra-hour or extra-km charges apply.

## 3. Night Allowance & Early-Morning Airport Trips

- **Late-Night & Red-Eye Support:** Trips operating between 10:00 PM and 6:00 AM—such as 3:00 AM Chennai Airport (MAA) drops or late-night returns—include a nominal night allowance communicated upfront before dispatch.
- **Waiting Grace Period:** Standard city pickups include a 15-minute complimentary grace period, while airport arrivals receive a 30-minute window from touchdown.

## 4. Outstation Daily Bata, Tolls & Permits

- **Outstation Journeys:** Multi-day highway trips to Pondicherry, Tirupati, Bengaluru, Coimbatore, or Madurai include daily driver bata plus overnight food and stay arrangements (or a nominal halt allowance if accommodation is not provided).
- **Direct Owner Expenses:** FASTag highway tolls, parking fees, and interstate entry permits are paid directly by the car owner.

## Get an Instant Quote Before Your Trip

Share your pickup locality, car transmission (manual, automatic, or EV), and trip duration with Key2Drive 24/7 dispatch at **+91 72001 32709** or via WhatsApp to confirm exact charges before your driver starts.`,
    coverImage: "/images/chauffeur-indian.jpg",
    coverImageAlt: "Verified acting driver in Chennai standing beside a personal sedan",
    category: "Driving Guides",
    tags: ["Acting Driver Rates", "Chennai Call Driver", "Zero Surge", "Outstation Bata"],
    authorName: "Key2Drive Dispatch Team",
    authorRole: "Transparent Billing Desk",
    readTimeMinutes: 4,
    status: "PUBLISHED",
    isFeatured: false,
    metaTitle: "Acting Driver Rates & Charges in Chennai | Key2Drive",
    metaDescription:
      "Understand acting driver charges in Chennai: hourly slabs, 8-hour full-day packages, night allowance, and outstation bata with zero surge pricing.",
    focusKeyword: "acting driver rates in chennai",
    publishedAt: "2026-12-03T09:30:00.000Z",
  },
  {
    id: "blog_seed_6",
    slug: "monthly-car-driver-chennai-family-office-guide",
    title: "Hiring a Monthly Basis Car Driver in Chennai for Family, Office & Senior Citizens",
    excerpt:
      "Tired of hiring and managing full-time drivers yourself? Learn how Key2Drive's monthly basis driver retainer in Chennai solves daily commutes and leave backups.",
    content: `## Why Chennai Families and Executives Choose Monthly Retainer Drivers

Managing a private full-time car driver directly often leads to sudden absences, unverified references, and stressful replacement searches. A managed monthly basis driver service in Chennai removes those headaches while keeping your family and executives moving smoothly every day.

## Ideal Uses for a Monthly Basis Driver

- **Daily Office Commutes:** Productive backseat travel along OMR IT Corridor, Guindy, Nungambakkam, and Anna Salai without peak-hour fatigue.
- **Senior Citizen & Hospital Mobility:** Patient, punctual drivers assisting parents safely to regular clinic visits and family gatherings across Adyar, Mylapore, Anna Nagar, and Tambaram.
- **School & Family Errands:** Consistent, familiar drivers trained in polite etiquette and strict family privacy.
- **Corporate & Director Cars:** Formal attire, defensive driving discipline, and clean monthly invoicing for businesses.

## What Makes a Managed Monthly Driver Safer

### 1. Police, Aadhaar & RTO Licence Screening
Every monthly driver undergoes permanent RTO Light Motor Vehicle (LMV) licence verification, residential address validation, and background screening before placement.

### 2. Guaranteed Leave Replacement
If your assigned driver needs leave or falls ill, Key2Drive dispatches a vetted replacement driver from our Chennai pool so your workday or family schedule is never disrupted.

### 3. Manual, Automatic, SUV & Luxury Car Readiness
From daily hatchbacks and 7-seater MPVs to CVT/DCT automatics, EVs, and luxury sedans, drivers are matched specifically to your vehicle type.

## Request a Monthly Driver Trial

Call **+91 72001 32709** or message Key2Drive on WhatsApp with your residential area in Chennai, daily duty hours, and car model to arrange a driver match.`,
    coverImage: "/images/about-driver-indian.jpg",
    coverImageAlt: "Monthly basis personal car driver in Chennai for families and offices",
    category: "Safety & Verification",
    tags: ["Monthly Driver Chennai", "Family Car Driver", "Corporate Driver", "Senior Citizen Travel"],
    authorName: "Key2Drive Safety Team",
    authorRole: "Verification & Retainer Desk",
    readTimeMinutes: 4,
    status: "PUBLISHED",
    isFeatured: false,
    metaTitle: "Monthly Car Driver in Chennai for Family & Office | Key2Drive",
    metaDescription:
      "Hire a background-verified monthly car driver in Chennai for office commutes, senior citizens, and family travel with guaranteed leave backup.",
    focusKeyword: "monthly car driver chennai",
    publishedAt: "2026-12-06T10:00:00.000Z",
  },
];

function parseRow(row: any): BlogPostItem {
  let tags: string[] = [];
  if (row.tags) {
    try {
      const parsed = JSON.parse(String(row.tags));
      if (Array.isArray(parsed)) tags = parsed.map(String);
    } catch {
      tags = String(row.tags)
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt || ""),
    content: String(row.content || ""),
    coverImage: String(row.cover_image || "/images/about-driver-indian.jpg"),
    coverImageAlt: String(row.cover_image_alt || row.title || ""),
    category: String(row.category || "Driving Guides"),
    tags,
    authorName: String(row.author_name || "Key2Drive Editorial"),
    authorRole: String(row.author_role || "Chennai Dispatch Desk"),
    readTimeMinutes: Number(row.read_time_minutes ?? 3),
    status: String(row.status) === "DRAFT" ? "DRAFT" : "PUBLISHED",
    isFeatured: Boolean(Number(row.is_featured ?? 0)),
    metaTitle: String(row.meta_title || `${row.title} | Key2Drive`),
    metaDescription: String(row.meta_description || row.excerpt || ""),
    focusKeyword: String(row.focus_keyword || ""),
    publishedAt: String(row.published_at || row.created_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function ensureBlogTable(): Promise<void> {
  if (blogTableInitialized) return;
  await ensureCloudDbReady();

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        content TEXT NOT NULL,
        cover_image TEXT NOT NULL DEFAULT '/images/about-driver-indian.jpg',
        cover_image_alt TEXT,
        category TEXT NOT NULL DEFAULT 'Driving Guides',
        tags TEXT DEFAULT '[]',
        author_name TEXT NOT NULL DEFAULT 'Key2Drive Editorial',
        author_role TEXT NOT NULL DEFAULT 'Chennai Dispatch Desk',
        read_time_minutes INTEGER NOT NULL DEFAULT 3,
        status TEXT NOT NULL DEFAULT 'PUBLISHED',
        is_featured INTEGER NOT NULL DEFAULT 0,
        meta_title TEXT,
        meta_description TEXT,
        focus_keyword TEXT,
        published_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status, published_at);`
    );

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS blog_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const seededFlagRows = await prisma.$queryRawUnsafe<{ value: string }[]>(
      `SELECT value FROM blog_meta WHERE key = 'seeded_v1' LIMIT 1`
    ).catch(() => []);
    const alreadySeeded = seededFlagRows.length > 0;

    const countRows = await prisma.$queryRawUnsafe<{ cnt: number | bigint }[]>(
      `SELECT COUNT(*) as cnt FROM blog_posts`
    );
    const total = Number(countRows[0]?.cnt ?? 0);

    if (!alreadySeeded && total === 0) {
      const now = new Date().toISOString();
      for (const post of DEFAULT_SEED_POSTS) {
        await prisma.$executeRawUnsafe(
          `INSERT OR IGNORE INTO blog_posts (
            id, slug, title, excerpt, content, cover_image, cover_image_alt,
            category, tags, author_name, author_role, read_time_minutes,
            status, is_featured, meta_title, meta_description, focus_keyword,
            published_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          post.id,
          post.slug,
          post.title,
          post.excerpt,
          post.content,
          post.coverImage,
          post.coverImageAlt,
          post.category,
          JSON.stringify(post.tags),
          post.authorName,
          post.authorRole,
          post.readTimeMinutes,
          post.status,
          post.isFeatured ? 1 : 0,
          post.metaTitle,
          post.metaDescription,
          post.focusKeyword,
          post.publishedAt,
          now,
          now
        );
      }
    }

    if (!alreadySeeded) {
      await prisma.$executeRawUnsafe(
        `INSERT OR IGNORE INTO blog_meta (key, value) VALUES ('seeded_v1', '1')`
      );
    }

    blogTableInitialized = true;
  } catch (err) {
    console.error("Failed to initialize blog_posts table:", err);
  }
}

export async function getAllAdminBlogs(): Promise<BlogPostItem[]> {
  await ensureBlogTable();
  const rows = await prisma.$queryRawUnsafe<any[]>(
    `SELECT * FROM blog_posts ORDER BY is_featured DESC, published_at DESC, created_at DESC`
  );
  return rows.map(parseRow);
}

const BLOGS_CACHE_SCOPE = "blogs";
const BLOGS_PUBLISHED_KEY = "k2d:blogs:published";
const blogSlugKey = (slug: string) => `k2d:blogs:slug:${slug}`;

async function invalidateBlogsCache(): Promise<void> {
  await invalidateCacheScope({
    scope: BLOGS_CACHE_SCOPE,
    keys: [BLOGS_PUBLISHED_KEY],
    prefixes: ["k2d:blogs:slug:"],
  });
}

export async function getPublishedBlogs(): Promise<BlogPostItem[]> {
  return cachedQuery({
    cacheKey: BLOGS_PUBLISHED_KEY,
    scope: BLOGS_CACHE_SCOPE,
    loader: async () => {
      await ensureBlogTable();
      const rows = await prisma.$queryRawUnsafe<any[]>(
        `SELECT * FROM blog_posts WHERE status = 'PUBLISHED' ORDER BY is_featured DESC, published_at DESC, created_at DESC`
      );
      return rows.map(parseRow);
    },
  });
}

export async function getBlogById(id: string): Promise<BlogPostItem | null> {
  await ensureBlogTable();
  const rows = await prisma.$queryRawUnsafe<any[]>(
    `SELECT * FROM blog_posts WHERE id = ? LIMIT 1`,
    id
  );
  return rows[0] ? parseRow(rows[0]) : null;
}

export async function getPublishedBlogBySlug(slug: string): Promise<BlogPostItem | null> {
  const cached = await cachedQuery<BlogPostItem | { __notFound: true }>({
    cacheKey: blogSlugKey(slug),
    scope: BLOGS_CACHE_SCOPE,
    loader: async () => {
      await ensureBlogTable();
      const rows = await prisma.$queryRawUnsafe<any[]>(
        `SELECT * FROM blog_posts WHERE slug = ? AND status = 'PUBLISHED' LIMIT 1`,
        slug
      );
      return rows[0] ? parseRow(rows[0]) : { __notFound: true };
    },
  });
  return "__notFound" in cached ? null : cached;
}

async function ensureUniqueBlogSlug(baseSlug: string, excludeId?: string): Promise<string> {
  let candidate = slugifyBlogTitle(baseSlug) || `post-${Date.now()}`;
  let suffix = 1;
  while (true) {
    const existing = await prisma.$queryRawUnsafe<{ id: string }[]>(
      `SELECT id FROM blog_posts WHERE slug = ? LIMIT 1`,
      candidate
    );
    if (existing.length === 0 || (excludeId && existing[0].id === excludeId)) {
      return candidate;
    }
    suffix += 1;
    candidate = `${slugifyBlogTitle(baseSlug)}-${suffix}`;
  }
}

export async function createBlogPost(input: {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  coverImageAlt?: string;
  category?: string;
  tags?: string[];
  authorName?: string;
  authorRole?: string;
  status?: "PUBLISHED" | "DRAFT";
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  publishedAt?: string;
}): Promise<BlogPostItem> {
  await ensureBlogTable();

  const id = `blog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();
  const slug = await ensureUniqueBlogSlug(input.slug || input.title);
  const readTimeMinutes = estimateReadTime(input.content || input.excerpt);
  const status = input.status === "DRAFT" ? "DRAFT" : "PUBLISHED";

  if (input.isFeatured) {
    await prisma.$executeRawUnsafe(`UPDATE blog_posts SET is_featured = 0`);
  }

  await prisma.$executeRawUnsafe(
    `INSERT INTO blog_posts (
      id, slug, title, excerpt, content, cover_image, cover_image_alt,
      category, tags, author_name, author_role, read_time_minutes,
      status, is_featured, meta_title, meta_description, focus_keyword,
      published_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    slug,
    input.title.trim(),
    input.excerpt.trim(),
    input.content.trim(),
    input.coverImage?.trim() || "/images/about-driver-indian.jpg",
    input.coverImageAlt?.trim() || input.title.trim(),
    input.category?.trim() || "Driving Guides",
    JSON.stringify(Array.isArray(input.tags) ? input.tags.filter(Boolean) : []),
    input.authorName?.trim() || "Key2Drive Editorial",
    input.authorRole?.trim() || "Chennai Dispatch Desk",
    readTimeMinutes,
    status,
    input.isFeatured ? 1 : 0,
    input.metaTitle?.trim() || `${input.title.trim()} | Key2Drive`,
    input.metaDescription?.trim() || input.excerpt.trim(),
    input.focusKeyword?.trim() || "",
    input.publishedAt || now,
    now,
    now
  );

  const created = await getBlogById(id);
  if (!created) throw new Error("Failed to load created blog post");
  await invalidateBlogsCache();
  return created;
}

export async function updateBlogPost(
  id: string,
  input: Partial<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string;
    coverImageAlt: string;
    category: string;
    tags: string[];
    authorName: string;
    authorRole: string;
    status: "PUBLISHED" | "DRAFT";
    isFeatured: boolean;
    metaTitle: string;
    metaDescription: string;
    focusKeyword: string;
    publishedAt: string;
  }>
): Promise<BlogPostItem | null> {
  await ensureBlogTable();
  const existing = await getBlogById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextTitle = input.title !== undefined ? input.title.trim() : existing.title;
  const nextSlug =
    input.slug !== undefined && input.slug.trim() !== existing.slug
      ? await ensureUniqueBlogSlug(input.slug, id)
      : existing.slug;
  const nextExcerpt = input.excerpt !== undefined ? input.excerpt.trim() : existing.excerpt;
  const nextContent = input.content !== undefined ? input.content.trim() : existing.content;
  const readTimeMinutes = estimateReadTime(nextContent || nextExcerpt);
  const nextFeatured = input.isFeatured !== undefined ? Boolean(input.isFeatured) : existing.isFeatured;

  if (input.isFeatured === true) {
    await prisma.$executeRawUnsafe(`UPDATE blog_posts SET is_featured = 0 WHERE id != ?`, id);
  }

  await prisma.$executeRawUnsafe(
    `UPDATE blog_posts SET
      slug = ?,
      title = ?,
      excerpt = ?,
      content = ?,
      cover_image = ?,
      cover_image_alt = ?,
      category = ?,
      tags = ?,
      author_name = ?,
      author_role = ?,
      read_time_minutes = ?,
      status = ?,
      is_featured = ?,
      meta_title = ?,
      meta_description = ?,
      focus_keyword = ?,
      published_at = ?,
      updated_at = ?
    WHERE id = ?`,
    nextSlug,
    nextTitle,
    nextExcerpt,
    nextContent,
    input.coverImage !== undefined ? input.coverImage.trim() || "/images/about-driver-indian.jpg" : existing.coverImage,
    input.coverImageAlt !== undefined ? input.coverImageAlt.trim() : existing.coverImageAlt,
    input.category !== undefined ? input.category.trim() : existing.category,
    input.tags !== undefined ? JSON.stringify(input.tags.filter(Boolean)) : JSON.stringify(existing.tags),
    input.authorName !== undefined ? input.authorName.trim() : existing.authorName,
    input.authorRole !== undefined ? input.authorRole.trim() : existing.authorRole,
    readTimeMinutes,
    input.status !== undefined ? (input.status === "DRAFT" ? "DRAFT" : "PUBLISHED") : existing.status,
    nextFeatured ? 1 : 0,
    input.metaTitle !== undefined ? input.metaTitle.trim() : existing.metaTitle,
    input.metaDescription !== undefined ? input.metaDescription.trim() : existing.metaDescription,
    input.focusKeyword !== undefined ? input.focusKeyword.trim() : existing.focusKeyword,
    input.publishedAt !== undefined ? input.publishedAt : existing.publishedAt,
    now,
    id
  );

  await invalidateBlogsCache();
  return getBlogById(id);
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  await ensureBlogTable();
  const existing = await getBlogById(id);
  if (!existing) return false;
  await prisma.$executeRawUnsafe(`DELETE FROM blog_posts WHERE id = ?`, id);
  await invalidateBlogsCache();
  return true;
}
