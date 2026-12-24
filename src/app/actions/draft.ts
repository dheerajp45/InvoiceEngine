"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { ensureBusinessSettings } from "../../../lib/business";
import { normalizeCurrency } from "../../../lib/money";
import { prisma } from "../../../lib/prisma";
import type { TryDraft } from "../../../lib/try-draft";
import { duplicateNumberMessage } from "../../../lib/invoice-service";
import { createInvoice } from "./invoice";

export type ClaimDraftResult =
  | {
      ok: true;
      id: string;
      publicId: string;
      /** Set when the draft's number was taken, so the invoice got another. */
      renumberedFrom?: string;
    }
  | { ok: false; error: string };

const clip = (value: unknown, max: number) =>
  String(value ?? "").trim().slice(0, max);

/**
 * Saves a no-signup draft into the signed-in account. The invoice keeps the
 * draft's number (it may already be on a PDF the client has) unless that
 * number is taken, then it gets the account's next one. The draft's business
 * details fill Settings only when the account has none yet, so an existing
 * profile is never overwritten.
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
  const draftNumber = clip(draft.invoice.invoiceNumber, 50);
  const input = {
    invoiceName:
      clip(draft.invoice.invoiceName, 200) ||
      (customerName ? `Invoice for ${customerName}` : "Invoice"),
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
  };

  let renumberedFrom: string | undefined;
  let result = await createInvoice({ ...input, invoiceNumber: draftNumber || undefined });
  if (!result.ok && draftNumber && result.error === duplicateNumberMessage(draftNumber)) {
    // Taken in this account: use the next free number and say so.
    renumberedFrom = draftNumber;
    result = await createInvoice({ ...input, invoiceNumber: undefined });
  }

  if (!result.ok) return result;

  const invoice = await prisma.invoice.findUniqueOrThrow({
    where: { id: result.id },
    select: { publicId: true },
  });
  return { ok: true, id: result.id, publicId: invoice.publicId, renumberedFrom };
}
