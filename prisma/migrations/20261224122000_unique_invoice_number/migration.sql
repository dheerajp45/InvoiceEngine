-- Older invoices could share a number within one account. Keep the first
-- (oldest) as is and rename later ones INV-2026-0004-2, -3, ... so the
-- unique rule below can be added.
WITH ranked AS (
  SELECT "id",
         ROW_NUMBER() OVER (PARTITION BY "userId", "invoiceNumber" ORDER BY "createdAt", "id") AS rn
  FROM "Invoice"
)
UPDATE "Invoice" AS i
SET "invoiceNumber" = i."invoiceNumber" || '-' || ranked.rn
FROM ranked
WHERE i."id" = ranked."id" AND ranked.rn > 1;

CREATE UNIQUE INDEX "Invoice_userId_invoiceNumber_key" ON "Invoice"("userId", "invoiceNumber");
