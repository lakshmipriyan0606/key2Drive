import { describe, it, expect, beforeAll } from 'vitest';
import { POST as loginPOST } from '@/app/api/admin/auth/login/route';
import { POST as cleanupMockPOST } from '@/app/api/admin/cleanup-mock/route';
import { DELETE as bookingDELETE } from '@/app/api/admin/bookings/[id]/route';
import { DELETE as enquiryDELETE } from '@/app/api/admin/enquiries/[id]/route';
import {
  ensureAdminRoleSetup,
  READONLY_ADMIN_SEED,
  SUPER_ADMIN_SEED,
} from '@/lib/rbac';
import { SESSION_COOKIE_NAME } from '@/lib/auth';
import prisma from '@/lib/db';

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get('set-cookie') || '';
  const match = setCookie.match(new RegExp(`${SESSION_COOKIE_NAME}=([^;]+)`));
  if (!match) throw new Error('Missing session cookie from login response');
  return `${SESSION_COOKIE_NAME}=${match[1]}`;
}

describe('Admin Mock Cleanup & Single-Record Deletion', () => {
  let superAdminCookie = '';
  let adminOpsCookie = '';
  let serviceId = '';

  beforeAll(async () => {
    await ensureAdminRoleSetup();

    const service = await prisma.service.findFirst({ select: { id: true } });
    if (!service) {
      throw new Error('Expected seeded service in test database');
    }
    serviceId = service.id;

    const superRes = await loginPOST(
      new Request('http://localhost:3000/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '127.0.0.111',
        },
        body: JSON.stringify({
          email: SUPER_ADMIN_SEED.email,
          password: SUPER_ADMIN_SEED.defaultPassword,
        }),
      })
    );
    expect(superRes.status).toBe(200);
    superAdminCookie = extractSessionCookie(superRes);

    const adminRes = await loginPOST(
      new Request('http://localhost:3000/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '127.0.0.112',
        },
        body: JSON.stringify({
          email: READONLY_ADMIN_SEED.email,
          password: READONLY_ADMIN_SEED.defaultPassword,
        }),
      })
    );
    expect(adminRes.status).toBe(200);
    adminOpsCookie = extractSessionCookie(adminRes);
  });

  it('requires SUPER_ADMIN for POST /api/admin/cleanup-mock (401 unauth, 403 for ADMIN)', async () => {
    const unauthRes = await cleanupMockPOST(
      new Request('http://localhost:3000/api/admin/cleanup-mock', {
        method: 'POST',
      })
    );
    expect(unauthRes.status).toBe(401);

    const adminRes = await cleanupMockPOST(
      new Request('http://localhost:3000/api/admin/cleanup-mock', {
        method: 'POST',
        headers: { Cookie: adminOpsCookie },
      })
    );
    expect(adminRes.status).toBe(403);
  });

  it('removes mock/test bookings and enquiries while preserving real clients and visitor analytics', async () => {
    const suffix = Date.now();
    const visitorCountBeforeRows = await prisma.$queryRawUnsafe<Array<{ c: bigint | number }>>(
      'SELECT COUNT(*) as c FROM analytics_visitors'
    );
    const visitorCountBefore = Number(visitorCountBeforeRows[0]?.c ?? 0);

    const mockBooking = await prisma.booking.create({
      data: {
        reference: `K2D-MOCK-${suffix}`,
        status: 'REQUESTED',
        customerName: 'Concurrent Challenger User 99',
        customerPhone: '9876543210',
        customerEmail: 'challenger99@example.com',
        serviceId,
        pickupAddress: 'Challenger Pickup Spot, Chennai',
        pickupDateTime: new Date(Date.now() + 86_400_000),
        estimatedAmount: 500,
      },
    });

    const realBooking = await prisma.booking.create({
      data: {
        reference: `K2D-REAL-${suffix}`,
        status: 'REQUESTED',
        customerName: 'Priya Subramanian',
        customerPhone: '9840123456',
        customerEmail: 'priya.real.client@gmail.com',
        serviceId,
        pickupAddress: '12 Besant Nagar 2nd Ave, Chennai',
        pickupDateTime: new Date(Date.now() + 86_400_000),
        estimatedAmount: 750,
      },
    });

    const mockEnquiry = await prisma.enquiry.create({
      data: {
        name: 'Dr. Vikram Sarabhai',
        phone: '9876543210',
        email: 'vikram@example.com',
        subject: 'Automated Test Enquiry',
        message: 'Test message body',
      },
    });

    const realEnquiry = await prisma.enquiry.create({
      data: {
        name: 'Karthik Narayanan',
        phone: '9840987654',
        email: 'karthik.client@yahoo.com',
        subject: 'Outstation driver for weekend',
        message: 'Need a driver from Tambaram to Madurai on Saturday.',
      },
    });

    const cleanupRes = await cleanupMockPOST(
      new Request('http://localhost:3000/api/admin/cleanup-mock', {
        method: 'POST',
        headers: { Cookie: superAdminCookie },
      })
    );
    expect(cleanupRes.status).toBe(200);
    const body = await cleanupRes.json();
    expect(body.success).toBe(true);
    expect(body.summary.bookingsDeleted).toBeGreaterThanOrEqual(1);
    expect(body.summary.enquiriesDeleted).toBeGreaterThanOrEqual(1);
    expect(body.summary.visitorsDeleted).toBe(0);
    expect(body.summary.eventsDeleted).toBe(0);

    // Visitor analytics rows must never be deleted by mock cleanup
    const visitorCountAfterRows = await prisma.$queryRawUnsafe<Array<{ c: bigint | number }>>(
      'SELECT COUNT(*) as c FROM analytics_visitors'
    );
    expect(Number(visitorCountAfterRows[0]?.c ?? 0)).toBe(visitorCountBefore);

    // Mock rows must be gone
    expect(await prisma.booking.findUnique({ where: { id: mockBooking.id } })).toBeNull();
    expect(await prisma.enquiry.findUnique({ where: { id: mockEnquiry.id } })).toBeNull();

    // Real client rows must remain untouched
    const keptBooking = await prisma.booking.findUnique({ where: { id: realBooking.id } });
    const keptEnquiry = await prisma.enquiry.findUnique({ where: { id: realEnquiry.id } });
    expect(keptBooking?.customerEmail).toBe('priya.real.client@gmail.com');
    expect(keptEnquiry?.email).toBe('karthik.client@yahoo.com');

    // Single-record DELETE endpoints work and return 404 when missing
    const delBookingRes = await bookingDELETE(
      new Request(`http://localhost:3000/api/admin/bookings/${realBooking.id}`, {
        method: 'DELETE',
        headers: { Cookie: adminOpsCookie },
      }),
      { params: Promise.resolve({ id: realBooking.id }) }
    );
    expect(delBookingRes.status).toBe(200);
    expect(await prisma.booking.findUnique({ where: { id: realBooking.id } })).toBeNull();

    const delBookingMissingRes = await bookingDELETE(
      new Request(`http://localhost:3000/api/admin/bookings/${realBooking.id}`, {
        method: 'DELETE',
        headers: { Cookie: adminOpsCookie },
      }),
      { params: Promise.resolve({ id: realBooking.id }) }
    );
    expect(delBookingMissingRes.status).toBe(404);

    const delEnquiryRes = await enquiryDELETE(
      new Request(`http://localhost:3000/api/admin/enquiries/${realEnquiry.id}`, {
        method: 'DELETE',
        headers: { Cookie: adminOpsCookie },
      }),
      { params: Promise.resolve({ id: realEnquiry.id }) }
    );
    expect(delEnquiryRes.status).toBe(200);
    expect(await prisma.enquiry.findUnique({ where: { id: realEnquiry.id } })).toBeNull();

    const delEnquiryMissingRes = await enquiryDELETE(
      new Request(`http://localhost:3000/api/admin/enquiries/${realEnquiry.id}`, {
        method: 'DELETE',
        headers: { Cookie: adminOpsCookie },
      }),
      { params: Promise.resolve({ id: realEnquiry.id }) }
    );
    expect(delEnquiryMissingRes.status).toBe(404);
  });
});
