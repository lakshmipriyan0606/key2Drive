import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getAnalyticsStats, AnalyticsRange } from '@/lib/analytics/db';

const VALID_RANGES: readonly AnalyticsRange[] = ['today', '7d', '30d', 'all'];

export async function GET(request: Request) {
  try {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const rawRange = searchParams.get('range') as AnalyticsRange | null;
    const range: AnalyticsRange = rawRange && VALID_RANGES.includes(rawRange) ? rawRange : '7d';

    const stats = await getAnalyticsStats(range);

    return NextResponse.json(
      {
        success: true,
        stats,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching admin analytics:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve analytics metrics.' },
      { status: 500 }
    );
  }
}

