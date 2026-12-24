"use client";

import { useState } from "react";
import { createInvoice } from "@/app/actions/invoice";
import InvoiceForm, { EMPTY_ITEM } from "@/app/components/InvoiceForm";
import type { BusinessDisplayData } from "@/app/components/InvoiceDocument";
import { todayInputDate } from "../../../../lib/invoice";

type CreateInvoiceFormProps = {
  suggestedNumber: string;
  business: BusinessDisplayData;
};

export default function CreateInvoiceForm({
  suggestedNumber,
  business,
}: CreateInvoiceFormProps) {
  // Computed once on the client's first render, in the user's own timezone.
  const [today] = useState(() => todayInputDate());

  return (
    <InvoiceForm
      initialValues={{
        invoiceName: "",
        invoiceNumber: suggestedNumber,
        invoiceDate: today,
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        tax: 0,
        discount: 0,
        note: "",
        items: [{ ...EMPTY_ITEM }],
      }}
      business={business}
      save={createInvoice}
      redirectTo={(id) => `/invoice/${id}`}
      submitLabel="Save invoice"
      numberHint="Auto-filled. You can edit if needed."
    />
  );
}
