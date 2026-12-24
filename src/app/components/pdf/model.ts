import {
  formatDisplayDate,
  formatPdfCurrency,
  resolveInvoiceCurrency,
  type BusinessDisplayData,
  type InvoiceDisplayData,
} from "@/app/components/InvoiceDocument";
import {
  calculateInvoiceTotals,
  calculateLineTotal,
  formatQuantity,
} from "../../../../lib/invoice";

export type PdfRow = {
  name: string;
  quantity: string;
  unit: string;
  price: string;
  total: string;
};

/** Everything a PDF template prints, already formatted. */
export type PdfModel = {
  title: string;
  invoiceTitle: string | null;
  invoiceNumber: string;
  date: string;
  currency: string;
  business: {
    name: string | null;
    address: string | null;
    taxInfo: string | null;
  };
  customer: {
    name: string;
    email: string | null;
    phone: string | null;
  };
  rows: PdfRow[];
  subtotal: string;
  tax: { rate: number; amount: string } | null;
  discount: { rate: number; amount: string } | null;
  showSubtotal: boolean;
  total: string;
  note: string | null;
  shareUrl: string | null;
};

export function buildPdfModel(
  invoice: InvoiceDisplayData,
  business: BusinessDisplayData | null | undefined,
  shareUrl: string | null | undefined
): PdfModel {
  const currency = resolveInvoiceCurrency(invoice, business);
  const numberLocale = business?.numberLocale;
  const money = (amount: number) =>
    formatPdfCurrency(amount, currency, numberLocale);
  const totals = calculateInvoiceTotals({ ...invoice, currency });
  const businessName = business?.businessName?.trim() || null;
  const invoiceTitle = invoice.invoiceName?.trim() || null;

  return {
    title: businessName || invoiceTitle || "Invoice",
    invoiceTitle,
    invoiceNumber: invoice.invoiceNumber,
    date: formatDisplayDate(invoice.invoiceDate),
    currency,
    business: {
      name: businessName,
      address: business?.address?.trim() || null,
      taxInfo: business?.taxInfo?.trim() || null,
    },
    customer: {
      name: invoice.customerName,
      email: invoice.customerEmail || null,
      phone: invoice.customerPhone || null,
    },
    rows: invoice.items.map((item) => ({
      name: item.name || "—",
      quantity: formatQuantity(item.quantity),
      unit: item.unit ?? "",
      price: money(item.price),
      total: money(calculateLineTotal(item, currency)),
    })),
    subtotal: money(totals.subtotal),
    tax: invoice.tax ? { rate: invoice.tax, amount: money(totals.taxAmount) } : null,
    discount: invoice.discount
      ? { rate: invoice.discount, amount: money(totals.discountAmount) }
      : null,
    showSubtotal: Boolean(invoice.tax) || Boolean(invoice.discount),
    total: money(totals.total),
    note: invoice.note?.trim() || null,
    shareUrl: shareUrl || null,
  };
}

/** "Page 2 of 3", for the fixed footer. */
export function pageLabel({
  pageNumber,
  totalPages,
}: {
  pageNumber: number;
  totalPages: number;
}) {
  return `Page ${pageNumber} of ${totalPages}`;
}
