"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { roundMoney } from "../../../lib/invoice";
import { MAX_UNIT_LENGTH } from "@/app/types/invoice";
import { isSupportedCurrency } from "../../../lib/money";
import { getNextInvoiceNumber } from "../../../lib/invoice-number";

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

function normalizeInvoiceInput(data: CreateInvoiceInput): CreateInvoiceInput {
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
function validateInvoiceInput(data: CreateInvoiceInput): string | null {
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

export async function createInvoice(
  input: CreateInvoiceInput
): Promise<InvoiceActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  const data = normalizeInvoiceInput(input);
  const validationError = validateInvoiceInput(data);
  if (validationError) return { ok: false, error: validationError };

  const invoiceNumber =
    data.invoiceNumber?.trim() ||
    (await getNextInvoiceNumber(session.user.id));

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
      userId: session.user.id,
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

export async function deleteInvoice(id: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const invoice = await prisma.invoice.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
  });

  if (invoice) {
    await prisma.invoice.delete({
      where: {
        id: invoice.id,
      },
    });
    return { ok: true };
  }

  return { ok: false };
}

export async function updateInvoice(
  id: string,
  input: CreateInvoiceInput
): Promise<InvoiceActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  const foundInvoice = await prisma.invoice.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
  });

  if (!foundInvoice) {
    return { ok: false, error: "Invoice not found" };
  }

  const receivedData = normalizeInvoiceInput(input);
  const validationError = validateInvoiceInput(receivedData);
  if (validationError) return { ok: false, error: validationError };

  const invoiceNumber =
    receivedData.invoiceNumber?.trim() || foundInvoice.invoiceNumber;

  // Replace items and update the invoice in one transaction, so a failed
  // update can't leave the invoice with no items.
  const [, updatedInvoice] = await prisma.$transaction([
    prisma.invoiceItem.deleteMany({
      where: { invoiceId: foundInvoice.id },
    }),
    prisma.invoice.update({
      where: { id: foundInvoice.id },
      data: {
        invoiceName: receivedData.invoiceName,
        invoiceNumber,
        invoiceDate: new Date(receivedData.invoiceDate),
        customerName: receivedData.customerName,
        customerEmail: receivedData.customerEmail || null,
        customerPhone: receivedData.customerPhone || null,
        tax: receivedData.tax,
        discount: receivedData.discount,
        note: receivedData.note || null,
        currency: receivedData.currency ?? null,
        userId: session.user.id,
        items: {
          create: receivedData.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unit: item.unit ?? "",
            price: item.price,
          })),
        },
      },
    }),
  ]);

  return { ok: true, id: updatedInvoice.id };
}

export async function duplicateInvoice(id: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const source = await prisma.invoice.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
    include: { items: true },
  });

  if (!source) {
    throw new Error("Invoice not found");
  }

  const invoiceNumber = await getNextInvoiceNumber(session.user.id);

  const copy = await prisma.invoice.create({
    data: {
      invoiceName: `${source.invoiceName} (Copy)`,
      invoiceNumber,
      invoiceDate: source.invoiceDate,
      customerName: source.customerName,
      customerEmail: source.customerEmail,
      customerPhone: source.customerPhone,
      tax: source.tax,
      discount: source.discount,
      note: source.note,
      currency: source.currency,
      userId: session.user.id,
      items: {
        create: source.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          price: item.price,
        })),
      },
    },
  });

  return copy.id;
}
