import { prisma } from "./prisma";
import { roundMoney } from "./invoice";
import { MAX_UNIT_LENGTH } from "../src/app/types/invoice";
import { isSupportedCurrency } from "./money";
import { allocateInvoiceNumber } from "./invoice-number";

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

/**
 * Trims text and rounds prices to the currency's smallest unit (3 decimals for
 * KWD, BHD, ...). fallbackCurrency is the business currency, used for rounding
 * when the input names none.
 */
export function normalizeInvoiceInput(
  data: CreateInvoiceInput,
  fallbackCurrency?: string | null
): CreateInvoiceInput {
  const currency = isSupportedCurrency(data.currency)
    ? data.currency.trim().toUpperCase()
    : undefined;
  const roundingCurrency = currency ?? fallbackCurrency;
  return {
    ...data,
    invoiceName: String(data.invoiceName ?? "").trim(),
    invoiceNumber: data.invoiceNumber?.trim(),
    customerName: String(data.customerName ?? "").trim(),
    customerEmail: data.customerEmail?.trim(),
    customerPhone: data.customerPhone?.trim(),
    note: data.note?.trim(),
    currency,
    tax: roundMoney(toNumber(data.tax ?? 0)),
    discount: roundMoney(toNumber(data.discount ?? 0)),
    items: (data.items ?? []).map((item) => ({
      name: String(item.name ?? "").trim(),
      unit: String(item.unit ?? "").trim().slice(0, MAX_UNIT_LENGTH),
      quantity: toNumber(item.quantity),
      price: Number.isFinite(toNumber(item.price))
        ? roundMoney(toNumber(item.price), roundingCurrency)
        : NaN,
    })),
  };
}

/**
 * True for a real calendar date. "2026-02-30" is rejected rather than rolled
 * over to 2 March. Accepts YYYY-MM-DD or a full ISO timestamp.
 */
export function isRealDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value.trim());
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d &&
    !Number.isNaN(new Date(value).getTime())
  );
}

/** Same caps as the AI-tool (MCP) schema, so a huge invoice can't stall PDF rendering. */
export const MAX_ITEMS = 100;

/** Returns a user-facing error message, or null when the input is valid. */
export function validateInvoiceInput(data: CreateInvoiceInput): string | null {
  if (!data.invoiceName) return "Invoice name is required";
  if (!data.invoiceDate) return "Invoice date is required";
  if (!isRealDate(data.invoiceDate)) {
    return "Invoice date must be a real date (YYYY-MM-DD)";
  }
  if (!data.customerName) return "Customer name is required";
  if (!Number.isFinite(data.tax) || data.tax < 0) {
    return "Tax must be 0 or more";
  }
  if (!Number.isFinite(data.discount) || data.discount < 0 || data.discount > 100) {
    return "Discount must be between 0 and 100%";
  }
  if (data.items.length === 0) return "At least one invoice item is required";
  if (data.items.length > MAX_ITEMS) return `An invoice can have up to ${MAX_ITEMS} items`;
  if (data.invoiceName.length > 200) return "Invoice name is too long (200 characters max)";
  if (data.customerName.length > 200) return "Customer name is too long (200 characters max)";
  if ((data.customerEmail ?? "").length > 320) return "Customer email is too long";
  if ((data.customerPhone ?? "").length > 50) return "Customer phone is too long";
  if ((data.invoiceNumber ?? "").length > 50) return "Invoice number is too long (50 characters max)";
  if ((data.note ?? "").length > 2000) return "Note is too long (2000 characters max)";

  for (const [index, item] of data.items.entries()) {
    const label = `Item ${index + 1}`;
    if (!item.name) return `${label}: name is required`;
    if (item.name.length > 200) return `${label}: name is too long (200 characters max)`;
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      return `${label}: quantity must be greater than 0`;
    }
    if (!Number.isFinite(item.price) || item.price < 0) {
      return `${label}: price cannot be negative`;
    }
  }

  return null;
}

/** True for the database's "this invoice number is already used" error. */
export function isDuplicateInvoiceNumber(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const e = error as { code?: string; meta?: { target?: unknown } };
  if (e.code !== "P2002") return false;
  const target = JSON.stringify(e.meta?.target ?? "");
  return target.includes("invoiceNumber") || target.includes("Invoice_userId_invoiceNumber_key");
}

export function duplicateNumberMessage(invoiceNumber: string) {
  return `Invoice number ${invoiceNumber} is already used in your account. Pick another number, or leave it empty to get the next one.`;
}

/** Where an invoice was made, stored on Invoice.createdVia. */
export type InvoiceSource = "web" | "ai_chat";

