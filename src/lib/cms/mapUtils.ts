const ALLOWED_EMBED_HOST_PATTERNS = [
  /(^|\.)google\.com$/i,
  /(^|\.)google\.co\.in$/i,
  /(^|\.)openstreetmap\.org$/i,
  /(^|\.)bing\.com$/i,
];

function isSafeHttpsUrl(raw: string, requireEmbedHost = false): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return false;
    if (!requireEmbedHost) return true;
    return ALLOWED_EMBED_HOST_PATTERNS.some((re) => re.test(parsed.hostname));
  } catch {
    return false;
  }
}

/**
 * Extracts a safe HTTPS map embed URL from either a direct URL or a pasted Google Maps <iframe> snippet.
 */
export function sanitizeMapEmbedInput(raw?: string | null): string {
  if (!raw) return "";
  let candidate = raw.trim();
  if (!candidate) return "";

  const iframeSrcMatch = candidate.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    candidate = iframeSrcMatch[1].trim();
  }

  return isSafeHttpsUrl(candidate, true) ? candidate : "";
}

/**
 * Builds a clean Google Maps iframe embed URL from an admin-supplied embed URL or location query/coordinates.
 */
export function buildGoogleMapsEmbedUrl(opts: {
  mapEmbedUrl?: string | null;
  mapQuery?: string | null;
  fallbackAddress?: string | null;
}): string {
  const customEmbed = sanitizeMapEmbedInput(opts.mapEmbedUrl);
  if (customEmbed) return customEmbed;

  const query = (opts.mapQuery || opts.fallbackAddress || "").trim();
  if (!query) return "";

  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

/**
 * Builds a safe Google Maps external directions URL from a custom URL or location query/coordinates.
 */
export function buildGoogleMapsDirectionsUrl(opts: {
  directionsUrl?: string | null;
  mapQuery?: string | null;
  fallbackAddress?: string | null;
}): string {
  const custom = (opts.directionsUrl || "").trim();
  if (custom && isSafeHttpsUrl(custom, false)) {
    return custom;
  }

  const query = (opts.mapQuery || opts.fallbackAddress || "").trim();
  if (!query) return "";

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
