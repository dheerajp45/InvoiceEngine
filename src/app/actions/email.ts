"use server";

import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { resend } from "../../../lib/resend";
import { ensureBusinessSettings } from "../../../lib/business";
import { checkRateLimit } from "../../../lib/rate-limit";
import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { escapeHtml } from "../../../lib/escape-html";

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
  const invoiceLink = `${process.env.APP_URL}/share/${invoice.publicId}`;

  const pdfBuffer = await renderInvoicePDF(
    {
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
    },
    business
  );

  const fromName = business.businessName || "Invoice Engine";

  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: toEmail,
    subject: `Invoice ${invoice.invoiceNumber} from ${fromName}`,
    html: `
      <p>Hi ${escapeHtml(invoice.customerName)},</p>
      <p>Please find invoice <b>${escapeHtml(invoice.invoiceNumber)}</b> attached as a PDF.</p>
      <p>You can also <a href="${escapeHtml(invoiceLink)}">view it online</a>.</p>
      <p>Thanks,<br/>${escapeHtml(fromName)}</p>
    `,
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