export async function createInvoiceForUser(
  userId: string,
  input: CreateInvoiceInput,
  createdVia: InvoiceSource = "web",
  /** The AI app's name when createdVia is "ai_chat" (shown as "Made in ChatGPT"). */
  aiClientName: string | null = null
): Promise<InvoiceActionResult> {
  const fallbackCurrency = input.currency
    ? undefined
    : (await prisma.businessSettings.findUnique({
        where: { userId },
        select: { currency: true },
      }))?.currency;
  const data = normalizeInvoiceInput(input, fallbackCurrency);
  const validationError = validateInvoiceInput(data);
  if (validationError) return { ok: false, error: validationError };

  const invoiceNumber =
    data.invoiceNumber?.trim() || (await allocateInvoiceNumber(userId));

  let invoice;
  try {
    invoice = await prisma.invoice.create({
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
      aiClientName: createdVia === "ai_chat" ? aiClientName : null,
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
  } catch (error) {
    if (isDuplicateInvoiceNumber(error)) {
      return { ok: false, error: duplicateNumberMessage(invoiceNumber) };
    }
    throw error;
  }

  return { ok: true, id: invoice.id };
}

/** Fields an edit may change. Anything left out keeps its current value. */
export type InvoicePatch = Partial<
  Pick<
    CreateInvoiceInput,
    | "invoiceName"
    | "invoiceNumber"
    | "invoiceDate"
    | "customerName"
    | "customerEmail"
    | "customerPhone"
    | "tax"
    | "discount"
    | "note"
    | "currency"
    | "items"
  >
>;

const invoiceWithItems = { items: { orderBy: { id: "asc" as const } } };

export type UpdateInvoiceResult =
  | {
      ok: true;
      id: string;
      before: OwnInvoice;
      after: OwnInvoice;
    }
  | { ok: false; error: string; notFound?: boolean };

function loadOwnInvoice(userId: string, id: string) {
  return prisma.invoice.findFirst({ where: { id, userId }, include: invoiceWithItems });
}

export type OwnInvoice = NonNullable<Awaited<ReturnType<typeof loadOwnInvoice>>>;

function dayString(date: Date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Edits one of the user's invoices. Used by the website's edit form (a full
 * patch) and the AI tools' update_invoice (a partial one). Items are replaced
 * as a whole when given, in the same transaction as the invoice, so a failed
 * edit can't leave an invoice without items. Validation and rounding are the
 * same as when creating. Who made the invoice (createdVia) never changes.
 */
export async function updateInvoiceForUser(
  userId: string,
  id: string,
  patch: InvoicePatch
): Promise<UpdateInvoiceResult> {
  const before = await loadOwnInvoice(userId, id);
  if (!before) return { ok: false, error: "Invoice not found", notFound: true };

  const fallbackCurrency =
    before.currency ??
    (await prisma.businessSettings.findUnique({
      where: { userId },
      select: { currency: true },
    }))?.currency;

  const merged: CreateInvoiceInput = {
    invoiceName: patch.invoiceName ?? before.invoiceName,
    invoiceNumber: patch.invoiceNumber?.trim() || before.invoiceNumber,
    invoiceDate: patch.invoiceDate ?? dayString(before.invoiceDate),
    customerName: patch.customerName ?? before.customerName,
    customerEmail: patch.customerEmail ?? before.customerEmail ?? undefined,
    customerPhone: patch.customerPhone ?? before.customerPhone ?? undefined,
    tax: patch.tax ?? before.tax,
    discount: patch.discount ?? before.discount,
    note: patch.note ?? before.note ?? undefined,
    currency: patch.currency ?? before.currency ?? undefined,
    items:
      patch.items ??
      before.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        price: item.price,
      })),
  };
  const data = normalizeInvoiceInput(merged, fallbackCurrency);
  const validationError = validateInvoiceInput(data);
  if (validationError) return { ok: false, error: validationError };

  const invoiceNumber = data.invoiceNumber || before.invoiceNumber;
  try {
    await prisma.$transaction([
      ...(patch.items ? [prisma.invoiceItem.deleteMany({ where: { invoiceId: before.id } })] : []),
      prisma.invoice.update({
        where: { id: before.id },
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
          currency: data.currency ?? before.currency ?? null,
          ...(patch.items
            ? {
                items: {
                  create: data.items.map((item) => ({
                    name: item.name,
                    quantity: item.quantity,
                    unit: item.unit ?? "",
                    price: item.price,
                  })),
                },
              }
            : {}),
        },
      }),
    ]);
  } catch (error) {
    if (isDuplicateInvoiceNumber(error)) {
      return { ok: false, error: duplicateNumberMessage(invoiceNumber) };
    }
    throw error;
  }

  const after = await loadOwnInvoice(userId, id);
  if (!after) return { ok: false, error: "Invoice not found", notFound: true };
  return { ok: true, id: after.id, before, after };
}
