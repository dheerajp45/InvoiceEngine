"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { resend } from "../../../lib/resend";
import { ensureBusinessSettings } from "../../../lib/business";
import { checkRateLimit } from "../../../lib/rate-limit";
import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import {
  emailAmountBlock,
  emailDetailsTable,
  emailParagraph,
  renderEmail,
  renderEmailText,
} from "../../../lib/email-layout";
import { shareUrlFor } from "../../../lib/share-url";
import { getSiteUrl } from "../../../lib/seo";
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
    template: business.pdfTemplate,
  });

  const fromName = business.businessName?.trim() || "Invoice Engine";
  const currency = resolveInvoiceCurrency(invoice, business);
  const { total } = calculateInvoiceTotals({ ...display, currency });
  const totalText = formatCurrency(total, currency, business.numberLocale);
  const dateText = formatDisplayDate(invoice.invoiceDate);
  const pdfLink = `${getSiteUrl()}/api/share/${invoice.publicId}/pdf`;
  const summaryRows = [
    { label: "Invoice no.", value: invoice.invoiceNumber },
    { label: "Invoice date", value: dateText },
    { label: "Billed to", value: invoice.customerName },
    ...(invoice.invoiceName ? [{ label: "For", value: invoice.invoiceName }] : []),
  ];
  const viewButton = { label: "View invoice", url: invoiceLink };
  const pdfButton = { label: "Download PDF", url: pdfLink };
  const reason = `You received this email because ${fromName} sent you an invoice. Questions about it? Just reply to this email to reach ${fromName}.`;

  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: toEmail,
    // Replies go to the business owner, not to Invoice Engine.
    replyTo: session.user.email,
    subject: `Invoice ${invoice.invoiceNumber} from ${fromName}`,
    html: renderEmail({
      preheader: `Invoice ${invoice.invoiceNumber} for ${totalText}. PDF attached.`,
      sender: business.businessName?.trim() || undefined,
      heading: `Invoice ${invoice.invoiceNumber}`,
      bodyHtml:
        emailParagraph(`Hi ${invoice.customerName},`) +
        emailParagraph(
          `${fromName} sent you an invoice. The PDF is attached to this email, and you can also view or download it online.`
        ) +
        emailAmountBlock({
          label: "Amount due",
          amount: totalText,
          caption: `Invoice ${invoice.invoiceNumber} · ${dateText}`,
        }) +
        emailDetailsTable(summaryRows),
      button: viewButton,
      secondaryButton: pdfButton,
      footerNote: reason,
    }),
    text: renderEmailText({
      heading: `Invoice ${invoice.invoiceNumber} from ${fromName}`,
      lines: [
        `Hi ${invoice.customerName},`,
        "",
        `${fromName} sent you an invoice. The PDF is attached.`,
        "",
        `Amount due: ${totalText}`,
        ...summaryRows.map((row) => `${row.label}: ${row.value}`),
      ],
      button: viewButton,
      secondaryButton: pdfButton,
      footerNote: reason,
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
