/**
 * Client-Side Visitor Tracking & Action SDK for Key2Drive
 */

export function isAutomatedBrowser(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if ((navigator as any).webdriver === true) return true;
  const ua = navigator.userAgent || '';
  return /HeadlessChrome|Playwright|Puppeteer|PhantomJS|Selenium|bot|crawler|spider/i.test(ua);
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, days = 365): void {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 86400000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function generateDateUniqueId(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `K2D-${yy}${mm}${dd}-${rand}`;
}

export function persistVisitorId(id: string): void {
  if (typeof window === 'undefined' || !id) return;
  try {
    localStorage.setItem('k2d_visitor_id', id);
    writeCookie('k2d_vid', id);
  } catch {
    // Ignore storage errors
  }
}

export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return '';

  const KEY = 'k2d_visitor_id';
  const COOKIE_KEY = 'k2d_vid';
  try {
    let id = localStorage.getItem(KEY) || readCookie(COOKIE_KEY);
    if (!id) {
      id = generateDateUniqueId();
    }
    localStorage.setItem(KEY, id);
    writeCookie(COOKIE_KEY, id);
    return id;
  } catch {
    return `K2D-TMP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  }
}

/**
 * Generates a deterministic non-PII browser/device signature so the same user
 * opening incognito or clearing cookies can still be matched accurately server-side.
 */
export function getClientFingerprint(): string {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return '';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const scr =
      typeof screen !== 'undefined'
        ? `${screen.width}x${screen.height}x${screen.colorDepth}`
        : '';
    const raw = [
      navigator.userAgent || '',
      navigator.language || '',
      tz,
      scr,
      String(window.devicePixelRatio || 1),
      String(navigator.hardwareConcurrency || ''),
      String(navigator.platform || ''),
    ].join('|');

    let hash = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      hash ^= raw.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `fp_${(hash >>> 0).toString(16).padStart(8, '0')}`;
  } catch {
    return '';
  }
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return '';

  const KEY = 'k2d_session_id';
  try {
    let id = sessionStorage.getItem(KEY);
    if (!id) {
      id = `k2d_ses_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;
      sessionStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return `k2d_temp_ses_${Math.random().toString(36).substring(2, 8)}`;
  }
}

export function getClientMetadata(): {
  device: string;
  browser: string;
  os: string;
  referrer: string;
} {
  if (typeof window === 'undefined') {
    return { device: 'Desktop', browser: 'Unknown', os: 'Unknown', referrer: 'Direct' };
  }

  const ua = navigator.userAgent;

  // Device Detection
  let device = 'Desktop';
  if (/iPad|tablet/i.test(ua)) {
    device = 'Tablet';
  } else if (/Mobi|Android|iPhone|iPod/i.test(ua)) {
    device = 'Mobile';
  }

  // Browser Detection
  let browser = 'Chrome';
  if (/Edg/i.test(ua)) browser = 'Edge';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
  else if (/Chrome/i.test(ua)) browser = 'Chrome';
  else if (/Opera|OPR/i.test(ua)) browser = 'Opera';

  // OS Detection
  let os = 'Windows';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Linux/i.test(ua)) os = 'Linux';

  const referrer = document.referrer ? new URL(document.referrer, window.location.href).hostname : 'Direct';

  return { device, browser, os, referrer };
}

/**
 * Sends a tracking event to the analytics engine via navigator.sendBeacon or fetch.
 */
export function trackAction(
  eventType: 'pageview' | 'heartbeat' | 'click_whatsapp' | 'click_call' | 'view_service' | 'submit_booking' | 'submit_enquiry' | string,
  label?: string,
  metadata?: Record<string, any>
): void {
  if (typeof window === 'undefined') return;
  // Strictly ignore all admin portal pages and automated headless browsers
  if (window.location.pathname.startsWith('/admin')) return;
  if (isAutomatedBrowser()) return;

  const visitorId = getOrCreateVisitorId();
  const sessionId = getOrCreateSessionId();
  const fingerprint = getClientFingerprint();
  const meta = getClientMetadata();
  const page = window.location.pathname;

  const payload = JSON.stringify({
    visitorId,
    sessionId,
    fingerprint: fingerprint || undefined,
    eventType,
    page,
    label: label || null,
    metadata: metadata || null,
    device: meta.device,
    browser: meta.browser,
    os: meta.os,
    referrer: meta.referrer,
  });

  // Forward customer engagement events to Google Analytics (GA4)
  try {
    if (typeof window !== 'undefined' && (window as any).gtag && eventType !== 'heartbeat') {
      (window as any).gtag('event', eventType, {
        event_category: 'engagement',
        event_label: label || undefined,
        page_path: page,
        ...metadata,
      });
    }
  } catch {
    // Non-blocking GA catch
  }

  try {
    const isClickNavEvent = eventType !== 'pageview' && eventType !== 'heartbeat';
    if (isClickNavEvent && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/track', blob);
      return;
    }

    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.canonicalVisitorId && data.canonicalVisitorId !== visitorId) {
          persistVisitorId(data.canonicalVisitorId);
        }
      })
      .catch(() => {
        // Analytics failures are non-blocking
      });
  } catch {
    // Silent catch
  }
}

