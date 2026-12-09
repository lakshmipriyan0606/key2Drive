import prisma, { ensureCloudDbReady } from '@/lib/db';

let tablesInitialized = false;

/**
 * Initializes SQLite analytics tables if they do not exist.
 * Uses atomic IF NOT EXISTS queries to avoid any schema migration friction.
 */
export async function ensureAnalyticsTables(): Promise<void> {
  if (tablesInitialized) return;

  try {
    await ensureCloudDbReady();
    // 1. Visitors table (Tracks unique visitors & live presence)
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS analytics_visitors (
        visitor_id TEXT PRIMARY KEY,
        session_id TEXT,
        fingerprint TEXT,
        device TEXT DEFAULT 'Desktop',
        browser TEXT DEFAULT 'Unknown',
        os TEXT DEFAULT 'Unknown',
        ip_masked TEXT DEFAULT 'Hidden',
        referrer TEXT DEFAULT 'Direct',
        first_seen_at TEXT NOT NULL,
        last_seen_at TEXT NOT NULL,
        page_views_count INTEGER DEFAULT 1,
        actions_count INTEGER DEFAULT 0
      );
    `);

    // Add fingerprint column safely if table existed from earlier deployment
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE analytics_visitors ADD COLUMN fingerprint TEXT;`);
    } catch {
      // Column already exists
    }

    // 2. Events table (Tracks pageviews and user click actions)
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS analytics_events (
        id TEXT PRIMARY KEY,
        visitor_id TEXT NOT NULL,
        session_id TEXT,
        event_type TEXT NOT NULL,
        page TEXT NOT NULL,
        label TEXT,
        metadata TEXT,
        created_at TEXT NOT NULL
      );
    `);

    // Indexes for fast aggregation
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS idx_analytics_visitors_last_seen ON analytics_visitors(last_seen_at);
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS idx_analytics_visitors_fp ON analytics_visitors(fingerprint, ip_masked);
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON analytics_events(created_at);
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON analytics_events(event_type);
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS idx_analytics_events_page ON analytics_events(page);
    `);

    tablesInitialized = true;
  } catch (error) {
    console.error('Failed to initialize analytics tables:', error);
  }
}

export type AnalyticsRange = 'today' | '7d' | '30d' | 'all';

export interface ChartDataPoint {
  label: string;
  hour?: number;
  date?: string;
  uniqueVisitors: number;
  pageViews: number;
  actionClicks: number;
  leadsCount?: number;
}

export interface DayVisitRecord {
  date: string; // 'YYYY-MM-DD'
  dateFormatted: string; // 'Today', 'Yesterday', '6 Nov'
  firstSeenAt: string;
  lastSeenAt: string;
  durationSeconds: number;
  durationFormatted: string; // '4m 12s', '< 1 min', etc.
  visitsCount: number;
  isLive: boolean;
  pageViewsCount: number;
  actionsCount: number;
  totalEventsCount: number;
  pages: Array<{ page: string; views: number }>;
  actions: Array<{ eventType: string; label: string | null; count: number }>;
}

export interface UniqueClientItem {
  visitorId: string;
  displayId: string;
  fingerprint?: string | null;
  device: string;
  browser: string;
  os: string;
  firstSeenAt: string;
  firstSeenDate: string;
  lastSeenAt: string;
  pageViewsCount: number;
  actionsCount: number;
  isLive: boolean;
  lastPage: string;
  lastAction: string;
  intent: 'HIGH' | 'ENGAGED' | 'BROWSING';
  // Rich day-wise, duration, and same-user telemetry
  durationSeconds: number;
  durationFormatted: string;
  visitsCount: number;
  totalDaysVisited: number;
  isMultiDay: boolean;
  isSameUserRepeat: boolean;
  sameUserType: 'MULTI_DAY' | 'SAME_DAY_REPEAT' | 'SINGLE_VISIT';
  dealStatus: 'WHATSAPP_LEAD' | 'CALL_LEAD' | 'BOOKING_LEAD' | 'ENQUIRY_LEAD' | 'BROWSING';
  pageWiseList: Array<{ page: string; views: number }>;
  actionsList: Array<{ eventType: string; label: string | null; count: number }>;
  dayVisits: DayVisitRecord[];
}

export interface DayVisitorEntry {
  visitorId: string;
  displayId: string;
  device: string;
  browser: string;
  os: string;
  firstSeenAt: string;
  lastSeenAt: string;
  visitsCount: number;
  pageViewsCount: number;
  actionsCount: number;
  durationFormatted: string;
  isReturningOnDate: boolean;
  isLive: boolean;
  pages: Array<{ page: string; views: number }>;
  actions: Array<{ eventType: string; label: string | null; count: number }>;
}

export interface DayWiseSummary {
  date: string;
  dateFormatted: string;
  uniqueVisitors: number;
  newVisitorsCount: number;
  returningVisitorsCount: number;
  totalVisitsCount: number;
  pageViews: number;
  actionClicks: number;
  dealsCount: number;
  bookingsCount: number;
  enquiriesCount: number;
  clientCount: number;
  topPages: Array<{ page: string; views: number }>;
  dateVisitors: DayVisitorEntry[];
}

