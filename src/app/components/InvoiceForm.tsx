"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  CreateInvoiceInput,
  InvoiceActionResult,
} from "../../../lib/invoice-service";
import InvoiceItemForm, { newRowKey, UNIT_LIST_ID } from "@/app/components/InvoiceItemForm";
import { rememberUnits, uniqueUnits, useRecentUnits } from "../../../lib/recent-units";
import InvoiceDocument, {
  type BusinessDisplayData,
} from "@/app/components/InvoiceDocument";
import { UNIT_SUGGESTIONS, type Item } from "@/app/types/invoice";
import CurrencySelect from "@/app/components/CurrencySelect";
import { normalizeCurrency } from "../../../lib/money";

export type InvoiceFormValues = {
  invoiceName: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  tax: number;
  discount: number;
  note: string;
  /** Invoice currency; defaults to the business currency when omitted. */
  currency?: string | null;
  items: Item[];
};

type InvoiceFormProps = {
  initialValues: InvoiceFormValues;
  business: BusinessDisplayData;
  save: (data: CreateInvoiceInput) => Promise<InvoiceActionResult>;
  /** Where to go after a successful save. */
  redirectTo: (id: string) => string;
  submitLabel: string;
  cancelHref?: string;
  numberHint?: string;
};

export const EMPTY_ITEM: Item = { name: "", quantity: 1, unit: "", price: 0 };

/** Parse a percentage text field; empty or invalid counts as 0. */
function parsePercent(value: string): number {
  const n = Number(value);
  return value.trim() === "" || !Number.isFinite(n) ? 0 : n;
}

