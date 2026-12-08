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

  // Visitor analytics (analytics_visitors & analytics_events) are preserved intact.
  return {
    bookingsDeleted,
    enquiriesDeleted,
    visitorsDeleted: 0,
    eventsDeleted: 0,
  };
}
