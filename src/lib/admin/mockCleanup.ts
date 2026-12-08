import prisma from "@/lib/db";

export interface MockCleanupSummary {
  bookingsDeleted: number;
  enquiriesDeleted: number;
  visitorsDeleted: number;
  eventsDeleted: number;
}

/**
 * Removes ONLY known automated test / mock records while preserving all real customer data.
 */
export async function cleanupMockRecords(): Promise<MockCleanupSummary> {
  const mockBookings = await prisma.booking.findMany({
    where: {
      OR: [
        { customerName: { startsWith: "Concurrent Challenger User" } },
        { customerEmail: { endsWith: "@example.com" } },
        { customerEmail: { endsWith: "@test.com" } },
        { customerEmail: { endsWith: "@invalid.test" } },
        { pickupAddress: { contains: "Challenger Pickup Spot" } },
        {
          AND: [
            {
              customerName: {
                in: [
                  "Anand Ranganathan",
                  "Vikram Seth",
                  "Transit Challenger",
                  "Invalid Hash User",
                  "Case Sensitivity Tester",
                ],
              },
            },
            {
              OR: [
                { customerEmail: { contains: "example.com" } },
                { customerEmail: "case.tester@key2drive.com" },
              ],
            },
          ],
        },
      ],
    },
    select: { id: true },
  });

  const mockBookingIds = mockBookings.map((b) => b.id);

  const mockEnquiries = await prisma.enquiry.findMany({
    where: {
      OR: [
        { email: { endsWith: "@example.com" } },
        { email: { endsWith: "@test.com" } },
        { email: { endsWith: "@invalid.test" } },
        { name: { in: ["Dr. Vikram Sarabhai", "XSS Challenger"] } },
      ],
    },
    select: { id: true },
  });

  const mockEnquiryIds = mockEnquiries.map((e) => e.id);

  let bookingsDeleted = 0;
  let enquiriesDeleted = 0;

  await prisma.$transaction(async (tx) => {
    if (mockBookingIds.length > 0) {
      await tx.adminNote.deleteMany({
        where: { bookingId: { in: mockBookingIds } },
      });
      await tx.bookingStatusHistory.deleteMany({
        where: { bookingId: { in: mockBookingIds } },
      });
      const res = await tx.booking.deleteMany({
        where: { id: { in: mockBookingIds } },
      });
      bookingsDeleted = res.count;
    }

    if (mockEnquiryIds.length > 0) {
      await tx.adminNote.deleteMany({
        where: { enquiryId: { in: mockEnquiryIds } },
      });
      const res = await tx.enquiry.deleteMany({
        where: { id: { in: mockEnquiryIds } },
      });
      enquiriesDeleted = res.count;
    }
  });

  let eventsDeleted = 0;
  let visitorsDeleted = 0;

  try {
    const mockVisitors = await prisma.$queryRawUnsafe<{ visitor_id: string }[]>(
      `SELECT visitor_id FROM analytics_visitors WHERE ip_masked = '::1' OR visitor_id LIKE '%test%'`
    );
    const mockVisitorIds = mockVisitors.map((v) => v.visitor_id);

    const evtRes1 = await prisma.$executeRawUnsafe(
      `DELETE FROM analytics_events WHERE visitor_id LIKE '%test%'`
    );
    eventsDeleted += Number(evtRes1 || 0);

    if (mockVisitorIds.length > 0) {
      const placeholders = mockVisitorIds.map(() => "?").join(",");
      const evtRes2 = await prisma.$executeRawUnsafe(
        `DELETE FROM analytics_events WHERE visitor_id IN (${placeholders})`,
        ...mockVisitorIds
      );
      eventsDeleted += Number(evtRes2 || 0);

      const visRes = await prisma.$executeRawUnsafe(
        `DELETE FROM analytics_visitors WHERE visitor_id IN (${placeholders})`,
        ...mockVisitorIds
      );
      visitorsDeleted += Number(visRes || 0);
    }
  } catch {
    // Analytics tables may not yet be initialized
  }

  return {
    bookingsDeleted,
    enquiriesDeleted,
    visitorsDeleted,
    eventsDeleted,
  };
}
