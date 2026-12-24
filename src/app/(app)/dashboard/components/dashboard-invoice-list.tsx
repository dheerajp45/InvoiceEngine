import Link from "next/link";
import { redirect } from "next/navigation";
import { deleteInvoice, duplicateInvoice } from "@/app/actions/invoice";
import {
  formatCurrency,
  formatDisplayDate,
} from "@/app/components/InvoiceDocument";
import { InvoiceRowMenu } from "./invoice-row-menu";
import { AiMadeBadge } from "@/app/components/AiMadeBadge";

export type DashboardInvoiceRow = {
  id: string;
  publicId: string;
  invoiceName: string;
  invoiceNumber: string;
  customerName: string;
  invoiceDate: Date;
  total: number;
  /** Resolved invoice currency (invoice override or business default). */
  currency: string;
  /** Made by a connected AI app (createdVia "ai_chat"). */
  madeInAiChat?: boolean;
};

type DashboardInvoiceListProps = {
  invoices: DashboardInvoiceRow[];
  numberLocale?: string | null;
};

async function duplicateInvoiceAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  if (!id) {
    throw new Error("Invoice id is required");
  }

  const newId = await duplicateInvoice(id);
  redirect(`/invoice/${newId}`);
}

async function deleteInvoiceAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  if (!id) {
    throw new Error("Invoice id is required");
  }

  await deleteInvoice(id);
  redirect("/dashboard");
}

const COLUMNS = "md:grid md:grid-cols-[minmax(0,1fr)_8.5rem_7.5rem_9rem_2.75rem] md:items-center md:gap-4";

/**
 * One list for every screen size. The whole row opens the invoice; other
 * actions sit in the row's "⋯" menu.
 */
export function DashboardInvoiceList({
  invoices,
  numberLocale,
}: DashboardInvoiceListProps) {
  const appUrl = process.env.APP_URL;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div
        className={`hidden border-b border-gray-200 px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500 ${COLUMNS}`}
        aria-hidden="true"
      >
        <span>Client</span>
        <span>Number</span>
        <span>Date</span>
        <span className="text-right">Amount</span>
        <span />
      </div>

      <ul className="divide-y divide-gray-100">
        {invoices.map((inv) => {
          const amount = formatCurrency(inv.total, inv.currency, numberLocale);
          const date = formatDisplayDate(inv.invoiceDate);

          return (
            <li
              key={inv.id}
              className={`relative flex items-center gap-3 py-3 pl-4 pr-2 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-gray-50 md:py-3.5 md:pl-5 md:pr-3 ${COLUMNS}`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <Link
                    href={`/invoice/${inv.id}`}
                    className="truncate font-medium text-gray-900 after:absolute after:inset-0 after:content-['']"
                  >
                    {inv.customerName}
                  </Link>
                  <span className="shrink-0 font-medium tabular-nums text-gray-900 md:hidden">
                    {amount}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm text-gray-500">
                  {inv.madeInAiChat ? (
                    <span className="mr-1.5 align-middle">
                      <AiMadeBadge />
                    </span>
                  ) : null}
                  {inv.invoiceName}
                  <span className="md:hidden">
                    {" · "}
                    {inv.invoiceNumber} · {date}
                  </span>
                </p>
              </div>
              <span className="hidden truncate text-sm text-gray-600 md:block">
                <span className="sr-only">Number: </span>
                {inv.invoiceNumber}
              </span>
              <span className="hidden text-sm text-gray-600 md:block">
                <span className="sr-only">Date: </span>
                {date}
              </span>
              <span className="hidden text-right font-medium tabular-nums text-gray-900 md:block">
                <span className="sr-only">Amount: </span>
                {amount}
              </span>
              <InvoiceRowMenu
                id={inv.id}
                publicId={inv.publicId}
                label={`${inv.customerName}, ${inv.invoiceNumber}`}
                appUrl={appUrl}
                duplicateAction={duplicateInvoiceAction}
                deleteAction={deleteInvoiceAction}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
