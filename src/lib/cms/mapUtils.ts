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
 * Extracts coordinates or place name if an admin pastes a full Google Maps Place URL
 * (e.g., https://www.google.com/maps/place/Name/@12.905399,80.0841896,17z/...!3d12.905399!4d80.0841896).
 */
export function extractGoogleMapsQuery(raw?: string | null): string {
  const value = (raw || "").trim();
  if (!value) return "";

  if (!/^https?:\/\//i.test(value)) {
    return value;
  }

  // Prefer exact pin coordinates (!3dLAT!4dLNG)
  const pinMatch = value.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pinMatch) {
    return `${pinMatch[1]},${pinMatch[2]}`;
  }

  // Fallback to viewport center coordinates (/@LAT,LNG)
  const atMatch = value.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    return `${atMatch[1]},${atMatch[2]}`;
  }

  // Fallback to /maps/place/<Place+Name>/
  const placeMatch = value.match(/\/maps\/place\/([^/]+)/i);
  if (placeMatch?.[1]) {
    try {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim();
    } catch {
      return placeMatch[1].replace(/\+/g, " ").trim();
    }
  }

  return value;
}

/**
 * Extracts a safe HTTPS map embed URL from either a direct URL or a pasted Google Maps <iframe> snippet.
 * Note: non-embed Google Maps share/place URLs (/maps/place/...) are converted to embed format automatically.
 */
export function sanitizeMapEmbedInput(raw?: string | null): string {
  if (!raw) return "";
  let candidate = raw.trim();
  if (!candidate) return "";

  const iframeSrcMatch = candidate.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    candidate = iframeSrcMatch[1].trim();
  }

  if (!isSafeHttpsUrl(candidate, true)) return "";

  // Standard /maps/place/ share links cannot be framed directly (X-Frame-Options: SAMEORIGIN)
  if (/\/maps\/place\//i.test(candidate) && !/output=embed/i.test(candidate)) {
    const extracted = extractGoogleMapsQuery(candidate);
    if (!extracted) return "";
    return `https://maps.google.com/maps?q=${encodeURIComponent(extracted)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }

  return candidate;
}

/**
 * Builds a clean Google Maps iframe embed URL from an admin-supplied embed URL or location query/coordinates/place URL.
 */
export function buildGoogleMapsEmbedUrl(opts: {
  mapEmbedUrl?: string | null;
  mapQuery?: string | null;
  fallbackAddress?: string | null;
}): string {
  const customEmbed = sanitizeMapEmbedInput(opts.mapEmbedUrl);
  if (customEmbed) return customEmbed;

  const rawQuery = (opts.mapQuery || opts.fallbackAddress || "").trim();
  const query = extractGoogleMapsQuery(rawQuery);
  if (!query) return "";

  const zoom = /^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(query) ? 17 : 15;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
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

  const rawQuery = (opts.mapQuery || opts.fallbackAddress || "").trim();
  if (rawQuery && isSafeHttpsUrl(rawQuery, false) && /google\.[a-z.]+\/maps/i.test(rawQuery)) {
    return rawQuery;
  }

  const query = extractGoogleMapsQuery(rawQuery);
  if (!query) return "";

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
