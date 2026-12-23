import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma";
import type { TryDraft } from "./try-draft";

/** How long a chat-made invoice (and its links) lasts before it is deleted. */
export const GUEST_DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

/** Invoices one guest (one IP) can make from AI chats in 24 hours. */
export const GUEST_DAILY_LIMIT = 5;

/**
 * Invoices all guests together can make in 24 hours: the spam guard for
 * Claude/ChatGPT callers, who share IPs and so skip the per-IP limit.
 */
export const GUEST_GLOBAL_DAILY_LIMIT = 300;

export type GuestDraftRecord = {
  id: string;
  draft: TryDraft;
  createdAt: Date;
  expiresAt: Date;
  claimedInvoiceId: string | null;
  claimedByUserId: string | null;
};

/** The caller's IP, from the proxy headers Vercel (or any proxy) sets. */
export function requestIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

/** One-way hash so the database never holds a raw IP address. */
export function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${process.env.BETTER_AUTH_SECRET ?? ""}:guest-draft:${ip}`)
    .digest("hex");
}

/** How many invoices this guest made in the last 24 hours. */
export async function guestDraftsToday(ipHash: string): Promise<number> {
  return prisma.guestDraft.count({
    where: { ipHash, createdAt: { gt: new Date(Date.now() - GUEST_DRAFT_TTL_MS) } },
  });
}

/** How many invoices all guests made in the last 24 hours. */
export async function guestDraftsTodayTotal(): Promise<number> {
  return prisma.guestDraft.count({
    where: { createdAt: { gt: new Date(Date.now() - GUEST_DRAFT_TTL_MS) } },
  });
}

/** Stores a chat-made invoice for 24 hours; also clears out expired ones. */
export async function createGuestDraft(
  draft: TryDraft,
  ipHash: string
): Promise<{ id: string; expiresAt: Date }> {
  const now = Date.now();
  // Housekeeping: no cron needed, every new draft sweeps the expired ones.
  await prisma.guestDraft.deleteMany({ where: { expiresAt: { lt: new Date(now) } } });

  const id = randomBytes(16).toString("base64url");
  const expiresAt = new Date(now + GUEST_DRAFT_TTL_MS);
  await prisma.guestDraft.create({
    data: { id, data: draft, ipHash, expiresAt },
  });
  return { id, expiresAt };
}

/** A draft that still exists and has not expired, or null. */
export async function getGuestDraft(id: string): Promise<GuestDraftRecord | null> {
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(id)) return null;
  const row = await prisma.guestDraft.findUnique({ where: { id } });
  if (!row || row.expiresAt.getTime() <= Date.now()) return null;
  return {
    id: row.id,
    draft: row.data as unknown as TryDraft,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    claimedInvoiceId: row.claimedInvoiceId,
    claimedByUserId: row.claimedByUserId,
  };
}

/** Invoice and business data in the shape the invoice page and PDF expect. */
export function guestDraftDisplay(draft: TryDraft) {
  const { invoice, business } = draft;
  return {
    invoice: {
      invoiceName: invoice.invoiceName,
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      customerName: invoice.customerName,
      customerEmail: invoice.customerEmail || null,
      tax: invoice.tax,
      discount: invoice.discount,
      note: invoice.note || null,
      currency: invoice.currency,
      items: invoice.items,
    },
    business: {
      businessName: business.businessName || null,
      address: business.address || null,
      taxInfo: business.taxInfo || null,
      currency: invoice.currency,
    },
  };
}

export function guestLinks(id: string, siteUrl: string) {
  return {
    preview: `${siteUrl}/draft/${id}`,
    pdf: `${siteUrl}/api/draft/${id}/pdf`,
  };
}
