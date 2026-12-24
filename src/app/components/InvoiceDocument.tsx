import {
  calculateInvoiceTotals,
  calculateLineTotal,
  formatQuantity,
  formatQuantityWithUnit,
} from "../../../lib/invoice";
import {
  formatMoney,
  formatMoneyForPdf,
  normalizeCurrency,
} from "../../../lib/money";

export type InvoiceDisplayItem = {
  name: string;
  quantity: number;
  unit?: string | null;
  price: number;
};

export type InvoiceDisplayData = {
  invoiceName: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  tax: number;
  discount: number;
  note?: string | null;
  /** ISO 4217 code; null on older invoices means the business currency. */
  currency?: string | null;
  items: InvoiceDisplayItem[];
};

export type BusinessDisplayData = {
  businessName?: string | null;
  address?: string | null;
  taxInfo?: string | null;
  currency: string;
  /** Number format override such as "de-DE"; null means automatic. */
  numberLocale?: string | null;
  logoUrl?: string | null;
};

/**
 * Money on screen: the format follows the currency (or the business override),
 * never the viewer's browser, so server and browser output match the PDF.
 */
export function formatCurrency(
  amount: number,
  currency?: string | null,
  numberLocale?: string | null
) {
  return formatMoney(amount, currency, numberLocale);
}

/** PDF money: same as the screen, with a code instead of symbols the PDF font lacks. */
export function formatPdfCurrency(
  amount: number,
  currency?: string | null,
  numberLocale?: string | null
) {
  return formatMoneyForPdf(amount, currency, numberLocale);
}

/** The invoice's own currency, else the business currency, else the default. */
export function resolveInvoiceCurrency(
  invoice?: { currency?: string | null } | null,
  business?: { currency?: string | null } | null
) {
  return normalizeCurrency(invoice?.currency || business?.currency);
}

export function hasBusinessDetails(business?: BusinessDisplayData | null) {
  return Boolean(
    business &&
      (business.businessName || business.address || business.taxInfo)
  );
}

export function formatDisplayDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  // Invoice dates are stored as UTC midnight of the chosen day.
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

type InvoiceDocumentProps = {
  invoice: InvoiceDisplayData;
  business?: BusinessDisplayData | null;
};

export default function InvoiceDocument({
  invoice,
  business,
}: InvoiceDocumentProps) {
  const currency = resolveInvoiceCurrency(invoice, business);
  const { subtotal, taxAmount: taxAmt, discountAmount: discountAmt, total } =
    calculateInvoiceTotals({ ...invoice, currency });
  const numberLocale = business?.numberLocale;
  const showBusiness = hasBusinessDetails(business);

  return (
    <article className="card @container overflow-hidden p-0">
      <div className="border-b border-gray-200 bg-gray-50 px-5 py-6 @xl:px-10 @xl:py-8">
        <div className="flex flex-wrap items-start justify-between gap-4 @xl:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-medium uppercase tracking-widest text-gray-500">
              Invoice
            </p>
            <h2 className="mt-1 break-words text-xl font-bold text-gray-900 @xl:text-2xl">
              {invoice.invoiceName || "Untitled invoice"}
            </h2>
          </div>
          <div className="text-sm text-gray-600 @xl:text-right">
            <p>
              <span className="font-medium text-gray-900">Number:</span>{" "}
              {invoice.invoiceNumber}
            </p>
            <p className="mt-1">
              <span className="font-medium text-gray-900">Date:</span>{" "}
              {formatDisplayDate(invoice.invoiceDate)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 px-5 py-6 @xl:grid-cols-2 @xl:gap-8 @xl:px-10 @xl:py-8">
        {showBusiness && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              From
            </h3>
            {business?.businessName && (
              <p className="mt-2 font-medium text-gray-900">
                {business.businessName}
              </p>
            )}
            {business?.address && (
              <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                {business.address}
              </p>
            )}
            {business?.taxInfo && (
              <p className="mt-1 text-sm text-gray-600">{business.taxInfo}</p>
            )}
          </div>
        )}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            Bill to
          </h3>
          <p className="mt-2 break-words font-medium text-gray-900">
            {invoice.customerName}
          </p>
          {invoice.customerEmail && (
            <p className="mt-1 break-all text-sm text-gray-600">
              {invoice.customerEmail}
            </p>
          )}
          {invoice.customerPhone && (
            <p className="text-sm text-gray-600">{invoice.customerPhone}</p>
          )}
        </div>
      </div>

      {/* Phones: one card per line item, no sideways scrolling */}
      <ul className="tabular-nums divide-y divide-gray-100 border-y border-gray-200 px-5 @xl:hidden">
        {invoice.items.map((item, index) => (
          <li key={index} className="py-3">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 break-words font-medium text-gray-900">
                {item.name || "—"}
              </p>
              <p className="shrink-0 font-medium text-gray-900">
                {formatCurrency(calculateLineTotal(item, currency), currency, numberLocale)}
              </p>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {formatQuantityWithUnit(item.quantity, item.unit)} ×{" "}
              {formatCurrency(item.price, currency, numberLocale)}
            </p>
          </li>
        ))}
      </ul>

      <div className="hidden px-6 @xl:block @xl:px-10">
        <table className="w-full text-left text-sm tabular-nums">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
              <th scope="col" className="pb-3 pr-4 font-medium">Item</th>
              <th scope="col" className="pb-3 pr-4 text-right font-medium">Qty</th>
              <th scope="col" className="pb-3 pr-4 text-right font-medium">Unit</th>
              <th scope="col" className="pb-3 pr-4 text-right font-medium">Price</th>
              <th scope="col" className="pb-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={index} className="border-b border-gray-100">
                <td className="break-words py-4 pr-4 font-medium text-gray-900">
                  {item.name || "—"}
                </td>
                <td className="whitespace-nowrap py-4 pr-4 text-right text-gray-600">
                  {formatQuantity(item.quantity)}
                </td>
                <td className="whitespace-nowrap py-4 pr-4 text-right text-gray-600">
                  {item.unit ?? ""}
                </td>
                <td className="whitespace-nowrap py-4 pr-4 text-right text-gray-600">
                  {formatCurrency(item.price, currency, numberLocale)}
                </td>
                <td className="whitespace-nowrap py-4 text-right font-medium text-gray-900">
                  {formatCurrency(calculateLineTotal(item, currency), currency, numberLocale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end px-5 py-6 @xl:px-10 @xl:py-8">
        <div className="w-full max-w-xs space-y-2 text-sm tabular-nums">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal, currency, numberLocale)}</span>
          </div>
          {invoice.tax ? (
            <div className="flex justify-between text-gray-600">
              <span>Tax ({invoice.tax}%)</span>
              <span>{formatCurrency(taxAmt, currency, numberLocale)}</span>
            </div>
          ) : null}
          {invoice.discount ? (
            <div className="flex justify-between text-gray-600">
              <span>Discount ({invoice.discount}%)</span>
              <span>-{formatCurrency(discountAmt, currency, numberLocale)}</span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
            <span>Total</span>
            <span>{formatCurrency(total, currency, numberLocale)}</span>
          </div>
        </div>
      </div>

      {invoice.note && (
        <div className="border-t border-gray-200 bg-gray-50 px-5 py-6 @xl:px-10">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            Note
          </h3>
          <p className="mt-2 whitespace-pre-line break-words text-sm text-gray-600">{invoice.note}</p>
        </div>
      )}
    </article>
  );
}
