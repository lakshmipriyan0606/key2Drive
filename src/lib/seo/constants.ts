export const SITE_BASE_URL = "https://www.key2drivers.in";
export const SITE_BRAND_NAME = "Key2Drive";

/**
 * Legacy duplicate service slugs superseded by canonical Chennai service URLs.
 * Kept in DB for historical booking/tariff FK compatibility, excluded from sitemap and redirected permanently.
 */
export const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  "hourly-driver": "hourly-driver-chennai",
  hourly: "hourly-driver-chennai",
  "full-day-driver": "full-day-driver-chennai",
  "full-day": "full-day-driver-chennai",
  "airport-transfer": "airport-driver-chennai",
  airport: "airport-driver-chennai",
  "airport-driver": "airport-driver-chennai",
  "outstation-driver": "outstation-driver-chennai",
  outstation: "outstation-driver-chennai",
  monthly: "monthly-driver-chennai",
  "monthly-driver": "monthly-driver-chennai",
  corporate: "corporate-chauffeur",
  personal: "personal-chauffeur",
};
