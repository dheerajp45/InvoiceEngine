import type { Item } from "@/app/types/invoice";

/** What the visitor wanted to do when they were asked to sign up. */
export type DraftAction = "save" | "share" | "email";

/** A no-signup invoice kept in this browser until it is saved to an account. */
export type TryDraft = {
  version: 1;
  business: { businessName: string; address: string; taxInfo: string };
  invoice: {
    invoiceName: string;
    invoiceNumber: string;
    invoiceDate: string;
    customerName: string;
    customerEmail: string;
    tax: number;
    discount: number;
    note: string;
    currency: string;
    items: Item[];
  };
  pendingAction?: DraftAction;
};

const KEY = "invoice-engine:try-draft";

export function loadDraft(): TryDraft | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TryDraft;
    return parsed?.version === 1 && parsed.invoice && parsed.business
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: TryDraft) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage full or blocked (private mode): the draft just isn't kept.
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

/** Problems that would stop the draft from being saved to an account. */
export function draftProblem(draft: TryDraft): string | null {
  if (!draft.invoice.customerName.trim()) return "Add who the invoice is for.";
  const items = draft.invoice.items;
  if (items.length === 0) return "Add at least one item.";
  for (const [index, item] of items.entries()) {
    if (!item.name.trim()) return `Item ${index + 1} needs a name.`;
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      return `Item ${index + 1} needs a quantity above 0.`;
    }
    if (!Number.isFinite(item.price) || item.price < 0) {
      return `Item ${index + 1} needs a price.`;
    }
  }
  return null;
}
