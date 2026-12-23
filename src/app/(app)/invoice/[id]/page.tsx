import { prisma } from "../../../../../lib/prisma";
import { auth } from "../../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../../lib/business";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { deleteInvoice, duplicateInvoice } from "@/app/actions/invoice";
import InvoiceDocument from "@/app/components/InvoiceDocument";
import InvoiceActionsMenu from "@/app/components/InvoiceActionsMenu";
import BusinessProfileBanner from "@/app/components/BusinessProfileBanner";
import SendInvoiceEmailForm from "@/app/components/SendInvoiceEmailForm";
import { sendInvoiceEmail } from "@/app/actions/email";
import ShareLinkNotice from "@/app/components/ShareLinkNotice";
import ConfirmEmailNotice from "@/app/components/ConfirmEmailNotice";

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ email?: string; claimed?: string; confirmed?: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/signin");
  }

  const { id } = await params;
  const { email: emailStatus, claimed, confirmed } = await searchParams;
  const emailConfirmed = Boolean(session.user.emailVerified);

  const invoice = await prisma.invoice.findFirst({
    where: { userId: session.user.id, id },
    include: { items: true },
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
      {emailStatus === "sent" && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Email sent successfully with PDF attached!
        </div>
      )}
      {emailStatus === "error" && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Failed to send email. Please try again.
        </div>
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

      <BusinessProfileBanner business={business} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Invoice
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {invoice.invoiceNumber} · {invoice.customerName}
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
