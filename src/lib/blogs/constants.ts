export interface BlogPostItem {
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

export const BLOG_CATEGORIES = [
  "Driving Guides",
  "Chennai Travel",
  "Safety & Verification",
  "Outstation Trips",
  "Corporate Mobility",
] as const;