export interface AnalyticsStats {
  range: AnalyticsRange;
  liveVisitors: number;
  uniqueVisitorsToday: number;
  totalUniqueVisitors: number;
  returningVisitorsCount: number;
  sameUserRepeatCount: number;
  dateWiseUniqueTotal: number;
  avgSessionDurationFormatted: string;
  totalPageViews: number;
  totalActionClicks: number;
  totalLeads: number;
  actionsToday: number;
  actionBreakdown: {
    whatsappClicks: number;
    callClicks: number;
    bookingClicks: number;
    enquirySubmits: number;
  };
  deviceBreakdown: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  topPages: Array<{ page: string; views: number }>;
  chartData: ChartDataPoint[];
  uniqueClients: UniqueClientItem[];
  dayWiseSummaries: DayWiseSummary[];
  recentEvents: Array<{
    id: string;
    visitorId: string;
    displayId: string;
    eventType: string;
    page: string;
    label: string | null;
    device: string;
    browser: string;
    createdAt: string;
  }>;
}

export function formatDisplayVisitorId(visitorId: string, firstSeenAt?: string): string {
  if (/^K2D-\d{6}-[A-Z0-9]+$/i.test(visitorId)) {
    return visitorId.toUpperCase();
  }
  const cleanSuffix =
    visitorId.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'VIS001';
  let datePart = '';
  if (firstSeenAt && /^\d{4}-\d{2}-\d{2}/.test(firstSeenAt)) {
    datePart = firstSeenAt.slice(2, 10).replace(/-/g, '');
  } else {
    const now = new Date();
    datePart = `${String(now.getUTCFullYear()).slice(-2)}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}`;
  }
  return `K2D-${datePart}-${cleanSuffix}`;
}

/**
 * Ingest a tracking heartbeat or action event into the database.
 * Resolves the same-user canonical visitor ID via persistent ID + browser fingerprint.
 * Strictly ignores internal admin portal (/admin) navigations.
 */
export async function recordVisitorEvent(payload: {
  visitorId: string;
  sessionId?: string;
  fingerprint?: string;
  eventType: string;
  page: string;
  label?: string;
  metadata?: any;
  device?: string;
  browser?: string;
  os?: string;
  ip?: string;
  referrer?: string;
}): Promise<string> {
  // Do not track internal admin portal navigations as public client visits
  if (payload.page && payload.page.startsWith('/admin')) {
    return payload.visitorId;
  }

  await ensureAnalyticsTables();

  const now = new Date().toISOString();
  const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const metadataString = payload.metadata ? JSON.stringify(payload.metadata) : null;
  const isAction = payload.eventType !== 'pageview' && payload.eventType !== 'heartbeat';

  let canonicalVisitorId = payload.visitorId;

  // Resolve same user if visitorId is new locally but matches an existing fingerprint + IP + browser + OS
  const existingById = await prisma.$queryRawUnsafe<{ visitor_id: string }[]>(
    `SELECT visitor_id FROM analytics_visitors WHERE visitor_id = ? LIMIT 1`,
    payload.visitorId
  ).catch(() => []);

  if (existingById.length === 0 && payload.fingerprint) {
    const existingByFp = await prisma.$queryRawUnsafe<{ visitor_id: string }[]>(
      `SELECT visitor_id
       FROM analytics_visitors
       WHERE fingerprint = ?
         AND COALESCE(ip_masked, '') = ?
         AND COALESCE(browser, '') = ?
         AND COALESCE(os, '') = ?
       ORDER BY first_seen_at ASC
       LIMIT 1`,
      payload.fingerprint,
      payload.ip || 'Local',
      payload.browser || 'Unknown',
      payload.os || 'Unknown'
    ).catch(() => []);

    if (existingByFp.length > 0 && existingByFp[0]?.visitor_id) {
      canonicalVisitorId = existingByFp[0].visitor_id;
    }
  }

  // 1. Upsert Visitor under canonicalVisitorId
  await prisma.$executeRawUnsafe(
    `
    INSERT INTO analytics_visitors (
      visitor_id, session_id, fingerprint, device, browser, os, ip_masked, referrer, first_seen_at, last_seen_at, page_views_count, actions_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(visitor_id) DO UPDATE SET
      last_seen_at = excluded.last_seen_at,
      session_id = COALESCE(excluded.session_id, analytics_visitors.session_id),
      fingerprint = COALESCE(analytics_visitors.fingerprint, excluded.fingerprint),
      device = COALESCE(excluded.device, analytics_visitors.device),
      browser = COALESCE(excluded.browser, analytics_visitors.browser),
      os = COALESCE(excluded.os, analytics_visitors.os),
      page_views_count = analytics_visitors.page_views_count + (CASE WHEN ? = 'pageview' THEN 1 ELSE 0 END),
      actions_count = analytics_visitors.actions_count + (CASE WHEN ? = 1 THEN 1 ELSE 0 END);
  `,
    canonicalVisitorId,
    payload.sessionId || null,
    payload.fingerprint || null,
    payload.device || 'Desktop',
    payload.browser || 'Unknown',
    payload.os || 'Unknown',
    payload.ip || 'Local',
    payload.referrer || 'Direct',
    now,
    now,
    payload.eventType === 'pageview' ? 1 : 0,
    isAction ? 1 : 0,
    payload.eventType,
    isAction ? 1 : 0
  );

  // 2. Insert Event (omit pure periodic heartbeats from full event log to save space)
  if (payload.eventType !== 'heartbeat') {
    await prisma.$executeRawUnsafe(
      `
      INSERT INTO analytics_events (
        id, visitor_id, session_id, event_type, page, label, metadata, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `,
      eventId,
      canonicalVisitorId,
      payload.sessionId || null,
      payload.eventType,
      payload.page || '/',
      payload.label || null,
      metadataString,
      now
    );
  }

  return canonicalVisitorId;
}

