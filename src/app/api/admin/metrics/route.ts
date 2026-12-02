import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getAdminSession } from '@/lib/auth';

function getMetricsCutoff(range: string | null): Date | null {
  const now = new Date();
  const utcTodayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
  if (range === 'today') return utcTodayStart;
  if (range === '7d') return new Date(utcTodayStart.getTime() - 6 * 86400000);
  if (range === '30d') return new Date(utcTodayStart.getTime() - 29 * 86400000);
  return null;
}

export async function GET(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const rawRange = request ? new URL(request.url).searchParams.get('range') : null;
    const cutoff = getMetricsCutoff(rawRange);
    const createdAtFilter = cutoff ? { createdAt: { gte: cutoff } } : {};

    const [
      totalBookings,
      requestedCount,
      confirmedCount,
      completedCount,
      cancelledCount,
      rejectedCount,
      upcomingCount,
      revenueAggregate,
      totalEnquiries,
      pendingEnquiries,
      resolvedEnquiries,
      recentBookings,
      recentEnquiries,
    ] = await Promise.all([
      prisma.booking.count({ where: createdAtFilter }),
      prisma.booking.count({ where: { ...createdAtFilter, status: 'REQUESTED' } }),
      prisma.booking.count({ where: { ...createdAtFilter, status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { ...createdAtFilter, status: 'COMPLETED' } }),
      prisma.booking.count({ where: { ...createdAtFilter, status: 'CANCELLED' } }),
      prisma.booking.count({ where: { ...createdAtFilter, status: 'REJECTED' } }),
      prisma.booking.count({
        where: {
          ...createdAtFilter,
          status: 'CONFIRMED',
          pickupDateTime: { gte: now },
        },
      }),
      prisma.booking.aggregate({
        where: { ...createdAtFilter, status: 'COMPLETED' },
        _sum: {
          finalAmount: true,
          estimatedAmount: true,
        },
      }),
      prisma.enquiry.count({ where: createdAtFilter }),
      prisma.enquiry.count({ where: { ...createdAtFilter, status: 'PENDING' } }),
      prisma.enquiry.count({ where: { ...createdAtFilter, isResolved: true } }),
      prisma.booking.findMany({
        where: createdAtFilter,
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          reference: true,
          customerName: true,
          customerPhone: true,
          status: true,
          estimatedAmount: true,
          pickupDateTime: true,
          createdAt: true,
          service: { select: { title: true } },
        },
      }),
      prisma.enquiry.findMany({
        where: createdAtFilter,
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          phone: true,
          subject: true,
          status: true,
          isResolved: true,
          createdAt: true,
        },
      }),
    ]);

    const completedRevenue =
      revenueAggregate._sum.finalAmount ?? revenueAggregate._sum.estimatedAmount ?? 0;

    return NextResponse.json(
      {
        success: true,
        metrics: {
          // Flat attributes for page consumption
          totalBookings,
          requestedCount,
          confirmedCount,
          completedCount,
          cancelledCount,
          rejectedCount,
          upcomingCount,
          totalRevenue: completedRevenue,
          totalEnquiries,
          pendingEnquiries,
          resolvedEnquiries,
          recentBookings,
          recentEnquiries,

          // Nested attributes for contract compatibility
          bookings: {
            total: totalBookings,
            requested: requestedCount,
            confirmed: confirmedCount,
            completed: completedCount,
            cancelled: cancelledCount,
            rejected: rejectedCount,
            upcomingTrips: upcomingCount,
          },
          financials: {
            totalRevenue: completedRevenue,
            currency: 'INR',
          },
          enquiries: {
            total: totalEnquiries,
            pending: pendingEnquiries,
            resolved: resolvedEnquiries,
          },
          recentActivity: {
            bookings: recentBookings,
            enquiries: recentEnquiries,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching admin metrics:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error calculating dashboard metrics.' },
      { status: 500 }
    );
  }
}
