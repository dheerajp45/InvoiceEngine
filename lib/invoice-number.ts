import { prisma } from "./prisma";

/**
 * Invoice numbers like INV-2026-0003. Server-only on purpose: as an exported
 * server action it would let anyone pass any user id and learn how many
 * invoices that user made this year.
 *
 * Numbers come from a per-user, per-year counter (InvoiceCounter) that only
 * goes up, so deleting an invoice or saving two at once can't hand out the
 * same number twice. The counter never drops below the highest INV-YYYY-NNNN
 * already in the account, which covers older invoices and numbers people
 * typed themselves.
 */

function format(year: number, n: number) {
  return `INV-${year}-${String(n).padStart(4, "0")}`;
}

/** Postgres regex that captures the NNNN part of this year's numbers. */
function numberPattern(year: number) {
  return `^INV-${year}-([0-9]{1,9})$`;
}

/** The number the next saved invoice will get. Shown on /create; uses nothing up. */
export async function suggestNextInvoiceNumber(userId: string) {
  const year = new Date().getFullYear();
  const [row] = await prisma.$queryRaw<{ n: number }[]>`
    SELECT GREATEST(
      COALESCE((SELECT "last" FROM "InvoiceCounter" WHERE "userId" = ${userId} AND "year" = ${year}), 0),
      COALESCE((
        SELECT MAX(CAST(SUBSTRING("invoiceNumber" FROM ${numberPattern(year)}) AS INTEGER))
        FROM "Invoice" WHERE "userId" = ${userId}
      ), 0)
    )::int AS n`;
  return format(year, (row?.n ?? 0) + 1);
}

/** Takes the next number for a new invoice. Safe to call at the same time. */
export async function allocateInvoiceNumber(userId: string) {
  const year = new Date().getFullYear();
  // One statement: the upsert locks the counter row, so two saves at once
  // get different numbers.
  const [row] = await prisma.$queryRaw<{ last: number }[]>`
    WITH seed AS (
      SELECT COALESCE(MAX(CAST(SUBSTRING("invoiceNumber" FROM ${numberPattern(year)}) AS INTEGER)), 0) AS n
      FROM "Invoice" WHERE "userId" = ${userId}
    )
    INSERT INTO "InvoiceCounter" ("userId", "year", "last")
    SELECT ${userId}, ${year}, n + 1 FROM seed
    ON CONFLICT ("userId", "year") DO UPDATE
      SET "last" = GREATEST("InvoiceCounter"."last", (SELECT n FROM seed)) + 1
    RETURNING "last"`;
  return format(year, row.last);
}
