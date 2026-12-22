import { prisma } from "./prisma";

/**
 * Next suggested invoice number for a user, e.g. INV-2026-0003.
 * Server-only on purpose: as an exported server action it would let anyone
 * pass any user id and learn how many invoices that user made this year.
 */
export async function getNextInvoiceNumber(userId: string) {
  const year = new Date().getFullYear();
  const startOfYear = new Date(year, 0, 1);

  const count = await prisma.invoice.count({
    where: {
      userId,
      createdAt: { gte: startOfYear },
    },
  });

  return `INV-${year}-${String(count + 1).padStart(4, "0")}`;
}
