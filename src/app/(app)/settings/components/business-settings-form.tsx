"use client";

import { FormEvent, useState } from "react";
import { upsertBusinessSettings } from "@/app/actions/business";
import CurrencySelect from "@/app/components/CurrencySelect";
import {
  formatMoney,
  normalizeCurrency,
  NUMBER_FORMATS,
} from "../../../../../lib/money";

type BusinessSettingsFormProps = {
  initial: {
    businessName: string;
    address: string;
    taxInfo: string;
    currency: string;
    numberLocale: string;
  };
};

export default function BusinessSettingsForm({
  initial,
}: BusinessSettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState(() =>
    normalizeCurrency(initial.currency)
  );
  const [numberLocale, setNumberLocale] = useState(initial.numberLocale);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      await upsertBusinessSettings({
        businessName: String(formData.get("businessName") || ""),
        address: String(formData.get("address") || ""),
        taxInfo: String(formData.get("taxInfo") || ""),
        currency,
        numberLocale,
      });
      setMessage("Business settings saved.");
    } catch {
      setError("Failed to save business settings.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {message && (
        <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div>
        <label className="field-label" htmlFor="businessName">
          Business name <span className="text-red-600">*</span>
        </label>
        <input
          id="businessName"
          className="input"
          type="text"
          name="businessName"
          defaultValue={initial.businessName}
          placeholder="Harbor & Co."
          required
        />
      </div>

      <div>
        <label className="field-label" htmlFor="address">
          Address
        </label>
        <textarea
          id="address"
          className="input"
          name="address"
          rows={3}
          defaultValue={initial.address}
          placeholder="Street, city, postcode, country"
        />
      </div>

      <div>
        <label className="field-label" htmlFor="taxInfo">
          Tax ID
        </label>
        <input
          id="taxInfo"
          className="input"
          type="text"
          name="taxInfo"
          defaultValue={initial.taxInfo}
          placeholder="e.g. VAT, GST, ABN or EIN number"
        />
        <p className="mt-1 text-xs text-gray-500">
          Your company tax identifier — shown on invoices. Not the tax
          percentage on line items.
        </p>
      </div>

      <div>
        <label className="field-label" htmlFor="currency">
          Default currency
        </label>
        <CurrencySelect
          id="currency"
          value={currency}
          onChange={setCurrency}
        />
        <p className="mt-1 text-xs text-gray-500">
          Used for new invoices. You can still pick another currency on any
          invoice.
        </p>
      </div>

      <div>
        <label className="field-label" htmlFor="numberLocale">
          Number format
        </label>
        <select
          id="numberLocale"
          className="input"
          value={numberLocale}
          onChange={(e) => setNumberLocale(e.target.value)}
        >
          {NUMBER_FORMATS.map((format) => (
            <option key={format.value} value={format.value}>
              {format.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Example:{" "}
          <span className="font-medium text-gray-900 tabular-nums">
            {formatMoney(1234567.89, currency, numberLocale || null)}
          </span>
        </p>
      </div>

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Saving..." : "Save business settings"}
      </button>
    </form>
  );
}
