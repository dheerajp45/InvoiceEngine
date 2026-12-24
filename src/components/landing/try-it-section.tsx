"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSignedIn } from "./auth-aware-cta";
import InvoiceItemForm, { newRowKey, UNIT_LIST_ID } from "@/app/components/InvoiceItemForm";
import InvoiceDocument from "@/app/components/InvoiceDocument";
import CurrencySelect from "@/app/components/CurrencySelect";
import { UNIT_SUGGESTIONS, type Item } from "@/app/types/invoice";
import { todayInputDate } from "../../../lib/invoice";
import { currencyFromLanguages, normalizeCurrency } from "../../../lib/money";
import { uniqueUnits, useHydrated, useRecentUnits } from "../../../lib/recent-units";
import {
  clearDraft,
  draftProblem,
  loadDraft,
  saveDraft,
  type DraftAction,
  type TryDraft,
} from "../../../lib/try-draft";

const EMPTY_ITEM: Item = { name: "", quantity: 1, unit: "", price: 0 };

function emptyDraft(): TryDraft {
  return {
    version: 1,
    business: { businessName: "", address: "", taxInfo: "" },
    invoice: {
      invoiceName: "",
      invoiceNumber: "INV-0001",
      invoiceDate: "",
      customerName: "",
      customerEmail: "",
      tax: 0,
      discount: 0,
      note: "",
      currency: "USD",
      items: [{ ...EMPTY_ITEM }],
    },
  };
}

/** JSON turns NaN (a field cleared mid-typing) into null; bring it back to a number. */
function restoreItems(items: Item[]): Item[] {
  const restored = (items ?? []).map((item) => ({
    name: String(item.name ?? ""),
    quantity: Number(item.quantity ?? 0),
    unit: String(item.unit ?? ""),
    price: Number(item.price ?? 0),
  }));
  return restored.length > 0 ? restored : [{ ...EMPTY_ITEM }];
}

function percentText(value: number) {
  return value ? String(value) : "";
}

function parsePercent(value: string): number {
  const n = Number(value);
  return value.trim() === "" || !Number.isFinite(n) ? 0 : n;
}

/** A ready-made starting point: line items, note, tax and discount. */
export type TryTemplate = {
  name: string;
  invoiceName: string;
  tax: number;
  discount: number;
  note: string;
  items: Item[];
};

/** True once someone has typed anything they would mind losing. */
function hasContent({ business, invoice }: TryDraft) {
  return Boolean(
    business.businessName.trim() ||
      invoice.customerName.trim() ||
      invoice.note.trim() ||
      invoice.items?.some((item) => item.name?.trim())
  );
}

function withTemplate(draft: TryDraft, template: TryTemplate): TryDraft {
  return {
    ...draft,
    invoice: {
      ...draft.invoice,
      invoiceName: template.invoiceName,
      tax: template.tax,
      discount: template.discount,
      note: template.note,
      items: template.items.map((item) => ({ ...item })),
    },
  };
}

/**
 * Saved draft from this browser, or a fresh one with today's date and a likely
 * currency. A template only fills an empty draft, never someone's own invoice.
 */
function initialState(template?: TryTemplate) {
  const saved = loadDraft();
  if (saved && (!template || hasContent(saved))) {
    const { pendingAction: _ignored, ...rest } = saved;
    void _ignored;
    return {
      draft: {
        ...rest,
        invoice: {
          ...rest.invoice,
          currency: normalizeCurrency(rest.invoice.currency),
          invoiceDate: rest.invoice.invoiceDate || todayInputDate(),
          items: restoreItems(rest.invoice.items),
        },
      } satisfies TryDraft,
      tax: percentText(rest.invoice.tax),
      discount: percentText(rest.invoice.discount),
    };
  }
  const draft = emptyDraft();
  draft.invoice.invoiceDate = todayInputDate();
  draft.invoice.currency = currencyFromLanguages(
    navigator.languages ?? [navigator.language]
  );
  if (template) {
    return {
      draft: withTemplate(draft, template),
      tax: percentText(template.tax),
      discount: percentText(template.discount),
    };
  }
  return { draft, tax: "", discount: "" };
}

