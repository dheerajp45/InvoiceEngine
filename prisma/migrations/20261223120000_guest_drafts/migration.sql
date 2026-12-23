-- Invoices made from AI chats (MCP) without an account; deleted after 24 hours.
CREATE TABLE IF NOT EXISTS "GuestDraft" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "ipHash" TEXT NOT NULL,
    "claimedInvoiceId" TEXT,
    "claimedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuestDraft_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "GuestDraft_ipHash_createdAt_idx" ON "GuestDraft"("ipHash", "createdAt");
CREATE INDEX IF NOT EXISTS "GuestDraft_expiresAt_idx" ON "GuestDraft"("expiresAt");
