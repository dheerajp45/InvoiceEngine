import { prisma } from "../../../../../lib/prisma";
import { auth } from "../../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../../lib/business";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { deleteInvoice, duplicateInvoice } from "@/app/actions/invoice";
import InvoiceDocument from "@/app/components/InvoiceDocument";
import InvoiceActionsMenu from "@/app/components/InvoiceActionsMenu";
import SendInvoiceEmailForm from "@/app/components/SendInvoiceEmailForm";
import { sendInvoiceEmail } from "@/app/actions/email";
import ShareLinkNotice from "@/app/components/ShareLinkNotice";
import ConfirmEmailNotice from "@/app/components/ConfirmEmailNotice";
import BusinessNamePrompt from "@/app/components/BusinessNamePrompt";
import { StatusBanner } from "@/app/components/StatusBanner";
import { MadeVia } from "@/app/components/MadeVia";
import Link from "next/link";
import type { Metadata } from "next";
import { isBusinessProfileComplete } from "../../../../../lib/business";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { title: "Invoice" };
  const { id } = await params;
  const invoice = await prisma.invoice.findFirst({
    where: { userId: session.user.id, id },
    select: { invoiceNumber: true },
  });
  return { title: invoice ? `Invoice ${invoice.invoiceNumber}` : "Invoice" };
}

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    email?: string;
    claimed?: string;
    confirmed?: string;
    renumbered?: string;
  }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/signin");
  }

  const { id } = await params;
  const { email: emailStatus, claimed, confirmed, renumbered } = await searchParams;
  const emailConfirmed = Boolean(session.user.emailVerified);

  const invoice = await prisma.invoice.findFirst({
    where: { userId: session.user.id, id },
    include: { items: { orderBy: { id: "asc" } } },
  });

  if (!invoice) {
    notFound();
  }

  const business = await ensureBusinessSettings(session.user.id);
  const appUrl = process.env.APP_URL;

  async function duplicatePresentInvoice(formData: FormData) {
    "use server";
    const invoiceId = formData.get("id") as string;
    if (!invoiceId) {
      throw new Error("Invoice id is required");
    }
    const newId = await duplicateInvoice(invoiceId);
    redirect(`/invoice/${newId}`);
  }

  async function deletePresentInvoice(formData: FormData) {
    "use server";
    const invoiceId = formData.get("id") as string;
    const result = await deleteInvoice(invoiceId);
    if (result.ok) {
      redirect("/dashboard");
    }
  }

  async function sendInvoiceEmailAction(formData: FormData) {
    "use server";
    const toEmail = formData.get("toEmail") as string;
    try {
      await sendInvoiceEmail(id, toEmail);
    } catch {
      redirect(`/invoice/${id}?email=error`);
    }
    redirect(`/invoice/${id}?email=sent`);
  }

  return (
    <div className="page-shell">
      <Link
        href="/dashboard"
        className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
      >
        <span aria-hidden="true">←</span> Invoices
      </Link>

      {emailStatus === "sent" && (
        <StatusBanner variant="success" className="mb-4 py-3">
          Email sent with the PDF attached.
        </StatusBanner>
      )}
      {emailStatus === "error" && (
        <StatusBanner variant="error" className="mb-4 py-3">
          Failed to send email. Please try again.
        </StatusBanner>
      )}
      {renumbered && renumbered !== invoice.invoiceNumber && (
        <StatusBanner variant="warning" className="mb-4 py-3">
          {renumbered} was already used in your account, so this invoice was
          saved as {invoice.invoiceNumber}. If you already sent a PDF, send the
          new one.
        </StatusBanner>
      )}

      {confirmed === "email" && emailConfirmed && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Email confirmed. You can send this invoice to your client below.
        </div>
      )}

      {claimed === "save" && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Saved to your account. You&apos;ll find it on your dashboard any time.
        </div>
      )}
      {claimed === "share" && (
        <ShareLinkNotice publicId={invoice.publicId} appUrl={appUrl} />
      )}
      {claimed === "email" && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Saved to your account. Check the email below and press send.
        </div>
      )}

      {isBusinessProfileComplete(business) ? null : <BusinessNamePrompt />}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Invoice
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
            <span>
              {invoice.invoiceNumber} · {invoice.customerName}
            </span>
            <MadeVia via={invoice.createdVia} aiClientName={invoice.aiClientName} />
          </p>
        </div>
        <InvoiceActionsMenu
          id={id}
          publicId={invoice.publicId}
          appUrl={appUrl}
          duplicateAction={duplicatePresentInvoice}
          deleteAction={deletePresentInvoice}
        />
      </div>

      <InvoiceDocument
        invoice={{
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
        }}
        business={business}
      />

      <div id="send" className="card mt-6 scroll-mt-6">
        <h2 className="section-title">Send to client</h2>
        <p className="mb-4 text-sm text-gray-600">
          Sends an email with the invoice PDF attached, plus an online view
          link.
        </p>
        {emailConfirmed ? (
          <SendInvoiceEmailForm
            action={sendInvoiceEmailAction}
            defaultEmail={invoice.customerEmail ?? ""}
            autoFocus={claimed === "email" || confirmed === "email"}
          />
        ) : (
          <ConfirmEmailNotice
            email={session.user.email}
            // No "#send": Better Auth rejects callback URLs with a #. The
            // ?confirmed=email flag focuses (and so scrolls to) the send form.
            returnTo={`/invoice/${id}?confirmed=email`}
          />
        )}
      </div>
    </div>
  );
}
