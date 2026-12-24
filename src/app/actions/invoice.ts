"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { allocateInvoiceNumber } from "../../../lib/invoice-number";
import {
  createInvoiceForUser,
  normalizeInvoiceInput,
  validateInvoiceInput,
  isDuplicateInvoiceNumber,
  duplicateNumberMessage,
  type CreateInvoiceInput,
  type InvoiceActionResult,
} from "../../../lib/invoice-service";

export async function createInvoice(
  input: CreateInvoiceInput
): Promise<InvoiceActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  return createInvoiceForUser(session.user.id, input, "web");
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
  let updatedInvoice;
  try {
    [, updatedInvoice] = await prisma.$transaction([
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
  } catch (error) {
    if (isDuplicateInvoiceNumber(error)) {
      return { ok: false, error: duplicateNumberMessage(invoiceNumber) };
    }
    throw error;
  }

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

  const invoiceNumber = await allocateInvoiceNumber(session.user.id);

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
