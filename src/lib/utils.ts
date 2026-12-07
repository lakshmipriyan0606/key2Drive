import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines conditional class names with automatic Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns true when an external URL should bypass next/image domain whitelist checks.
 * Local `/images/...` assets and `images.unsplash.com` remain fully optimized (WebP/AVIF + srcset).
 */
export function isUnoptimizedImageSrc(src?: string | null): boolean {
  if (!src) return false;
  return src.startsWith("http") && !src.includes("images.unsplash.com");
}
