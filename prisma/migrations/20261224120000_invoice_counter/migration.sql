-- Per-user, per-year invoice number counter (lib/invoice-number.ts).
CREATE TABLE "InvoiceCounter" (
    "userId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "last" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "InvoiceCounter_pkey" PRIMARY KEY ("userId","year")
);

ALTER TABLE "InvoiceCounter" ADD CONSTRAINT "InvoiceCounter_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
