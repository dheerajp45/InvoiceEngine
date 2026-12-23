import { prisma } from "./prisma";
import { roundMoney } from "./invoice";
import { MAX_UNIT_LENGTH } from "../src/app/types/invoice";
import { isSupportedCurrency } from "./money";
import { getNextInvoiceNumber } from "./invoice-number";

/**
 * Creating invoices for a known user. Server-only on purpose: as an exported
 * server action, a userId argument would let anyone write into any account.
 * The website (actions/invoice.ts) and AI tools (api/mcp) both call this.
 */

export type CreateInvoiceInput = {
  invoiceName: string;
  invoiceNumber?: string;
  invoiceDate: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  tax: number;
  discount: number;
  note?: string;
  /** ISO 4217 code; unsupported or missing values fall back to the business currency. */
  currency?: string;
  items: { name: string; quantity: number; unit?: string; price: number }[];
};

export type InvoiceActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : NaN;
}

export function normalizeInvoiceInput(data: CreateInvoiceInput): CreateInvoiceInput {
  return {
    ...data,
    invoiceName: String(data.invoiceName ?? "").trim(),
    invoiceNumber: data.invoiceNumber?.trim(),
    customerName: String(data.customerName ?? "").trim(),
    customerEmail: data.customerEmail?.trim(),
    customerPhone: data.customerPhone?.trim(),
    note: data.note?.trim(),
    currency: isSupportedCurrency(data.currency)
      ? data.currency.trim().toUpperCase()
      : undefined,
    tax: roundMoney(toNumber(data.tax ?? 0)),
    discount: roundMoney(toNumber(data.discount ?? 0)),
    items: (data.items ?? []).map((item) => ({
      name: String(item.name ?? "").trim(),
      unit: String(item.unit ?? "").trim().slice(0, MAX_UNIT_LENGTH),
      quantity: toNumber(item.quantity),
      price: Number.isFinite(toNumber(item.price))
        ? roundMoney(toNumber(item.price))
        : NaN,
    })),
  };
}

/** Returns a user-facing error message, or null when the input is valid. */
export function validateInvoiceInput(data: CreateInvoiceInput): string | null {
  if (!data.invoiceName) return "Invoice name is required";
  if (!data.invoiceDate || Number.isNaN(new Date(data.invoiceDate).getTime())) {
    return "Invoice date is required";
  }
  if (!data.customerName) return "Customer name is required";
  if (!Number.isFinite(data.tax) || data.tax < 0) {
    return "Tax must be 0 or more";
  }
  if (!Number.isFinite(data.discount) || data.discount < 0 || data.discount > 100) {
    return "Discount must be between 0 and 100%";
  }
  if (data.items.length === 0) return "At least one invoice item is required";

  for (const [index, item] of data.items.entries()) {
    const label = `Item ${index + 1}`;
    if (!item.name) return `${label}: name is required`;
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      return `${label}: quantity must be greater than 0`;
    }
    if (!Number.isFinite(item.price) || item.price < 0) {
      return `${label}: price cannot be negative`;
    }
  }

  return null;
}

/** Where an invoice was made, stored on Invoice.createdVia. */
export type InvoiceSource = "web" | "ai_chat";

export async function createInvoiceForUser(
  userId: string,
  input: CreateInvoiceInput,
  createdVia: InvoiceSource = "web"
): Promise<InvoiceActionResult> {
  const data = normalizeInvoiceInput(input);
  const validationError = validateInvoiceInput(data);
  if (validationError) return { ok: false, error: validationError };

  const invoiceNumber =
    data.invoiceNumber?.trim() || (await getNextInvoiceNumber(userId));

  const invoice = await prisma.invoice.create({
    data: {
      invoiceName: data.invoiceName,
      invoiceNumber,
      invoiceDate: new Date(data.invoiceDate),
      customerName: data.customerName,
      customerEmail: data.customerEmail || null,
      customerPhone: data.customerPhone || null,
      tax: data.tax,
      discount: data.discount,
      note: data.note || null,
      currency: data.currency ?? null,
      createdVia,
      userId,
      items: {
        create: data.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit ?? "",
          price: item.price,
        })),
      },
    },
  });

  return { ok: true, id: invoice.id };
}
