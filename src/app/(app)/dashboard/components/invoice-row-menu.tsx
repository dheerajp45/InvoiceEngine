"use client";

import Link from "next/link";
import { useCallback, useId, useRef, useState, useTransition } from "react";
import { useDismiss } from "@/app/components/use-dismiss";

type InvoiceRowMenuProps = {
  id: string;
  publicId: string;
  label: string;
  appUrl?: string;
  duplicateAction: (formData: FormData) => void | Promise<void>;
  deleteAction: (formData: FormData) => void | Promise<void>;
};

const item =
  "flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-60";

/** Per-invoice actions behind a "⋯" button, so rows stay quiet and scannable. */
export function InvoiceRowMenu({
  id,
  publicId,
  label,
  appUrl,
  duplicateAction,
  deleteAction,
}: InvoiceRowMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const menuId = useId();
  const [pending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setConfirmDelete(false);
    setCopied(false);
    setError(null);
  }, []);
  useDismiss(open, close, containerRef, buttonRef);

  function run(action: (formData: FormData) => void | Promise<void>) {
    const formData = new FormData();
    formData.set("id", id);
    setError(null);
    startTransition(async () => {
      try {
        // A successful action redirects; only failures come back here.
        await action(formData);
      } catch {
        setError("That didn't work. Check your connection and try again.");
      }
    });
  }

  async function copyLink() {
    const url = `${appUrl || window.location.origin}/share/${publicId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(close, 1200);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <div ref={containerRef} className="relative z-10">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Actions for ${label}`}
        className="flex size-11 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
      >
        <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden="true">
          <circle cx="4.5" cy="10" r="1.6" />
          <circle cx="10" cy="10" r="1.6" />
          <circle cx="15.5" cy="10" r="1.6" />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          className="absolute right-0 top-full z-30 mt-1 w-52 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg"
        >
          {error ? (
            <p role="alert" className="px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <Link href={`/invoice/${id}/edit`} className={item}>
            Edit
          </Link>
          <button type="button" className={item} disabled={pending} onClick={() => run(duplicateAction)}>
            {pending && !confirmDelete ? "Duplicating..." : "Duplicate"}
          </button>
          <button type="button" className={item} onClick={copyLink}>
            {copied ? "Link copied" : "Copy share link"}
          </button>
          <a href={`/api/invoice/${id}/pdf`} className={item} onClick={close}>
            Download PDF
          </a>
          <div className="my-1 border-t border-gray-100" />
          {confirmDelete ? (
            <button
              type="button"
              className={`${item} font-medium text-red-700 hover:bg-red-50 hover:text-red-800`}
              disabled={pending}
              onClick={() => run(deleteAction)}
              autoFocus
            >
              {pending ? "Deleting..." : "Yes, delete it for good"}
            </button>
          ) : (
            <button
              type="button"
              className={`${item} text-red-700 hover:bg-red-50 hover:text-red-800`}
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