export default function InvoiceForm({
  initialValues,
  business,
  save,
  redirectTo,
  submitLabel,
  cancelHref,
  numberHint,
}: InvoiceFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const [invoiceName, setInvoiceName] = useState(initialValues.invoiceName);
  const [invoiceNumber, setInvoiceNumber] = useState(initialValues.invoiceNumber);
  const [invoiceDate, setInvoiceDate] = useState(initialValues.invoiceDate);
  const [customerName, setCustomerName] = useState(initialValues.customerName);
  const [customerEmail, setCustomerEmail] = useState(initialValues.customerEmail);
  const [customerPhone, setCustomerPhone] = useState(initialValues.customerPhone);
  // Kept as text so the fields can be cleared while typing.
  const [tax, setTax] = useState(String(initialValues.tax || ""));
  const [discount, setDiscount] = useState(String(initialValues.discount || ""));
  const [note, setNote] = useState(initialValues.note);
  const [currency, setCurrency] = useState(() =>
    normalizeCurrency(initialValues.currency || business.currency)
  );
  const [items, setItems] = useState<Item[]>(
    initialValues.items.length > 0 ? initialValues.items : [{ ...EMPTY_ITEM }]
  );
  // Stable React keys, so removing a middle row keeps focus on the right inputs.
  const [itemKeys, setItemKeys] = useState<number[]>(() =>
    items.map(() => newRowKey())
  );
  const previewButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closePreviewRef = useRef<HTMLButtonElement>(null);

  // Units this person used before come first in the suggestions (browser only).
  const recentUnits = useRecentUnits();
  const unitSuggestions = useMemo(
    () =>
      uniqueUnits([
        ...recentUnits,
        ...items.map((item) => item.unit ?? ""),
        ...UNIT_SUGGESTIONS,
      ]),
    [recentUnits, items]
  );

  // Full-screen mobile preview: lock page scroll, move focus in, keep Tab
  // inside, close on Escape, and hand focus back to the Preview button.
  useEffect(() => {
    if (!showMobilePreview) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const returnTo = previewButtonRef.current;
    closePreviewRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowMobilePreview(false);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      returnTo?.focus();
    };
  }, [showMobilePreview]);

  function addItem() {
    setItems((prev) => [...prev, { ...EMPTY_ITEM }]);
    setItemKeys((prev) => [...prev, newRowKey()]);
  }

  function removeItem(index: number) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
    setItemKeys((prev) => prev.filter((_, i) => i !== index));
  }

  function handleItemChange(
    index: number,
    field: keyof Item,
    value: string | number
  ) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  const taxValue = parsePercent(tax);
  const discountValue = parsePercent(discount);

  const previewInvoice = useMemo(
    () => ({
      invoiceName: invoiceName || "Untitled invoice",
      invoiceNumber: invoiceNumber || initialValues.invoiceNumber || "—",
      invoiceDate,
      customerName: customerName || "Customer name",
      customerEmail,
      customerPhone,
      tax: taxValue,
      discount: discountValue,
      note,
      currency,
      items: items.map((item) => ({
        name: item.name || "Item",
        quantity: item.quantity || 0,
        unit: item.unit ?? "",
        price: item.price || 0,
      })),
    }),
    [
      invoiceName,
      invoiceNumber,
      initialValues.invoiceNumber,
      invoiceDate,
      customerName,
      customerEmail,
      customerPhone,
      taxValue,
      discountValue,
      note,
      currency,
      items,
    ]
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const result = await save({
        invoiceName,
        invoiceNumber,
        invoiceDate,
        customerName,
        customerEmail,
        customerPhone,
        tax: taxValue,
        discount: discountValue,
        note,
        currency,
        items: items.map((item) => ({
          name: item.name,
          unit: item.unit,
          quantity: Number.isFinite(item.quantity) ? item.quantity : 0,
          price: Number.isFinite(item.price) ? item.price : 0,
        })),
      });

      if (!result.ok) {
        setError(result.error);
        setSaving(false);
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }

      rememberUnits(items.map((item) => item.unit));

      // Target pages are dynamic, so push alone loads fresh data. (Calling
      // router.refresh() here would race the navigation and keep us on the form.)
      router.push(redirectTo(result.id));
    } catch {
      setError("Could not save the invoice. Check your connection and try again.");
      setSaving(false);
    }
  }

  const formFields = (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <section className="card p-4 sm:p-6">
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
              aria-describedby={numberHint ? "invoiceIdHint" : undefined}
              disabled={saving}
            />
            {numberHint ? (
              <p id="invoiceIdHint" className="mt-1 text-xs text-gray-500">
                {numberHint}
              </p>
            ) : null}
          </div>
          <div>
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
          <div>
            <label className="field-label" htmlFor="invoiceCurrency">
              Currency
            </label>
            <CurrencySelect
              id="invoiceCurrency"
              value={currency}
              onChange={setCurrency}
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="card p-4 sm:p-6">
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
              Email <span className="font-normal text-gray-500">(optional)</span>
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
              Phone <span className="font-normal text-gray-500">(optional)</span>
            </label>
            <input
              id="customerPhone"
              className="input"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Phone number"
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="card p-4 sm:p-6">
        <h2 className="section-title">Line items</h2>

        <p className="mb-3 text-sm text-gray-600">
          Enter the quantity and the price for{" "}
          <span className="font-medium">one</span> unit, e.g. 3 hrs × 40 per
          hour. Type any unit, or leave it blank for a flat fee.
        </p>

        <datalist id={UNIT_LIST_ID}>
          {unitSuggestions.map((unit) => (
            <option key={unit} value={unit} />
          ))}
        </datalist>

        <div className="space-y-3">
          {items.map((item, index) => (
            <InvoiceItemForm
              key={itemKeys[index] ?? `extra-${index}`}
              item={item}
              index={index}
              canRemove={items.length > 1}
              currency={currency}
              numberLocale={business.numberLocale}
              disabled={saving}
              handleItemChange={handleItemChange}
              onRemove={removeItem}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="btn-secondary mt-4 w-full sm:w-auto"
          disabled={saving}
        >
          + Add item
        </button>
      </section>

      <section className="card p-4 sm:p-6">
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
              inputMode="decimal"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              placeholder="0"
              min="0"
              step="any"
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
              inputMode="decimal"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="0"
              min="0"
              max="100"
              step="any"
              disabled={saving}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="note">
              Note <span className="font-normal text-gray-500">(optional)</span>
            </label>
            <textarea
              id="note"
              className="input min-h-20 resize-y"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Payment terms, thank you message, etc."
              disabled={saving}
            />
          </div>
        </div>
      </section>

      {/* Sticky on phones so Save and Preview are always reachable */}
      <div className="sticky bottom-0 z-10 -mx-4 flex gap-2 border-t border-gray-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:justify-end lg:border-0 lg:bg-transparent lg:p-0 lg:pb-0 lg:backdrop-blur-none">
        {cancelHref ? (
          <button
            type="button"
            className="btn-secondary flex-1 lg:flex-none whitespace-nowrap px-3 sm:px-5"
            onClick={() => router.push(cancelHref)}
            disabled={saving}
          >
            Cancel
          </button>
        ) : null}
        <button
          ref={previewButtonRef}
          type="button"
          className="btn-secondary flex-1 lg:hidden whitespace-nowrap px-3 sm:px-5"
          onClick={() => setShowMobilePreview(true)}
        >
          Preview
        </button>
        <button
          type="submit"
          className="btn-primary flex-1 lg:flex-none whitespace-nowrap px-3 sm:px-5"
          disabled={saving}
        >
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0">{formFields}</div>
        <div className="sticky top-6 hidden min-w-0 lg:block">
          <p className="mb-3 text-sm font-medium text-gray-600">Live preview</p>
          <div className="max-h-[calc(100vh-6rem)] overflow-auto rounded-xl border border-gray-200 bg-gray-50 p-2">
            <InvoiceDocument invoice={previewInvoice} business={business} />
          </div>
        </div>
      </div>

      {showMobilePreview ? (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-50 overflow-y-auto bg-gray-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Invoice preview"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
            <h2 className="text-lg font-semibold text-gray-900">Preview</h2>
            <button
              ref={closePreviewRef}
              type="button"
              className="btn-secondary"
              onClick={() => setShowMobilePreview(false)}
            >
              Back to form
            </button>
          </div>
          <div className="p-3 sm:p-6">
            <InvoiceDocument invoice={previewInvoice} business={business} />
          </div>
        </div>
      ) : null}
    </>
  );
}