const ACCOUNT_ACTIONS: { action: DraftAction; label: string }[] = [
  { action: "save", label: "Save to my account" },
  { action: "share", label: "Copy a share link" },
  { action: "email", label: "Email it to my client" },
];

/**
 * No-signup invoice maker, on the landing page, the generator pages and the
 * template pages (which pass a template to start from). Download works right here;
 * saving, sharing and emailing go through sign-up and carry the draft along.
 * The page is static HTML, so the editor mounts after hydration, when the
 * saved draft in this browser can be read.
 */
export function TryItSection({
  heading = "Try it now. No signup.",
  description = "Fill it in and download the PDF. Want to save it, share a link or email your client? Make a free account and this invoice comes with you, nothing to type again.",
  template,
}: {
  heading?: string;
  description?: string;
  template?: TryTemplate;
}) {
  const hydrated = useHydrated();

  return (
    <section
      id="try-it"
      aria-labelledby="try-it-heading"
      className="scroll-mt-20 border-y border-gray-200 bg-gray-50/80"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2
            id="try-it-heading"
            className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
          >
            {heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-gray-600">
            {description}
          </p>
        </div>

        {hydrated ? (
          <TryItEditor template={template} />
        ) : (
          // Same height as the editor it is replaced by (about 2,800px on
          // phones, 1,570px on desktop), so the page doesn't jump on load.
          <div
            role="status"
            className="mt-10 flex min-h-[175rem] items-start justify-center rounded-xl border border-dashed border-gray-200 pt-16 text-sm text-gray-500 lg:min-h-[98rem]"
          >
            Loading invoice editor…
          </div>
        )}
      </div>
    </section>
  );
}

function TryItEditor({ template }: { template?: TryTemplate }) {
  const router = useRouter();
  const signedIn = useSignedIn();
  const [initial] = useState(() => initialState(template));
  const [draft, setDraft] = useState<TryDraft>(initial.draft);
  const [tax, setTax] = useState(initial.tax);
  const [discount, setDiscount] = useState(initial.discount);
  const [busy, setBusy] = useState<"pdf" | DraftAction | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const recentUnits = useRecentUnits();
  // Stable React keys for item rows (removing a middle row keeps focus right).
  const [itemKeys, setItemKeys] = useState<number[]>(() =>
    initial.draft.invoice.items.map(() => newRowKey())
  );

  const current: TryDraft = useMemo(
    () => ({
      ...draft,
      invoice: {
        ...draft.invoice,
        tax: parsePercent(tax),
        discount: parsePercent(discount),
      },
    }),
    [draft, tax, discount]
  );

  // Keep the draft on this device once the visitor changes something. Just
  // opening a page never stores anything, so a template does not follow them.
  const touched = useRef(false);
  useEffect(() => {
    const unchanged =
      draft === initial.draft &&
      tax === initial.tax &&
      discount === initial.discount;
    if (unchanged && !touched.current) return;
    touched.current = true;
    saveDraft(current);
  }, [current, draft, tax, discount, initial]);

  const { business, invoice } = current;

  function setBusiness(field: keyof TryDraft["business"], value: string) {
    setDraft((prev) => ({ ...prev, business: { ...prev.business, [field]: value } }));
  }

  function setInvoice<K extends keyof TryDraft["invoice"]>(
    field: K,
    value: TryDraft["invoice"][K]
  ) {
    setDraft((prev) => ({ ...prev, invoice: { ...prev.invoice, [field]: value } }));
  }

  function handleItemChange(index: number, field: keyof Item, value: string | number) {
    setDraft((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        items: prev.invoice.items.map((item, i) =>
          i === index ? { ...item, [field]: value } : item
        ),
      },
    }));
  }

  function addItem() {
    setInvoice("items", [...draft.invoice.items, { ...EMPTY_ITEM }]);
    setItemKeys((prev) => [...prev, newRowKey()]);
  }

  function removeItem(index: number) {
    if (draft.invoice.items.length <= 1) return;
    setInvoice(
      "items",
      draft.invoice.items.filter((_, i) => i !== index)
    );
    setItemKeys((prev) => prev.filter((_, i) => i !== index));
  }

  function loadTemplate() {
    if (!template) return;
    if (
      draft !== initial.draft &&
      hasContent(current) &&
      !window.confirm("Replace the items and note you have with the example?")
    ) {
      return;
    }
    const next = withTemplate(draft, template);
    setDraft(next);
    setItemKeys(next.invoice.items.map(() => newRowKey()));
    setTax(percentText(template.tax));
    setDiscount(percentText(template.discount));
    setProblem(null);
  }

  function resetDraft() {
    clearDraft();
    const fresh = emptyDraft();
    fresh.invoice.invoiceDate = todayInputDate();
    fresh.invoice.currency = invoice.currency;
    setDraft(fresh);
    setItemKeys(fresh.invoice.items.map(() => newRowKey()));
    setTax("");
    setDiscount("");
    setProblem(null);
  }

  const unitSuggestions = useMemo(
    () =>
      uniqueUnits([
        ...recentUnits,
        ...invoice.items.map((item) => item.unit ?? ""),
        ...UNIT_SUGGESTIONS,
      ]),
    [recentUnits, invoice.items]
  );

  const businessDisplay = useMemo(
    () => ({
      businessName: business.businessName.trim() || "Your business",
      address: business.address,
      taxInfo: business.taxInfo,
      currency: invoice.currency,
    }),
    [business, invoice.currency]
  );

  const previewInvoice = useMemo(
    () => ({
      invoiceName: invoice.invoiceName.trim() || "Invoice",
      invoiceNumber: invoice.invoiceNumber.trim() || "INV-0001",
      invoiceDate: invoice.invoiceDate,
      customerName: invoice.customerName.trim() || "Client name",
      customerEmail: invoice.customerEmail,
      tax: invoice.tax,
      discount: invoice.discount,
      note: invoice.note,
      currency: invoice.currency,
      items: invoice.items.map((item) => ({
        name: item.name || "Item",
        quantity: Number.isFinite(item.quantity) ? item.quantity : 0,
        unit: item.unit ?? "",
        price: Number.isFinite(item.price) ? item.price : 0,
      })),
    }),
    [invoice]
  );

  async function downloadPdf() {
    const issue = draftProblem(current);
    setProblem(issue);
    if (issue) return;

    setBusy("pdf");
    try {
      const [{ pdf }, { InvoicePDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/app/components/InvoicePDF"),
      ]);
      const blob = await pdf(
        <InvoicePDF
          invoice={previewInvoice}
          business={{
            ...businessDisplay,
            businessName: business.businessName.trim() || null,
          }}
        />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice-${previewInvoice.invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, "-")}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setProblem("The PDF could not be made. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  function continueWithAccount(action: DraftAction) {
    const issue = draftProblem(current);
    setProblem(issue);
    if (issue) return;
    setBusy(action);
    saveDraft({ ...current, pendingAction: action });
    // Logged in already: save straight away. Otherwise log in (most people
    // who click this have an account); the page links to sign up too.
    router.push(signedIn ? "/claim" : "/signin?next=/claim");
  }

  const disabled = busy !== null;

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="min-w-0 space-y-5">
        <fieldset className="card p-4 sm:p-6">
          <legend className="sr-only">Your business</legend>
          <h3 className="section-title">From</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="try-business">
                Your business or name
              </label>
              <input
                id="try-business"
                className="input"
                value={business.businessName}
                onChange={(e) => setBusiness("businessName", e.target.value)}
                placeholder="Harbor & Co."
                autoComplete="organization"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="try-address">
                Address <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input
                id="try-address"
                className="input"
                value={business.address}
                onChange={(e) => setBusiness("address", e.target.value)}
                placeholder="Street, city, country"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="try-taxid">
                Tax ID <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input
                id="try-taxid"
                className="input"
                value={business.taxInfo}
                onChange={(e) => setBusiness("taxInfo", e.target.value)}
                placeholder="e.g. VAT or GST number"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="card p-4 sm:p-6">
          <legend className="sr-only">Client and invoice</legend>
          <h3 className="section-title">Bill to</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="try-customer">
                Client name
              </label>
              <input
                id="try-customer"
                className="input"
                value={invoice.customerName}
                onChange={(e) => setInvoice("customerName", e.target.value)}
                placeholder="Bright Lane Café"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="try-customer-email">
                Client email <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input
                id="try-customer-email"
                className="input"
                type="email"
                value={invoice.customerEmail}
                onChange={(e) => setInvoice("customerEmail", e.target.value)}
                placeholder="client@email.com"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="try-number">
                Invoice number
              </label>
              <input
                id="try-number"
                className="input"
                value={invoice.invoiceNumber}
                onChange={(e) => setInvoice("invoiceNumber", e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="try-date">
                Date
              </label>
              <input
                id="try-date"
                className="input"
                type="date"
                value={invoice.invoiceDate}
                onChange={(e) => setInvoice("invoiceDate", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="try-currency">
                Currency
              </label>
              <CurrencySelect
                id="try-currency"
                value={invoice.currency}
                onChange={(code) => setInvoice("currency", code)}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="card p-4 sm:p-6">
          <legend className="sr-only">Items</legend>
          <h3 className="section-title">Items</h3>
          <p className="mb-3 text-sm text-gray-600">
            Quantity and the price for one unit, e.g. 3 hrs × 40. Any unit,
            or leave it blank for a flat fee.
          </p>
          <datalist id={UNIT_LIST_ID}>
            {unitSuggestions.map((unit) => (
              <option key={unit} value={unit} />
            ))}
          </datalist>
          <div className="space-y-3">
            {invoice.items.map((item, index) => (
              <InvoiceItemForm
                key={itemKeys[index] ?? `extra-${index}`}
                item={item}
                index={index}
                canRemove={invoice.items.length > 1}
                currency={invoice.currency}
                handleItemChange={handleItemChange}
                onRemove={removeItem}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={addItem}
            className="btn-secondary mt-4 w-full sm:w-auto"
          >
            + Add item
          </button>

          <div className="mt-5 grid gap-4 border-t border-gray-200 pt-5 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="try-tax">
                Tax (%)
              </label>
              <input
                id="try-tax"
                className="input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="try-discount">
                Discount (%)
              </label>
              <input
                id="try-discount"
                className="input"
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="any"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="try-note">
                Note <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <textarea
                id="try-note"
                className="input min-h-16 resize-y"
                rows={2}
                value={invoice.note}
                onChange={(e) => setInvoice("note", e.target.value)}
                placeholder="Payment terms, bank details or a thank-you"
              />
            </div>
          </div>
        </fieldset>
      </div>

      <div className="min-w-0 space-y-4 lg:sticky lg:top-6">
        <div>
          <p className="mb-2 text-sm font-medium text-gray-600">Preview</p>
          <div className="max-h-[34rem] overflow-auto rounded-xl border border-gray-200 bg-white p-2 lg:max-h-[calc(100vh-22rem)]">
            <InvoiceDocument invoice={previewInvoice} business={businessDisplay} />
          </div>
        </div>

        <div className="card p-4 sm:p-5">
          {problem ? (
            <p
              role="alert"
              className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {problem}
            </p>
          ) : null}

          <button
            type="button"
            onClick={downloadPdf}
            disabled={disabled}
            className="btn-primary w-full"
          >
            {busy === "pdf" ? "Making your PDF..." : "Download PDF"}
          </button>

          <p className="mt-4 text-sm font-medium text-gray-900">
            With a free account
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {ACCOUNT_ACTIONS.map(({ action, label }) => (
              <button
                key={action}
                type="button"
                onClick={() => continueWithAccount(action)}
                disabled={disabled}
                className="btn-secondary w-full px-3 text-center"
              >
                {busy === action ? "One moment..." : label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-500">
            Your draft is kept on this device, so you can come back to it.
            Signing up saves it to your account exactly as it is.{" "}
            <button
              type="button"
              onClick={resetDraft}
              className="font-medium text-gray-700 underline underline-offset-2 hover:text-gray-900"
            >
              Start over
            </button>
            {template ? (
              <>
                {" or "}
                <button
                  type="button"
                  onClick={loadTemplate}
                  className="font-medium text-gray-700 underline underline-offset-2 hover:text-gray-900"
                >
                  load the {template.name} example
                </button>
              </>
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}
