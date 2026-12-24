import Link from "next/link";
import { redirect } from "next/navigation";
import { deleteInvoice, duplicateInvoice } from "@/app/actions/invoice";
import {
  formatCurrency,
  formatDisplayDate,
} from "@/app/components/InvoiceDocument";
import { InvoiceRowMenu, RowCopyLink } from "./invoice-row-menu";
import { DownloadIcon, rowButton } from "./row-icons";
import { MadeVia } from "@/app/components/MadeVia";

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
  /** Invoice.createdVia: "ai_chat" (made by a connected AI app) or "web". */
  createdVia: string;
  /** Name of the AI app that made it (OAuth client name), when createdVia is "ai_chat". */
  aiClientName: string | null;
  /** e.g. "Logo design · 12 hrs × $40.00 + 2 more" (empty when no items). */
  itemSummary: string;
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

// Desktop: one row per invoice under a table header (Invoice | Date | Amount |
// actions). The title leads, client and number sit under it. Nothing is cut
// off: long titles, names and item lists wrap onto more lines.
const COLUMNS =
  "md:grid md:grid-cols-[minmax(0,1fr)_6.5rem_8.5rem_2.75rem] md:items-start md:gap-x-5 xl:grid-cols-[minmax(0,1fr)_6.5rem_8.5rem_14.5rem]";

/**
 * Invoice list for every screen size. The title opens the invoice. Phones get
 * stacked cards with every action in the "⋯" menu; from xl up (where the side panel
 * leaves room), PDF and Copy link sit on the row as buttons.
 */
export function DashboardInvoiceList({
  invoices,
  numberLocale,
}: DashboardInvoiceListProps) {
  const appUrl = process.env.APP_URL;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div
        className={`hidden rounded-t-xl border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 ${COLUMNS}`}
        aria-hidden="true"
      >
        <span>Invoice</span>
        <span>Date</span>
        <span className="text-right">Amount</span>
        <span />
      </div>

      <ul className="divide-y divide-gray-100">
        {invoices.map((inv) => {
          const amount = formatCurrency(inv.total, inv.currency, numberLocale);
          const date = formatDisplayDate(inv.invoiceDate);
          const label = `${inv.invoiceName}, ${inv.customerName}, ${inv.invoiceNumber}`;

          return (
            <li
              key={inv.id}
              className={`relative flex items-start gap-3 px-4 py-4 transition-colors last:rounded-b-xl hover:bg-gray-50/80 md:px-5 ${COLUMNS}`}
            >
              <div className="min-w-0 flex-1">
                <Link
                  href={`/invoice/${inv.id}`}
                  className="break-words text-base font-semibold leading-snug text-gray-900 after:absolute after:inset-0 after:content-[''] hover:text-brand-strong"
                >
                  {inv.invoiceName || inv.customerName}
                </Link>
                <p className="mt-1 break-words text-sm text-gray-600">
                  <span className="sr-only">Client: </span>
                  {inv.customerName}
                  <span aria-hidden="true" className="px-1.5 text-gray-300">·</span>
                  <span className="sr-only">Number: </span>
                  <span className="whitespace-nowrap tabular-nums">{inv.invoiceNumber}</span>
                  <span className="md:hidden">
                    <span aria-hidden="true" className="px-1.5 text-gray-300">·</span>
                    <span className="whitespace-nowrap">{date}</span>
                  </span>
                </p>
                {inv.itemSummary ? (
                  <p className="mt-1 break-words text-sm text-gray-500">
                    <span className="sr-only">Items: </span>
                    {inv.itemSummary}
                  </p>
                ) : null}
                {inv.createdVia === "ai_chat" ? (
                  <p className="mt-2">
                    <MadeVia
                      via={inv.createdVia}
                      aiClientName={inv.aiClientName}
                      showHand={false}
                      className="text-sm"
                    />
                  </p>
                ) : null}
                <p className="mt-2 text-lg font-semibold tabular-nums text-gray-900 md:hidden">
                  <span className="sr-only">Amount: </span>
                  {amount}
                </p>
              </div>
              <span className="hidden pt-0.5 text-sm tabular-nums text-gray-600 md:block">
                <span className="sr-only">Date: </span>
                {date}
              </span>
              <span className="hidden text-right text-base font-semibold tabular-nums text-gray-900 md:block">
                <span className="sr-only">Amount: </span>
                {amount}
              </span>
              <div className="relative flex shrink-0 items-center justify-end gap-2 md:-mt-1">
                <a
                  href={`/api/invoice/${inv.id}/pdf`}
                  className={`${rowButton} hidden xl:inline-flex`}
                  aria-label={`Download PDF of ${label}`}
                >
                  <DownloadIcon className="size-4 text-gray-500" />
                  PDF
                </a>
                <RowCopyLink
                  publicId={inv.publicId}
                  appUrl={appUrl}
                  label={label}
                />
                <InvoiceRowMenu
                  id={inv.id}
                  publicId={inv.publicId}
                  label={label}
                  appUrl={appUrl}
                  duplicateAction={duplicateInvoiceAction}
                  deleteAction={deleteInvoiceAction}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
