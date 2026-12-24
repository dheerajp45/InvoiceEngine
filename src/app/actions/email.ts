"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { resend } from "../../../lib/resend";
import { ensureBusinessSettings } from "../../../lib/business";
import { checkRateLimit } from "../../../lib/rate-limit";
import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import {
  emailDetailsTable,
  emailParagraph,
  renderEmail,
  renderEmailText,
} from "../../../lib/email-layout";
import { shareUrlFor } from "../../../lib/share-url";
import { calculateInvoiceTotals } from "../../../lib/invoice";
import {
  formatCurrency,
  formatDisplayDate,
  resolveInvoiceCurrency,
} from "@/app/components/InvoiceDocument";

export async function sendInvoiceEmail(invoiceId: string, toEmail: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  if (!session.user.emailVerified) {
    throw new Error("Confirm your email address before sending invoices.");
  }

  if (!toEmail) {
    throw new Error("Email is required");
  }

  if (!invoiceId) {
    throw new Error("Invoice id is required");
  }

  const rate = await checkRateLimit(
    `email:${session.user.id}`,
    10,
    60 * 60 * 1000
  );
  if (!rate.ok) {
    throw new Error(
      `Too many emails. Try again in ${rate.retryAfterSec} seconds.`
    );
  }

  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId: session.user.id,
    },
    include: { items: true },
  });

  if (!invoice) {
    throw new Error("Invoice not found");
  }

  const business = await ensureBusinessSettings(session.user.id);
  const invoiceLink = shareUrlFor(invoice.publicId);

  const display = {
    invoiceName: invoice.invoiceName,
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.invoiceDate.toISOString(),
    customerName: invoice.customerName,
    customerEmail: invoice.customerEmail,
    customerPhone: invoice.customerPhone,
    tax: invoice.tax,
    discount: invoice.discount,
    note: invoice.note,
    currency: invoice.currency,
    items: invoice.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
    })),
  };

  const pdfBuffer = await renderInvoicePDF(display, business, {
    shareUrl: invoiceLink,
  });

  const fromName = business.businessName || "Invoice Engine";
  const currency = resolveInvoiceCurrency(invoice, business);
  const { total } = calculateInvoiceTotals(display);
  const totalText = formatCurrency(total, currency, business.numberLocale);
  const summaryRows = [
    { label: "Invoice", value: invoice.invoiceNumber },
    { label: "Billed to", value: invoice.customerName },
    { label: "Date", value: formatDisplayDate(invoice.invoiceDate) },
    { label: "Amount due", value: totalText, strong: true },
  ];

  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: toEmail,
    subject: `Invoice ${invoice.invoiceNumber} from ${fromName}`,
    html: renderEmail({
      preheader: `Invoice ${invoice.invoiceNumber} for ${totalText}. PDF attached.`,
      heading: `Invoice ${invoice.invoiceNumber} from ${fromName}`,
      bodyHtml:
        emailParagraph(`Hi ${invoice.customerName},`) +
        emailParagraph(
          `${fromName} sent you an invoice. The PDF is attached, and you can also view it online.`
        ) +
        emailDetailsTable(summaryRows),
      button: { label: "View invoice", url: invoiceLink },
      footerNote: `Questions about this invoice? Contact ${fromName}.`,
    }),
    text: renderEmailText({
      heading: `Invoice ${invoice.invoiceNumber} from ${fromName}`,
      lines: [
        `Hi ${invoice.customerName},`,
        "",
        `${fromName} sent you an invoice. The PDF is attached.`,
        "",
        ...summaryRows.map((row) => `${row.label}: ${row.value}`),
      ],
      button: { label: "View invoice", url: invoiceLink },
    }),
    attachments: [
      {
        filename: `Invoice-${invoice.invoiceNumber}.pdf`,
        content: Buffer.from(pdfBuffer),
      },
    ],
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return { ok: true };
}
