import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "../../../../lib/auth";
import { getGuestDraft, guestDraftDisplay } from "../../../../lib/guest-draft";
import InvoiceDocument from "@/app/components/InvoiceDocument";
import BrandLogoLink from "@/app/components/BrandLogoLink";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Your invoice from AI chat",
  robots: { index: false, follow: false },
};

function formatExpiry(date: Date) {
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
}

/** Preview of an invoice made from an AI chat, with download and save. */
export default async function GuestDraftPage({ params }: PageProps) {
  const { id } = await params;
  const [record, session] = await Promise.all([
    getGuestDraft(id),
    auth.api.getSession({ headers: await headers() }),
  ]);

  if (!record) {
    return (
      <Shell>
        <div className="mx-auto max-w-md py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900">This invoice link has expired</h1>
          <p className="mt-2 text-sm text-gray-600">
            Invoices made in an AI chat without an account last 24 hours, then they are
            deleted. Ask your AI chat to make it again, or make one here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/#try-it" className="btn-primary">
              Make an invoice
            </Link>
            <Link href="/signup" className="btn-secondary">
              Create free account
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  const { invoice, business } = guestDraftDisplay(record.draft);
  const claimPath = `/claim?guest=${encodeURIComponent(record.id)}`;
  const saveHref = session?.user
    ? claimPath
    : `/signup?next=${encodeURIComponent(claimPath)}`;
  const savedByMe =
    record.claimedInvoiceId && record.claimedByUserId === session?.user?.id;
  const missingBusiness = !business.businessName;

  return (
    <Shell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-gray-500">
            Made in AI chat
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            {invoice.invoiceName || invoice.invoiceNumber}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {invoice.invoiceNumber} · {invoice.customerName}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`/api/draft/${record.id}/pdf`} className="btn-secondary">
            Download PDF
          </a>
          {savedByMe ? (
            <Link href={`/invoice/${record.claimedInvoiceId}`} className="btn-primary">
              Open saved invoice
            </Link>
          ) : record.claimedInvoiceId ? null : (
            <Link href={saveHref} className="btn-primary">
              Save to my account
            </Link>
          )}
        </div>
      </div>

      {record.claimedInvoiceId ? (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          {savedByMe
            ? "This invoice is saved to your account. It no longer expires there."
            : "This invoice has already been saved to an Invoice Engine account."}
        </div>
      ) : (
        <div
          role="status"
          className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <p className="font-medium">Not saved yet. This link expires on {formatExpiry(record.expiresAt)} UTC.</p>
          <p className="mt-1">
            Save it to a free account to keep it, edit it, share it with your client and
            make unlimited invoices.
          </p>
        </div>
      )}

      {missingBusiness && !record.claimedInvoiceId ? (
        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
          Your business name and address are not on this invoice. Add them in your AI chat,
          or save it and fill them in under Settings.
        </div>
      ) : null}

      <InvoiceDocument invoice={invoice} business={business} />

      <p className="mt-6 text-center text-sm text-gray-500">
        Made in an AI chat.{" "}
        <Link href="/connect" className="font-medium text-brand underline underline-offset-2">
          Use Invoice Engine with your AI tools like ChatGPT, Claude
        </Link>
      </p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogoLink />
        </div>
      </header>
      <main className="page-shell">{children}</main>
    </>
  );
}
