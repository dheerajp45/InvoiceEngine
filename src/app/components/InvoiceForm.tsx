"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  CreateInvoiceInput,
  InvoiceActionResult,
} from "../../../lib/invoice-service";
import InvoiceItemForm, {
  itemNameInputId,
  newRowKey,
  UNIT_LIST_ID,
} from "@/app/components/InvoiceItemForm";
import Link from "next/link";
import { rememberUnits, uniqueUnits, useRecentUnits } from "../../../lib/recent-units";
import InvoiceDocument, {
  formatCurrency,
  type BusinessDisplayData,
} from "@/app/components/InvoiceDocument";
import { calculateInvoiceTotals } from "../../../lib/invoice";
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
  // Last removed row, so a slip of the finger can be undone.
  const [removed, setRemoved] = useState<{
    item: Item;
    key: number;
    index: number;
  } | null>(null);
  // Row whose name field should take focus after the next render.
  const focusRowRef = useRef<number | null>(null);
  const setFocusRow = (index: number) => {
    focusRowRef.current = index;
  };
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

  // Runs after every render; only acts when a row asked for focus.
  useEffect(() => {
    if (focusRowRef.current === null) return;
    document.getElementById(itemNameInputId(focusRowRef.current))?.focus();
    focusRowRef.current = null;
  });

  // The undo offer stays for 10 seconds.
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 10_000);
    return () => clearTimeout(timer);
  }, [removed]);

  function insertItem(at: number, item: Item, key = newRowKey()) {
    setItems((prev) => [...prev.slice(0, at), item, ...prev.slice(at)]);
    setItemKeys((prev) => [...prev.slice(0, at), key, ...prev.slice(at)]);
  }

  function addItem() {
    insertItem(items.length, { ...EMPTY_ITEM });
    setFocusRow(items.length);
  }

  function duplicateItem(index: number) {
    insertItem(index + 1, { ...items[index] });
    setFocusRow(index + 1);
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const swap = <T,>(list: T[]) => {
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    };
    setItems(swap);
    setItemKeys(swap);
  }

  function removeItem(index: number) {
    if (items.length <= 1) return;
    setRemoved({ item: items[index], key: itemKeys[index] ?? newRowKey(), index });
    setItems((prev) => prev.filter((_, i) => i !== index));
    setItemKeys((prev) => prev.filter((_, i) => i !== index));
  }

  function undoRemove() {
    if (!removed) return;
    const at = Math.min(removed.index, items.length);
    insertItem(at, removed.item, removed.key);
    setRemoved(null);
    setFocusRow(at);
  }

  function onItemEnter(index: number) {
    if (index < items.length - 1) {
      setFocusRow(index + 1);
    } else {
      addItem();
    }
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
  const totals = calculateInvoiceTotals({
    items: items.map((item) => ({
      quantity: item.quantity || 0,
      price: item.price || 0,
    })),
    tax: taxValue,
    discount: discountValue,
    currency,
  });
  const money = (amount: number) =>
    formatCurrency(amount, currency, business.numberLocale);

  // The React Compiler memoizes this; no useMemo needed.
  const previewInvoice = {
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
  };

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

  const businessName = business.businessName?.trim();

  const formFields = (
    <form id="invoice-form" onSubmit={onSubmit} className="space-y-5">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <section className="card p-4 sm:p-6" aria-labelledby="from-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="from-heading" className="text-lg font-semibold tracking-tight text-gray-900">
            From you
          </h2>
          <p className="text-sm text-gray-600">
            {businessName ? (
              <>
                <span className="font-medium text-gray-900">{businessName}</span>
                {" · "}
              </>
            ) : null}
            <Link
              href="/settings"
              className="inline-flex min-h-11 items-center font-medium text-brand-strong underline-offset-4 hover:underline sm:min-h-0"
            >
              {businessName ? "Edit in Settings" : "Add your business name"}
            </Link>
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="invoiceName">
              Invoice title
            </label>
            <input
              id="invoiceName"
              className="input"
              type="text"
              value={invoiceName}
              onChange={(e) => setInvoiceName(e.target.value)}
              placeholder="e.g. Website redesign, March"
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
        </div>
      </section>

      <section className="card p-4 sm:p-6" aria-labelledby="billto-heading">
        <h2 id="billto-heading" className="section-title">
          Bill to
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="customerName">
              Client name
            </label>
            <input
              id="customerName"
              className="input"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Client or company name"
              autoComplete="organization"
              required
              disabled={saving}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="customerEmail">
              Client email{" "}
              <span className="font-normal text-gray-500">(for sending)</span>
            </label>
            <input
              id="customerEmail"
              className="input"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="client@company.com"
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

      <section className="card p-4 sm:p-6" aria-labelledby="items-heading">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id="items-heading" className="text-lg font-semibold tracking-tight text-gray-900">
            Items
          </h2>
          <div className="w-40">
            <label className="sr-only" htmlFor="invoiceCurrency">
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
        <p className="mb-4 mt-2 text-sm text-gray-600">
          Quantity × price for <span className="font-medium">one</span> unit,
          e.g. 3 hrs × 40. Any unit works, or leave it blank for a flat fee.
          Press Enter to go to the next item.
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
              count={items.length}
              canRemove={items.length > 1}
              currency={currency}
              numberLocale={business.numberLocale}
              disabled={saving}
              handleItemChange={handleItemChange}
              onRemove={removeItem}
              onDuplicate={duplicateItem}
              onMove={moveItem}
              onEnter={onItemEnter}
            />
          ))}
        </div>

        <div role="status" aria-live="polite">
          {removed ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700">
              <span className="min-w-0 truncate">
                Removed &ldquo;{removed.item.name.trim() || "item"}&rdquo;
              </span>
              <button
                type="button"
                onClick={undoRemove}
                className="inline-flex min-h-11 shrink-0 items-center font-medium text-brand-strong underline-offset-4 hover:underline sm:min-h-9"
              >
                Undo
              </button>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="btn-secondary mt-4 min-h-11 w-full sm:w-auto"
          disabled={saving}
        >
          + Add item
        </button>

        <dl className="mt-5 space-y-1.5 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between gap-4 text-gray-600">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{money(totals.subtotal)}</dd>
          </div>
          {taxValue ? (
            <div className="flex justify-between gap-4 text-gray-600">
              <dt>Tax ({taxValue}%)</dt>
              <dd className="tabular-nums">{money(totals.taxAmount)}</dd>
            </div>
          ) : null}
          {discountValue ? (
            <div className="flex justify-between gap-4 text-gray-600">
              <dt>Discount ({discountValue}%)</dt>
              <dd className="tabular-nums">-{money(totals.discountAmount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4 pt-1 text-base font-semibold text-gray-900">
            <dt>Total due</dt>
            <dd className="tabular-nums">{money(totals.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="card p-4 sm:p-6" aria-labelledby="charges-heading">
        <h2 id="charges-heading" className="section-title">
          Tax, discount &amp; note
        </h2>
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
              Note for your client{" "}
              <span className="font-normal text-gray-500">(optional)</span>
            </label>
            <textarea
              id="note"
              className="input min-h-20 resize-y"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Payment terms, bank details, thank-you message"
              aria-describedby="noteHint"
              disabled={saving}
            />
            <p id="noteHint" className="mt-1 text-xs text-gray-500">
              Shown on the invoice and the PDF.
            </p>
          </div>
        </div>
      </section>

      {/* Phones and tablets: sticky so Save and Preview are always reachable.
          Desktop uses the buttons under the live preview instead. */}
      <div className="sticky bottom-0 z-10 -mx-4 flex gap-2 border-t border-gray-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:-mx-6 sm:px-6 lg:hidden">
        {cancelHref ? (
          <button
            type="button"
            className="btn-secondary min-h-11 flex-1 whitespace-nowrap px-3 sm:px-5"
            onClick={() => router.push(cancelHref)}
            disabled={saving}
          >
            Cancel
          </button>
        ) : null}
        <button
          ref={previewButtonRef}
          type="button"
          className="btn-secondary min-h-11 flex-1 whitespace-nowrap px-3 sm:px-5"
          onClick={() => setShowMobilePreview(true)}
        >
          Preview
        </button>
        <button
          type="submit"
          className="btn-primary min-h-11 flex-1 whitespace-nowrap px-3 sm:px-5"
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
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Live preview{" "}
            <span className="font-normal normal-case tracking-normal">
              · exactly what your client gets
            </span>
          </p>
          <div className="max-h-[calc(100vh-11rem)] overflow-auto rounded-xl border border-gray-200 bg-gray-50 p-2">
            <InvoiceDocument invoice={previewInvoice} business={business} />
          </div>
          <div className="mt-4 flex items-center justify-end gap-2">
            {cancelHref ? (
              <button
                type="button"
                className="btn-secondary min-h-11"
                onClick={() => router.push(cancelHref)}
                disabled={saving}
              >
                Cancel
              </button>
            ) : null}
            <button
              type="submit"
              form="invoice-form"
              className="btn-primary min-h-11"
              disabled={saving}
            >
              {saving ? "Saving..." : submitLabel}
            </button>
          </div>
          <p className="mt-2 text-right text-xs text-gray-500">
            Private until you share the link or email it.
          </p>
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
