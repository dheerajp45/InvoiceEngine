export type InvoiceLineItem = {
  quantity: number;
  price: number;
};

export type InvoiceTotalsInput = {
  items: InvoiceLineItem[];
  tax: number;
  discount: number;
};

export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/** Line total as shown on the invoice: quantity × unit price, rounded to cents. */
export function calculateLineTotal(item: InvoiceLineItem): number {
  const quantity = Number.isFinite(item.quantity) ? item.quantity : 0;
  return roundMoney(quantity * roundMoney(item.price));
}

/**
 * Subtotal is the sum of the rounded line totals, so the printed lines always
 * add up to the printed subtotal. Tax and discount are both percentages of the
 * subtotal.
 */
export function calculateInvoiceTotals(invoice: InvoiceTotalsInput) {
  const subtotal = roundMoney(
    invoice.items.reduce((sum, item) => sum + calculateLineTotal(item), 0)
  );
  const taxAmount = roundMoney(subtotal * ((invoice.tax || 0) / 100));
  const discountAmount = roundMoney(subtotal * ((invoice.discount || 0) / 100));
  const total = roundMoney(subtotal + taxAmount - discountAmount);

  return { subtotal, taxAmount, discountAmount, total };
}

export function calculateInvoiceTotal(invoice: InvoiceTotalsInput) {
  return calculateInvoiceTotals(invoice).total;
}

/** Quantities are floats (e.g. 1.5 kg); trim float noise for display. */
export function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity)) return "0";
  return String(Math.round(quantity * 1000) / 1000);
}

/** Today's date as YYYY-MM-DD in the user's local timezone (for date inputs). */
export function todayInputDate(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getStartOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** "2.5 kg", or just "2.5" when the line has no unit (a flat fee or count). */
export function formatQuantityWithUnit(quantity: number, unit?: string | null) {
  const trimmed = unit?.trim();
  return trimmed ? `${formatQuantity(quantity)} ${trimmed}` : formatQuantity(quantity);
}
