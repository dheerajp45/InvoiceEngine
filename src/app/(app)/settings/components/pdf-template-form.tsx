"use client";

import { useState, useTransition } from "react";
import { StatusBanner } from "@/app/components/StatusBanner";
import { savePdfTemplate } from "@/app/actions/pdf-template";
import {
  PDF_TEMPLATES,
  PDF_TEMPLATE_INFO,
  type PdfTemplate,
} from "../../../../../lib/pdf-templates";

/** A tiny drawing of each layout, so the choice is visible at a glance. */
function Thumbnail({ template }: { template: PdfTemplate }) {
  const line = "h-1 rounded-full bg-gray-200";
  if (template === "modern") {
    return (
      <div aria-hidden="true" className="h-28 overflow-hidden rounded-md border border-gray-200 bg-white">
        <div className="flex h-8 items-center justify-between bg-brand px-2">
          <div className="h-1.5 w-10 rounded-full bg-white/90" />
          <div className="h-1.5 w-6 rounded-full bg-white/70" />
        </div>
        <div className="space-y-1.5 p-2">
          <div className="flex justify-between">
            <div className={`${line} w-10`} />
            <div className="h-3 w-12 rounded-sm bg-brand-soft ring-1 ring-brand-line" />
          </div>
          <div className="h-1.5 rounded-sm bg-brand-deep" />
          <div className={line} />
          <div className={line} />
          <div className="ml-auto h-2 w-12 rounded-sm bg-brand" />
        </div>
      </div>
    );
  }
  if (template === "compact") {
    return (
      <div aria-hidden="true" className="h-28 overflow-hidden rounded-md border border-gray-200 bg-white p-2">
        <div className="flex items-end justify-between border-b border-gray-900 pb-1">
          <div className="h-1.5 w-10 rounded-full bg-gray-900" />
          <div className="h-1 w-6 rounded-full bg-gray-900" />
        </div>
        <div className="mt-1.5 grid grid-cols-4 gap-1">
          <div className={line} />
          <div className={line} />
          <div className={line} />
          <div className={line} />
        </div>
        <div className="mt-2 space-y-1">
          <div className="h-px bg-gray-900" />
          <div className={line} />
          <div className={line} />
          <div className={line} />
          <div className={line} />
          <div className="ml-auto mt-1 h-1.5 w-12 border-y border-gray-900" />
        </div>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="h-28 overflow-hidden rounded-md border border-gray-200 bg-white">
      <div className="h-1 bg-brand" />
      <div className="space-y-1.5 p-2">
        <div className="flex justify-between">
          <div className="h-1.5 w-10 rounded-full bg-gray-800" />
          <div className="h-1.5 w-8 rounded-full bg-brand" />
        </div>
        <div className="flex justify-between">
          <div className={`${line} w-8`} />
          <div className="h-3 w-12 rounded-sm bg-brand-soft ring-1 ring-brand-line" />
        </div>
        <div className="h-1.5 rounded-sm bg-brand-soft" />
        <div className={line} />
        <div className={line} />
        <div className="ml-auto h-1.5 w-12 border-t-2 border-brand" />
      </div>
    </div>
  );
}

export default function PdfTemplateForm({ initial }: { initial: PdfTemplate }) {
  const [selected, setSelected] = useState<PdfTemplate>(initial);
  const [saved, setSaved] = useState<PdfTemplate>(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    setMessage(null);
    setError(null);
    startTransition(async () => {
      try {
        const result = await savePdfTemplate(selected);
        if (result.ok) {
          setSaved(selected);
          setMessage(
            `Saved. New PDFs, downloads and emails use ${PDF_TEMPLATE_INFO[selected].label}.`
          );
        } else {
          setError(result.error);
        }
      } catch {
        setError("Couldn't save the PDF style. Try again.");
      }
    });
  }

  return (
    <div className="space-y-4">
      {message ? <StatusBanner variant="success">{message}</StatusBanner> : null}
      {error ? <StatusBanner variant="error">{error}</StatusBanner> : null}

      <fieldset>
        <legend className="sr-only">Invoice PDF style</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {PDF_TEMPLATES.map((template) => {
            const info = PDF_TEMPLATE_INFO[template];
            const checked = selected === template;
            return (
              <label
                key={template}
                className={`flex cursor-pointer flex-col gap-2 rounded-lg border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand ${
                  checked
                    ? "border-brand bg-brand-soft/60"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="pdfTemplate"
                  value={template}
                  checked={checked}
                  onChange={() => setSelected(template)}
                  className="sr-only"
                />
                <Thumbnail template={template} />
                <span className="flex items-center justify-between text-sm font-medium text-gray-900">
                  {info.label}
                  {saved === template ? (
                    <span className="text-xs font-normal text-gray-500">Current</span>
                  ) : null}
                </span>
                <span className="text-xs leading-relaxed text-gray-600">
                  {info.description}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={pending || selected === saved}
          className="btn-primary"
        >
          {pending ? "Saving..." : "Save PDF style"}
        </button>
        <a
          href={`/api/pdf-preview?template=${selected}`}
          target="_blank"
          rel="noopener"
          className="btn-secondary"
        >
          Preview {PDF_TEMPLATE_INFO[selected].label} PDF
        </a>
      </div>
    </div>
  );
}
