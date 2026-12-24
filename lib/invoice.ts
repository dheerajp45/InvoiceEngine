export type InvoiceLineItem = {
  quantity: number;
  price: number;
};

export type InvoiceTotalsInput = {
  items: InvoiceLineItem[];
  tax: number;
  discount: number;
  /** ISO 4217 code; decides how many decimals amounts keep (2 when missing). */
  currency?: string | null;
};

/**
 * Currencies whose smallest unit is a thousandth (fils, baisa, dirham).
 * Fixed in code, not read from Intl, so server and browser always agree.
 */
const THREE_DECIMAL_CURRENCIES = new Set(["BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND"]);

/**
 * Decimals stored and calculated for a currency: 3 for dinar-style currencies,
 * otherwise 2. Zero-decimal currencies (JPY) keep 2 here; formatting hides them.
 */
export function moneyDecimals(currency?: string | null): number {
  const code = currency?.trim().toUpperCase();
  return code && THREE_DECIMAL_CURRENCIES.has(code) ? 3 : 2;
}

export function roundMoney(amount: number, currency?: string | null): number {
  if (!Number.isFinite(amount)) return 0;
  const factor = 10 ** moneyDecimals(currency);
  return Math.round((amount + Number.EPSILON) * factor) / factor;
}

/** Line total as shown on the invoice: quantity × unit price, rounded to the currency's minor unit. */
export function calculateLineTotal(item: InvoiceLineItem, currency?: string | null): number {
  const quantity = Number.isFinite(item.quantity) ? item.quantity : 0;
  return roundMoney(quantity * roundMoney(item.price, currency), currency);
}

/**
 * Subtotal is the sum of the rounded line totals, so the printed lines always
 * add up to the printed subtotal. Tax and discount are both percentages of the
 * subtotal.
 */
export function calculateInvoiceTotals(invoice: InvoiceTotalsInput) {
  const c = invoice.currency;
  const subtotal = roundMoney(
    invoice.items.reduce((sum, item) => sum + calculateLineTotal(item, c), 0),
    c
  );
  const taxAmount = roundMoney(subtotal * ((invoice.tax || 0) / 100), c);
  const discountAmount = roundMoney(subtotal * ((invoice.discount || 0) / 100), c);
  const total = roundMoney(subtotal + taxAmount - discountAmount, c);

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
