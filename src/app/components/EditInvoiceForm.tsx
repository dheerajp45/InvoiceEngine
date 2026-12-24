"use client";

import { updateInvoice } from "@/app/actions/invoice";
import type { CreateInvoiceInput } from "../../../lib/invoice-service";
import InvoiceForm, { EMPTY_ITEM } from "@/app/components/InvoiceForm";
import type { BusinessDisplayData } from "@/app/components/InvoiceDocument";
import type { Item } from "@/app/types/invoice";
import { roundMoney } from "../../../lib/invoice";

type InvoiceItem = {
  name: string;
  quantity: number;
  unit?: string | null;
  price: number;
};

type EditInvoice = {
  invoiceName: string;
  invoiceNumber: string;
  invoiceDate: Date | string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  tax: number;
  discount: number;
  note: string | null;
  currency?: string | null;
  items: InvoiceItem[];
};

type EditInvoiceFormProps = {
  invoice: EditInvoice;
  id: string;
  business: BusinessDisplayData;
};

/** Invoice dates are stored as UTC midnight, so the UTC date is the chosen day. */
function formatDateForInput(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().slice(0, 10);
}

function mapItemsToState(items: InvoiceItem[], currency?: string | null): Item[] {
  if (items.length === 0) {
    return [{ ...EMPTY_ITEM }];
  }
  return items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    unit: item.unit ?? "",
    price: roundMoney(item.price, currency),
  }));
}

export default function EditInvoiceForm({
  invoice,
  id,
  business,
}: EditInvoiceFormProps) {
  return (
    <InvoiceForm
      initialValues={{
        invoiceName: invoice.invoiceName,
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: formatDateForInput(invoice.invoiceDate),
        customerName: invoice.customerName,
        customerEmail: invoice.customerEmail ?? "",
        customerPhone: invoice.customerPhone ?? "",
        tax: invoice.tax,
        discount: invoice.discount,
        note: invoice.note ?? "",
        currency: invoice.currency || business.currency,
        items: mapItemsToState(invoice.items, invoice.currency || business.currency),
      }}
      business={business}
      save={(data: CreateInvoiceInput) => updateInvoice(id, data)}
      redirectTo={(savedId) => `/invoice/${savedId}`}
      submitLabel="Save changes"
      cancelHref={`/invoice/${id}`}
    />
  );
}