function formatDuration(seconds: number, isLive: boolean): string {
  if (isLive && seconds < 30) return "Active now (< 1m)";
  if (isLive) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `Active now (${mins}m ${secs}s)`;
  }
  if (seconds < 30) return "< 1 min";
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  }
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${mins}m`;
}

function formatDateLabel(dateStr: string): string {
  const now = new Date();
  const today = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
  const yesterdayDate = new Date(now.getTime() - 86400000);
  const yesterday = `${yesterdayDate.getUTCFullYear()}-${String(yesterdayDate.getUTCMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getUTCDate()).padStart(2, '0')}`;
  if (dateStr === today) return "Today";
  if (dateStr === yesterday) return "Yesterday";
  try {
    const d = new Date(dateStr + "T00:00:00Z");
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  } catch {
    return dateStr;
  }
}

function getDateRangeBounds(range: AnalyticsRange, now: Date): { cutoffDate: Date | null; cutoffIso: string | null; dayCount: number } {
  const utcTodayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
  if (range === 'today') {
    return { cutoffDate: utcTodayStart, cutoffIso: utcTodayStart.toISOString(), dayCount: 1 };
  }
  if (range === '7d') {
    const d = new Date(utcTodayStart.getTime() - 6 * 86400000);
    return { cutoffDate: d, cutoffIso: d.toISOString(), dayCount: 7 };
  }
  if (range === '30d') {
    const d = new Date(utcTodayStart.getTime() - 29 * 86400000);
    return { cutoffDate: d, cutoffIso: d.toISOString(), dayCount: 30 };
  }
  return { cutoffDate: null, cutoffIso: null, dayCount: 14 };
}

/**
 * Compute real contiguous session duration (splitting whenever gap > 15 mins)
 * so returning hours later never inflates a visit into "227m 7s".
 */
function computeSessionMetrics(timestamps: number[], liveEndMs?: number): { durationSeconds: number; visitsCount: number } {
  if (timestamps.length === 0) return { durationSeconds: 0, visitsCount: 0 };
  const SESSION_GAP_MS = 15 * 60 * 1000;
  const BASELINE_READ_SEC = 20;

  let totalSeconds = 0;
  let visitsCount = 1;
  let sessionStart = timestamps[0];
  let sessionEnd = timestamps[0];

  for (let i = 1; i < timestamps.length; i++) {
    const ts = timestamps[i];
    if (ts - sessionEnd > SESSION_GAP_MS) {
      totalSeconds += Math.max(BASELINE_READ_SEC, Math.round((sessionEnd - sessionStart) / 1000) + BASELINE_READ_SEC);
      visitsCount += 1;
      sessionStart = ts;
      sessionEnd = ts;
    } else {
      sessionEnd = ts;
    }
  }

  // Extend the final session if heartbeats updated last_seen_at within 15m
  if (liveEndMs && liveEndMs > sessionEnd && liveEndMs - sessionEnd <= SESSION_GAP_MS) {
    sessionEnd = liveEndMs;
  }

  totalSeconds += Math.max(BASELINE_READ_SEC, Math.round((sessionEnd - sessionStart) / 1000) + BASELINE_READ_SEC);
  return { durationSeconds: totalSeconds, visitsCount };
}

/**
 * Query real-time analytics for the Admin Dashboard.
 * Filters out internal admin navigations and supports date-range filtering ('today' | '7d' | '30d' | 'all').
 */
export async function getAnalyticsStats(range: AnalyticsRange = '7d'): Promise<AnalyticsStats> {
  await ensureAnalyticsTables();

  const now = new Date();
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000).toISOString();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)).toISOString();
  const { cutoffDate, cutoffIso, dayCount } = getDateRangeBounds(range, now);

  const rangeClause = cutoffIso ? ` AND created_at >= ?` : ``;
  const rangeClauseAliasE = cutoffIso ? ` AND e.created_at >= ?` : ``;
  const rangeArgs = cutoffIso ? [cutoffIso] : [];

  const [
    liveVisitorsResult,
    uniqueTodayResult,
    totalUniqueResult,
    totalViewsResult,
    totalActionsResult,
    actionsTodayResult,
    actionBreakdownResult,
    deviceBreakdownResult,
    topPagesResult,
    recentEventsResult,
    dayVisitsResult,
    dayPagesResult,
    dayActionsResult,
    multiDaysResult,
    eventTimestampsResult,
    bookingsInRange,
    enquiriesInRange,
  ] = await Promise.all([
    // 1. Live visitors in last 5 minutes (including active heartbeat visitors with public visits)
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(DISTINCT v.visitor_id) as count
       FROM analytics_visitors v
       WHERE v.last_seen_at >= ?
         AND EXISTS (SELECT 1 FROM analytics_events e WHERE e.visitor_id = v.visitor_id AND e.page NOT LIKE '/admin%')`,
      fiveMinutesAgo
    ),
    // 2. Unique visitors today
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(DISTINCT visitor_id) as count FROM analytics_events WHERE page NOT LIKE '/admin%' AND created_at >= ?`,
      startOfToday
    ),
    // 3. Total unique visitors in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(DISTINCT visitor_id) as count FROM analytics_events WHERE page NOT LIKE '/admin%'${rangeClause}`,
      ...rangeArgs
    ),
    // 4. Total pageviews in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(*) as count FROM analytics_events WHERE event_type = 'pageview' AND page NOT LIKE '/admin%'${rangeClause}`,
      ...rangeArgs
    ),
    // 5. Total action clicks in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(*) as count FROM analytics_events WHERE event_type NOT IN ('pageview', 'heartbeat') AND page NOT LIKE '/admin%'${rangeClause}`,
      ...rangeArgs
    ),
    // 6. Actions taken today
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(*) as count FROM analytics_events WHERE event_type NOT IN ('pageview', 'heartbeat') AND page NOT LIKE '/admin%' AND created_at >= ?`,
      startOfToday
    ),
    // 7. Action breakdown in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT event_type, COUNT(*) as count FROM analytics_events WHERE event_type NOT IN ('pageview', 'heartbeat') AND page NOT LIKE '/admin%'${rangeClause} GROUP BY event_type`,
      ...rangeArgs
    ),
    // 8. Device breakdown in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT COALESCE(v.device, 'Desktop') as device, COUNT(DISTINCT e.visitor_id) as count 
       FROM analytics_events e
       LEFT JOIN analytics_visitors v ON e.visitor_id = v.visitor_id
       WHERE e.page NOT LIKE '/admin%'${rangeClauseAliasE}
       GROUP BY device`,
      ...rangeArgs
    ),
    // 9. Top pages in selected range (Top 8)
    prisma.$queryRawUnsafe<any[]>(
      `SELECT page, COUNT(*) as count FROM analytics_events WHERE event_type = 'pageview' AND page NOT LIKE '/admin%'${rangeClause} GROUP BY page ORDER BY count DESC LIMIT 8`,
      ...rangeArgs
    ),
    // 10. Recent real events in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT 
        e.id, 
        e.visitor_id as visitorId, 
        e.event_type as eventType, 
        e.page, 
        e.label, 
        e.created_at as createdAt,
        COALESCE(v.device, 'Desktop') as device,
        COALESCE(v.browser, 'Browser') as browser,
        v.first_seen_at as visitorFirstSeenAt
       FROM analytics_events e
       LEFT JOIN analytics_visitors v ON e.visitor_id = v.visitor_id
       WHERE e.page NOT LIKE '/admin%'${rangeClauseAliasE}
       ORDER BY e.created_at DESC
       LIMIT 30`,
      ...rangeArgs
    ),
    // 11. Day-wise client visits list in selected range
    prisma.$queryRawUnsafe<any[]>(
      `SELECT 
        e.visitor_id as visitorId,
        date(e.created_at) as visitDate,
        COALESCE(v.device, 'Desktop') as device,
        COALESCE(v.browser, 'Browser') as browser,
        COALESCE(v.os, 'Unknown') as os,
        v.fingerprint as fingerprint,
        v.first_seen_at as visitorFirstSeenAt,
        v.last_seen_at as visitorLastSeenAt,
        MIN(e.created_at) as firstSeenAt,
        MAX(e.created_at) as lastSeenAt,
        COUNT(CASE WHEN e.event_type = 'pageview' THEN 1 END) as pageViewsCount,
        COUNT(CASE WHEN e.event_type NOT IN ('pageview', 'heartbeat') THEN 1 END) as actionsCount,
        COUNT(*) as totalEventsCount
      FROM analytics_events e
      LEFT JOIN analytics_visitors v ON e.visitor_id = v.visitor_id
      WHERE e.page NOT LIKE '/admin%'${rangeClauseAliasE}
      GROUP BY e.visitor_id, date(e.created_at)
      ORDER BY visitDate DESC, lastSeenAt DESC
      LIMIT 200`,
      ...rangeArgs
    ),
    // 12. Page-wise breakdown per visitor per day
    prisma.$queryRawUnsafe<any[]>(
      `SELECT 
        visitor_id as visitorId,
        date(created_at) as visitDate,
        page,
        COUNT(*) as views
      FROM analytics_events
      WHERE page NOT LIKE '/admin%' AND event_type = 'pageview'${rangeClause}
      GROUP BY visitor_id, date(created_at), page
      ORDER BY views DESC`,
      ...rangeArgs
    ),
    // 13. Actions breakdown per visitor per day
    prisma.$queryRawUnsafe<any[]>(
      `SELECT 
        visitor_id as visitorId,
        date(created_at) as visitDate,
        event_type as eventType,
        label,
        COUNT(*) as count
      FROM analytics_events
      WHERE page NOT LIKE '/admin%' AND event_type NOT IN ('pageview', 'heartbeat')${rangeClause}
      GROUP BY visitor_id, date(created_at), event_type, label
      ORDER BY count DESC`,
      ...rangeArgs
    ),
    // 14. Total distinct days visited per visitor (across all time for true returning detection)
    prisma.$queryRawUnsafe<any[]>(
      `SELECT 
        visitor_id as visitorId,
        COUNT(DISTINCT date(created_at)) as totalDaysVisited
      FROM analytics_events
      WHERE page NOT LIKE '/admin%'
      GROUP BY visitor_id`
    ),
    // 15. Ordered timestamps per visitor per day for accurate contiguous session duration
    prisma.$queryRawUnsafe<any[]>(
      `SELECT visitor_id as visitorId, date(created_at) as visitDate, created_at as createdAt
       FROM analytics_events
       WHERE page NOT LIKE '/admin%'${rangeClause}
       ORDER BY visitor_id, created_at ASC`,
      ...rangeArgs
    ),
    // 16. Actual Booking leads in selected range
    prisma.booking.findMany({
      where: cutoffDate ? { createdAt: { gte: cutoffDate } } : undefined,
      select: { id: true, createdAt: true },
    }),
    // 17. Actual Enquiry leads in selected range
    prisma.enquiry.findMany({
      where: cutoffDate ? { createdAt: { gte: cutoffDate } } : undefined,
      select: { id: true, createdAt: true },
    }),
  ]);

  const liveVisitors = Number(liveVisitorsResult[0]?.count ?? 0);
  const uniqueVisitorsToday = Number(uniqueTodayResult[0]?.count ?? 0);
  const totalUniqueVisitors = Number(totalUniqueResult[0]?.count ?? 0);
  const totalPageViews = Number(totalViewsResult[0]?.count ?? 0);
  const totalActionClicks = Number(totalActionsResult[0]?.count ?? 0);
  const actionsToday = Number(actionsTodayResult[0]?.count ?? 0);

  // Parse action breakdown from analytics events + reconcile with real DB bookings/enquiries
  let whatsappClicks = 0;
  let callClicks = 0;
  let bookingEventClicks = 0;
  let enquiryEventSubmits = 0;

  for (const row of actionBreakdownResult) {
    const type = row.event_type;
    const count = Number(row.count ?? 0);
    if (type === 'click_whatsapp') whatsappClicks += count;
    else if (type === 'click_call') callClicks += count;
    else if (type === 'submit_booking' || type === 'click_book') bookingEventClicks += count;
    else if (type === 'submit_enquiry') enquiryEventSubmits += count;
  }

  const dbBookingCount = bookingsInRange.length;
  const dbEnquiryCount = enquiriesInRange.length;
  const bookingClicks = Math.max(bookingEventClicks, dbBookingCount);
  const enquirySubmits = Math.max(enquiryEventSubmits, dbEnquiryCount);
  const totalLeads = whatsappClicks + callClicks + dbBookingCount + dbEnquiryCount;

  // Map daily DB bookings & enquiries by UTC YYYY-MM-DD
  const dailyBookingsMap = new Map<string, number>();
  for (const b of bookingsInRange) {
    const d = b.createdAt.toISOString().slice(0, 10);
    dailyBookingsMap.set(d, (dailyBookingsMap.get(d) || 0) + 1);
  }
  const dailyEnquiriesMap = new Map<string, number>();
  for (const e of enquiriesInRange) {
    const d = e.createdAt.toISOString().slice(0, 10);
    dailyEnquiriesMap.set(d, (dailyEnquiriesMap.get(d) || 0) + 1);
  }

  // Group event timestamps for real session duration calculation
  const timestampsMap = new Map<string, number[]>();
  for (const row of eventTimestampsResult) {
    const key = `${row.visitorId}_${row.visitDate}`;
    const arr = timestampsMap.get(key) || [];
    arr.push(new Date(String(row.createdAt)).getTime());
    timestampsMap.set(key, arr);
  }

  // Parse device breakdown
  let mobile = 0;
  let desktop = 0;
  let tablet = 0;

  for (const row of deviceBreakdownResult) {
    const dev = (row.device || '').toLowerCase();
    const count = Number(row.count ?? 0);
    if (dev.includes('mobile') || dev.includes('phone') || dev.includes('android') || dev.includes('iphone')) {
      mobile += count;
    } else if (dev.includes('tablet') || dev.includes('ipad')) {
      tablet += count;
    } else {
      desktop += count;
    }
  }

  const topPages = topPagesResult.map((r: any) => ({
    page: String(r.page || '/'),
    views: Number(r.count ?? 0),
  }));

  const recentEvents = recentEventsResult.map((e: any) => {
    const visitorId = String(e.visitorId);
    const visitorFirst = e.visitorFirstSeenAt ? String(e.visitorFirstSeenAt) : String(e.createdAt);
    return {
      id: String(e.id),
      visitorId,
      displayId: formatDisplayVisitorId(visitorId, visitorFirst),
      eventType: String(e.eventType),
      page: String(e.page),
      label: e.label ? String(e.label) : null,
      device: String(e.device),
      browser: String(e.browser),
      createdAt: String(e.createdAt),
    };
  });

  // Build Lookup Maps for Day-Wise telemetry
  const multiDayMap = new Map<string, number>();
  for (const row of multiDaysResult) {
    multiDayMap.set(String(row.visitorId), Number(row.totalDaysVisited ?? 1));
  }

  const pagesMap = new Map<string, Array<{ page: string; views: number }>>();
  for (const row of dayPagesResult) {
    const key = `${row.visitorId}_${row.visitDate}`;
    const arr = pagesMap.get(key) || [];
    arr.push({ page: String(row.page), views: Number(row.views ?? 0) });
    pagesMap.set(key, arr);
  }

  const actionsMap = new Map<string, Array<{ eventType: string; label: string | null; count: number }>>();
  for (const row of dayActionsResult) {
    const key = `${row.visitorId}_${row.visitDate}`;
    const arr = actionsMap.get(key) || [];
    arr.push({
      eventType: String(row.eventType),
      label: row.label ? String(row.label) : null,
      count: Number(row.count ?? 0),
    });
    actionsMap.set(key, arr);
  }

  // Group Day Visits by visitorId
  const visitorDayRecordsMap = new Map<string, DayVisitRecord[]>();
  const visitorMetaMap = new Map<
    string,
    { device: string; browser: string; os: string; fingerprint: string | null; firstSeenAt: string }
  >();

  const daySummaryMap = new Map<string, {
    date: string;
    dateFormatted: string;
    uniqueVisitors: Set<string>;
    newVisitorsCount: number;
    returningVisitorsCount: number;
    totalVisitsCount: number;
    pageViews: number;
    actionClicks: number;
    dealsCount: number;
    topPagesMap: Map<string, number>;
    dateVisitors: DayVisitorEntry[];
  }>();

  const fiveMinCutoffMs = now.getTime() - 5 * 60 * 1000;

  for (const row of dayVisitsResult) {
    const visitorId = String(row.visitorId);
    const visitDate = String(row.visitDate);
    const firstSeenAt = String(row.firstSeenAt);
    const visitorTrueFirstSeenAt = row.visitorFirstSeenAt ? String(row.visitorFirstSeenAt) : firstSeenAt;
    const visitorTrueFirstDate = visitorTrueFirstSeenAt.slice(0, 10);
    const lastSeenAt = String(row.visitorLastSeenAt || row.lastSeenAt);

    const key = `${visitorId}_${visitDate}`;
    const tsList = timestampsMap.get(key) || [new Date(firstSeenAt).getTime(), new Date(String(row.lastSeenAt)).getTime()];
    const todayStr = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
    const visitorLastMs = row.visitorLastSeenAt ? new Date(String(row.visitorLastSeenAt)).getTime() : undefined;
    const isTodayRecord = visitDate === todayStr;

    const { durationSeconds, visitsCount } = computeSessionMetrics(
      tsList,
      isTodayRecord ? visitorLastMs : undefined
    );
    const isLive = isTodayRecord && (visitorLastMs ? visitorLastMs >= fiveMinCutoffMs : tsList[tsList.length - 1] >= fiveMinCutoffMs);
    const durationFormatted = formatDuration(durationSeconds, isLive);
    const dateFormatted = formatDateLabel(visitDate);

    const pages = pagesMap.get(key) || [];
    const actions = actionsMap.get(key) || [];
    const pageViewsCount = Number(row.pageViewsCount ?? 0);
    const actionsCount = Number(row.actionsCount ?? 0);
    const totalEventsCount = Number(row.totalEventsCount ?? 0);

    const record: DayVisitRecord = {
      date: visitDate,
      dateFormatted,
      firstSeenAt,
      lastSeenAt: String(row.lastSeenAt),
      durationSeconds,
      durationFormatted,
      visitsCount,
      isLive,
      pageViewsCount,
      actionsCount,
      totalEventsCount,
      pages,
      actions,
    };

    const records = visitorDayRecordsMap.get(visitorId) || [];
    records.push(record);
    visitorDayRecordsMap.set(visitorId, records);

    if (!visitorMetaMap.has(visitorId)) {
      visitorMetaMap.set(visitorId, {
        device: String(row.device || 'Desktop'),
        browser: String(row.browser || 'Browser'),
        os: String(row.os || 'Unknown'),
        fingerprint: row.fingerprint ? String(row.fingerprint) : null,
        firstSeenAt: visitorTrueFirstSeenAt,
      });
    }

    const displayId = formatDisplayVisitorId(visitorId, visitorTrueFirstSeenAt);
    const isReturningOnDate = visitorTrueFirstDate < visitDate || visitsCount > 1;

    // Accumulate day-wise summary
    let daySum = daySummaryMap.get(visitDate);
    if (!daySum) {
      daySum = {
        date: visitDate,
        dateFormatted,
        uniqueVisitors: new Set<string>(),
        newVisitorsCount: 0,
        returningVisitorsCount: 0,
        totalVisitsCount: 0,
        pageViews: 0,
        actionClicks: 0,
        dealsCount: 0,
        topPagesMap: new Map<string, number>(),
        dateVisitors: [],
      };
      daySummaryMap.set(visitDate, daySum);
    }
    if (!daySum.uniqueVisitors.has(visitorId)) {
      daySum.uniqueVisitors.add(visitorId);
      if (isReturningOnDate) daySum.returningVisitorsCount += 1;
      else daySum.newVisitorsCount += 1;
    }
    daySum.totalVisitsCount += visitsCount;
    daySum.pageViews += pageViewsCount;
    daySum.actionClicks += actionsCount;
    if (actionsCount > 0) daySum.dealsCount += 1;
    for (const p of pages) {
      daySum.topPagesMap.set(p.page, (daySum.topPagesMap.get(p.page) || 0) + p.views);
    }
    daySum.dateVisitors.push({
      visitorId,
      displayId,
      device: String(row.device || 'Desktop'),
      browser: String(row.browser || 'Browser'),
      os: String(row.os || 'Unknown'),
      firstSeenAt,
      lastSeenAt: String(row.lastSeenAt),
      visitsCount,
      pageViewsCount,
      actionsCount,
      durationFormatted,
      isReturningOnDate,
      isLive,
      pages,
      actions,
    });
  }

  // Also ensure days that only had bookings/enquiries exist in daySummaryMap
  for (const bDate of dailyBookingsMap.keys()) {
    if (!daySummaryMap.has(bDate)) {
      daySummaryMap.set(bDate, {
        date: bDate,
        dateFormatted: formatDateLabel(bDate),
        uniqueVisitors: new Set<string>(),
        newVisitorsCount: 0,
        returningVisitorsCount: 0,
        totalVisitsCount: 0,
        pageViews: 0,
        actionClicks: 0,
        dealsCount: 0,
        topPagesMap: new Map<string, number>(),
        dateVisitors: [],
      });
    }
  }
  for (const eDate of dailyEnquiriesMap.keys()) {
    if (!daySummaryMap.has(eDate)) {
      daySummaryMap.set(eDate, {
        date: eDate,
        dateFormatted: formatDateLabel(eDate),
        uniqueVisitors: new Set<string>(),
        newVisitorsCount: 0,
        returningVisitorsCount: 0,
        totalVisitsCount: 0,
        pageViews: 0,
        actionClicks: 0,
        dealsCount: 0,
        topPagesMap: new Map<string, number>(),
        dateVisitors: [],
      });
    }
  }

  // Construct deduplicated uniqueClients with full day-wise & same-user telemetry
  const uniqueClients: UniqueClientItem[] = [];
  let sumDurationAcrossClients = 0;
  let returningVisitorsCount = 0;
  let sameUserRepeatCount = 0;

  for (const [visitorId, dayVisits] of visitorDayRecordsMap.entries()) {
    dayVisits.sort((a, b) => new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime());

    const meta = visitorMetaMap.get(visitorId) || {
      device: 'Desktop',
      browser: 'Browser',
      os: 'Unknown',
      fingerprint: null,
      firstSeenAt: now.toISOString(),
    };
    const totalDaysVisited = multiDayMap.get(visitorId) || dayVisits.length;
    const isMultiDay = totalDaysVisited > 1;
    if (isMultiDay) returningVisitorsCount += 1;

    let totalPageViews = 0;
    let totalActions = 0;
    let totalDurationSeconds = 0;
    let totalVisitsCount = 0;
    let hasLive = false;
    const lastSeenAt = dayVisits[0]?.lastSeenAt || now.toISOString();
    const firstSeenAt = meta.firstSeenAt || dayVisits[dayVisits.length - 1]?.firstSeenAt || now.toISOString();
    const firstSeenDate = firstSeenAt.slice(0, 10);
    const displayId = formatDisplayVisitorId(visitorId, firstSeenAt);

    const allPagesMap = new Map<string, number>();
    const allActionsMap = new Map<string, { eventType: string; label: string | null; count: number }>();

    for (const d of dayVisits) {
      totalPageViews += d.pageViewsCount;
      totalActions += d.actionsCount;
      totalDurationSeconds += d.durationSeconds;
      totalVisitsCount += d.visitsCount;
      if (d.isLive) hasLive = true;

      for (const p of d.pages) {
        allPagesMap.set(p.page, (allPagesMap.get(p.page) || 0) + p.views);
      }
      for (const a of d.actions) {
        const exist = allActionsMap.get(a.eventType);
        if (exist) {
          exist.count += a.count;
        } else {
          allActionsMap.set(a.eventType, { ...a });
        }
      }
    }

    const isSameUserRepeat = isMultiDay || totalVisitsCount > 1;
    if (isSameUserRepeat) sameUserRepeatCount += 1;
    const sameUserType: 'MULTI_DAY' | 'SAME_DAY_REPEAT' | 'SINGLE_VISIT' = isMultiDay
      ? 'MULTI_DAY'
      : totalVisitsCount > 1
      ? 'SAME_DAY_REPEAT'
      : 'SINGLE_VISIT';

    sumDurationAcrossClients += totalDurationSeconds;

    const pageWiseList = Array.from(allPagesMap.entries())
      .map(([page, views]) => ({ page, views }))
      .sort((a, b) => b.views - a.views);

    const actionsList = Array.from(allActionsMap.values());

    let dealStatus: 'WHATSAPP_LEAD' | 'CALL_LEAD' | 'BOOKING_LEAD' | 'ENQUIRY_LEAD' | 'BROWSING' = 'BROWSING';
    if (allActionsMap.has('click_whatsapp')) {
      dealStatus = 'WHATSAPP_LEAD';
    } else if (allActionsMap.has('click_call')) {
      dealStatus = 'CALL_LEAD';
    } else if (allActionsMap.has('click_book') || allActionsMap.has('submit_booking')) {
      dealStatus = 'BOOKING_LEAD';
    } else if (allActionsMap.has('submit_enquiry')) {
      dealStatus = 'ENQUIRY_LEAD';
    }

    let intent: 'HIGH' | 'ENGAGED' | 'BROWSING' = 'BROWSING';
    if (totalActions > 0) intent = 'HIGH';
    else if (totalPageViews >= 3) intent = 'ENGAGED';

    const lastPage = pageWiseList[0]?.page || '/';
    const lastAction = actionsList[0]?.eventType || 'pageview';

    uniqueClients.push({
      visitorId,
      displayId,
      fingerprint: meta.fingerprint,
      device: meta.device,
      browser: meta.browser,
      os: meta.os,
      firstSeenAt,
      firstSeenDate,
      lastSeenAt,
      pageViewsCount: totalPageViews,
      actionsCount: totalActions,
      isLive: hasLive,
      lastPage,
      lastAction,
      intent,
      durationSeconds: totalDurationSeconds,
      durationFormatted: formatDuration(totalDurationSeconds, hasLive),
      visitsCount: totalVisitsCount,
      totalDaysVisited,
      isMultiDay,
      isSameUserRepeat,
      sameUserType,
      dealStatus,
      pageWiseList,
      actionsList,
      dayVisits,
    });
  }

  uniqueClients.sort((a, b) => new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime());

  const avgSeconds = uniqueClients.length > 0 ? Math.round(sumDurationAcrossClients / uniqueClients.length) : 0;
  const avgSessionDurationFormatted = uniqueClients.length > 0 ? formatDuration(avgSeconds, false) : '0s';

  const dayWiseSummaries: DayWiseSummary[] = Array.from(daySummaryMap.values())
    .map((s) => {
      const bookingsCount = dailyBookingsMap.get(s.date) || 0;
      const enquiriesCount = dailyEnquiriesMap.get(s.date) || 0;
      const sortedDateVisitors = [...s.dateVisitors].sort((a, b) => {
        if (b.actionsCount !== a.actionsCount) return b.actionsCount - a.actionsCount;
        if (b.pageViewsCount !== a.pageViewsCount) return b.pageViewsCount - a.pageViewsCount;
        return new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime();
      });
      return {
        date: s.date,
        dateFormatted: s.dateFormatted,
        uniqueVisitors: s.uniqueVisitors.size,
        newVisitorsCount: s.newVisitorsCount,
        returningVisitorsCount: s.returningVisitorsCount,
        totalVisitsCount: s.totalVisitsCount,
        pageViews: s.pageViews,
        actionClicks: s.actionClicks,
        dealsCount: s.dealsCount + bookingsCount + enquiriesCount,
        bookingsCount,
        enquiriesCount,
        clientCount: s.uniqueVisitors.size,
        topPages: Array.from(s.topPagesMap.entries())
          .map(([page, views]) => ({ page, views }))
          .sort((a, b) => b.views - a.views)
          .slice(0, 5),
        dateVisitors: sortedDateVisitors,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const dateWiseUniqueTotal = dayWiseSummaries.reduce((acc, d) => acc + d.uniqueVisitors, 0);

  // Build chartData matching the selected range
  let chartData: ChartDataPoint[] = [];

  if (range === 'today') {
    const chartIntervals = [
      { hour: 0, label: '12 AM' },
      { hour: 3, label: '3 AM' },
      { hour: 6, label: '6 AM' },
      { hour: 9, label: '9 AM' },
      { hour: 12, label: '12 PM' },
      { hour: 15, label: '3 PM' },
      { hour: 18, label: '6 PM' },
      { hour: 21, label: '9 PM' },
    ];

    const hourlyRows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT 
        CAST(strftime('%H', created_at) AS INTEGER) as hr,
        COUNT(DISTINCT visitor_id) as visitors,
        COUNT(CASE WHEN event_type = 'pageview' THEN 1 END) as views,
        COUNT(CASE WHEN event_type NOT IN ('pageview', 'heartbeat') THEN 1 END) as actions
      FROM analytics_events
      WHERE page NOT LIKE '/admin%' AND created_at >= ?
      GROUP BY hr`,
      startOfToday
    ).catch(() => []);

    const hourlyMap = new Map<number, { visitors: number; views: number; actions: number }>();
    for (const row of hourlyRows) {
      hourlyMap.set(Number(row.hr), {
        visitors: Number(row.visitors ?? 0),
        views: Number(row.views ?? 0),
        actions: Number(row.actions ?? 0),
      });
    }

    chartData = chartIntervals.map((interval) => {
      let vCount = 0;
      let viewCount = 0;
      let actCount = 0;
      for (let h = interval.hour; h < interval.hour + 3; h++) {
        const data = hourlyMap.get(h);
        if (data) {
          vCount += data.visitors;
          viewCount += data.views;
          actCount += data.actions;
        }
      }
      return {
        label: interval.label,
        hour: interval.hour,
        uniqueVisitors: vCount,
        pageViews: viewCount,
        actionClicks: actCount,
        leadsCount: actCount,
      };
    });
  } else {
    // Daily chart series for 7d, 30d, or all (chronological ascending)
    const summaryByDate = new Map(dayWiseSummaries.map((d) => [d.date, d]));
    const utcTodayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));

    let datesList: string[] = [];
    if (range === 'all' && dayWiseSummaries.length > 0) {
      const oldestStr = dayWiseSummaries[dayWiseSummaries.length - 1].date;
      const oldestMs = new Date(`${oldestStr}T00:00:00Z`).getTime();
      const spanDays = Math.min(30, Math.max(7, Math.round((utcTodayStart.getTime() - oldestMs) / 86400000) + 1));
      for (let i = spanDays - 1; i >= 0; i--) {
        const d = new Date(utcTodayStart.getTime() - i * 86400000);
        datesList.push(d.toISOString().slice(0, 10));
      }
    } else {
      for (let i = dayCount - 1; i >= 0; i--) {
        const d = new Date(utcTodayStart.getTime() - i * 86400000);
        datesList.push(d.toISOString().slice(0, 10));
      }
    }

    chartData = datesList.map((dateStr) => {
      const s = summaryByDate.get(dateStr);
      const bCount = dailyBookingsMap.get(dateStr) || 0;
      const eCount = dailyEnquiriesMap.get(dateStr) || 0;
      const actClicks = s?.actionClicks ?? 0;
      return {
        date: dateStr,
        label: formatDateLabel(dateStr),
        uniqueVisitors: s?.uniqueVisitors ?? 0,
        pageViews: s?.pageViews ?? 0,
        actionClicks: actClicks + bCount + eCount,
        leadsCount: actClicks + bCount + eCount,
      };
    });
  }

  return {
    range,
    liveVisitors,
    uniqueVisitorsToday,
    totalUniqueVisitors,
    returningVisitorsCount,
    sameUserRepeatCount,
    dateWiseUniqueTotal,
    avgSessionDurationFormatted,
    totalPageViews,
    totalActionClicks,
    totalLeads,
    actionsToday,
    actionBreakdown: {
      whatsappClicks,
      callClicks,
      bookingClicks,
      enquirySubmits,
    },
    deviceBreakdown: {
      mobile,
      desktop,
      tablet,
    },
    topPages,
    chartData,
    uniqueClients,
    dayWiseSummaries,
    recentEvents,
  };
}
