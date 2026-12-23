"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { ensureBusinessSettings } from "../../../lib/business";
import { normalizeCurrency } from "../../../lib/money";
import { prisma } from "../../../lib/prisma";
import type { TryDraft } from "../../../lib/try-draft";
import { createInvoice } from "./invoice";
import { getGuestDraft } from "../../../lib/guest-draft";

export type ClaimDraftResult =
  | { ok: true; id: string; publicId: string }
  | { ok: false; error: string };

const clip = (value: unknown, max: number) =>
  String(value ?? "").trim().slice(0, max);

/**
 * Saves a no-signup draft into the signed-in account. The invoice gets the
 * account's next number; the draft's business details fill Settings only when
 * the account has none yet, so an existing profile is never overwritten.
 */
export async function claimDraft(draft: TryDraft): Promise<ClaimDraftResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, error: "Please log in again to save your invoice." };
  }
  if (!draft?.invoice || !draft.business) {
    return { ok: false, error: "This draft could not be read." };
  }

  const userId = session.user.id;
  const business = await ensureBusinessSettings(userId);
  const draftName = clip(draft.business.businessName, 200);
  const currency = normalizeCurrency(draft.invoice.currency);

  if (!business.businessName?.trim() && draftName) {
    await prisma.businessSettings.update({
      where: { userId },
      data: {
        businessName: draftName,
        address: clip(draft.business.address, 500) || null,
        taxInfo: clip(draft.business.taxInfo, 200) || null,
        currency,
      },
    });
  }

  const customerName = clip(draft.invoice.customerName, 200);
  const result = await createInvoice({
    invoiceName:
      clip(draft.invoice.invoiceName, 200) ||
      (customerName ? `Invoice for ${customerName}` : "Invoice"),
    // Blank: the account's next number, not the draft's placeholder.
    invoiceNumber: undefined,
    invoiceDate:
      clip(draft.invoice.invoiceDate, 10) || new Date().toISOString().slice(0, 10),
    customerName,
    customerEmail: clip(draft.invoice.customerEmail, 320),
    tax: Number(draft.invoice.tax) || 0,
    discount: Number(draft.invoice.discount) || 0,
    note: clip(draft.invoice.note, 2000),
    currency,
    items: (draft.invoice.items ?? []).slice(0, 100).map((item) => ({
      name: clip(item.name, 200),
      quantity: Number(item.quantity),
      unit: item.unit ?? "",
      price: Number(item.price),
    })),
  });

  if (!result.ok) return result;

  const invoice = await prisma.invoice.findUniqueOrThrow({
    where: { id: result.id },
    select: { publicId: true },
  });
  return { ok: true, id: result.id, publicId: invoice.publicId };
}

/**
 * Saves an invoice made from an AI chat (see lib/guest-draft.ts) into the
 * signed-in account. Only one account can take a draft; asking again from the
 * same account returns the invoice it already made.
 */
export async function claimGuestDraft(guestId: string): Promise<ClaimDraftResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, error: "Please log in again to save your invoice." };
  }
  const userId = session.user.id;

  const record = await getGuestDraft(String(guestId ?? ""));
  if (!record) {
    return {
      ok: false,
      error: "This chat invoice has expired (they last 24 hours) or the link is wrong.",
    };
  }

  if (record.claimedByUserId && record.claimedByUserId !== userId) {
    return { ok: false, error: "This invoice has already been saved to another account." };
  }
  if (record.claimedInvoiceId) {
    const existing = await prisma.invoice.findFirst({
      where: { id: record.claimedInvoiceId, userId },
      select: { id: true, publicId: true },
    });
    if (existing) return { ok: true, id: existing.id, publicId: existing.publicId };
  }

  // Reserve the draft for this account first, so two tabs can't both save it.
  const reserved = await prisma.guestDraft.updateMany({
    where: {
      id: record.id,
      OR: [{ claimedByUserId: null }, { claimedByUserId: userId }],
    },
    data: { claimedByUserId: userId },
  });
  if (reserved.count === 0) {
    return { ok: false, error: "This invoice has already been saved to another account." };
  }

  const result = await claimDraft(record.draft);
  if (!result.ok) {
    await prisma.guestDraft.update({
      where: { id: record.id },
      data: { claimedByUserId: null },
    });
    return result;
  }

  await prisma.guestDraft.update({
    where: { id: record.id },
    data: { claimedInvoiceId: result.id },
  });
  return result;
}
