"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createInvoice } from "@/app/actions/invoice";
import InvoiceItemForm from "@/app/components/InvoiceItemForm";
import InvoiceDocument, {
  type BusinessDisplayData,
} from "@/app/components/InvoiceDocument";
import type { Item } from "@/app/types/invoice";

type CreateInvoiceFormProps = {
  suggestedNumber: string;
  business: BusinessDisplayData;
};

export default function CreateInvoiceForm({
  suggestedNumber,
  business,
}: CreateInvoiceFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const [invoiceName, setInvoiceName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState(suggestedNumber);
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [tax, setTax] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [note, setNote] = useState("");
  const [items, setItems] = useState<Item[]>([
    { name: "", quantity: 1, unit: "pcs", price: 0 },
  ]);

  function addItem() {
    setItems((prev) => [
      ...prev,
      { name: "", quantity: 1, unit: "pcs", price: 0 },
    ]);
  }

  function removeItem(index: number) {
    setItems((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)
    );
  }

  function handleItemChange(
    index: number,
    field: string,
    value: string | number
  ) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  }

  const previewInvoice = useMemo(
    () => ({
      invoiceName: invoiceName || "Untitled invoice",
      invoiceNumber: invoiceNumber || suggestedNumber,
      invoiceDate,
      customerName: customerName || "Customer name",
      customerEmail,
      customerPhone,
      tax,
      discount,
      note,
      items: items.map((item) => ({
        name: item.name || "Item",
        quantity: item.quantity || 0,
        unit: item.unit || "pcs",
        price: item.price || 0,
      })),
    }),
    [
      invoiceName,
      invoiceNumber,
      suggestedNumber,
      invoiceDate,
      customerName,
      customerEmail,
      customerPhone,
      tax,
      discount,
      note,
      items,
    ]
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await createInvoice({
        invoiceName,
        invoiceNumber,
        invoiceDate,
        customerName,
        customerEmail,
        customerPhone,
        items,
        tax,
        discount,
        note,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save invoice");
      setSaving(false);
    }
  }

  const formFields = (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <section className="card">
        <h2 className="section-title">Invoice details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="invoiceName">
              Invoice name
            </label>
            <input
              id="invoiceName"
              className="input"
              type="text"
              value={invoiceName}
              onChange={(e) => setInvoiceName(e.target.value)}
              placeholder="e.g. Website redesign"
              required
              disabled={saving}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="invoiceId">
              Invoice number
            </label>
            <input
              id="invoiceId"
              className="input"
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="Auto-generated"
              disabled={saving}
            />
            <p className="mt-1 text-xs text-gray-500">
              Auto-filled. You can edit if needed.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="invoiceDate">
              Invoice date
            </label>
            <input
              id="invoiceDate"
              className="input"
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              required
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Customer details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="customerName">
              Customer name
            </label>
            <input
              id="customerName"
              className="input"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Client or company name"
              required
              disabled={saving}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="customerEmail">
              Email
            </label>
            <input
              id="customerEmail"
              className="input"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="client@email.com"
              disabled={saving}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="customerPhone">
              Phone
            </label>
            <input
              id="customerPhone"
              className="input"
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Phone number"
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Line items</h2>

        <p className="mb-3 text-sm text-gray-600">
          Set quantity + unit, then price for <span className="font-medium">one</span>{" "}
          unit (e.g. 2 dozen × ₹50 per dozen).
        </p>

        <div className="space-y-3">
          {items.map((item, index) => (
            <InvoiceItemForm
              key={index}
              item={item}
              index={index}
              canRemove={items.length > 1}
              handleItemChange={handleItemChange}
              onRemove={removeItem}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="btn-secondary mt-4"
          disabled={saving}
        >
          + Add item
        </button>
      </section>

      <section className="card">
        <h2 className="section-title">Charges & notes</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="tax">
              Tax on items (%)
            </label>
            <input
              id="tax"
              className="input"
              type="number"
              value={tax}
              onChange={(e) => setTax(Number(e.target.value) || 0)}
              min="0"
              disabled={saving}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="discount">
              Discount (%)
            </label>
            <input
              id="discount"
              className="input"
              type="number"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value) || 0)}
              min="0"
              disabled={saving}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="note">
              Note
            </label>
            <input
              id="note"
              className="input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Payment terms, thank you message, etc."
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className="btn-secondary lg:hidden"
          onClick={() => setShowMobilePreview(true)}
        >
          Preview
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save invoice"}
        </button>
      </div>
    </form>
  );

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div>{formFields}</div>
        <div className="sticky top-6 hidden lg:block">
          <p className="mb-3 text-sm font-medium text-gray-600">Live preview</p>
          <div className="max-h-[80vh] overflow-auto rounded-xl border border-gray-200 bg-gray-50 p-2">
            <InvoiceDocument invoice={previewInvoice} business={business} />
          </div>
        </div>
      </div>

      {showMobilePreview ? (
        <div className="fixed inset-0 z-50 overflow-auto bg-white p-4 lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Preview</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowMobilePreview(false)}
            >
              Back to form
            </button>
          </div>
          <InvoiceDocument invoice={previewInvoice} business={business} />
        </div>
      ) : null}
    </>
  );
}
