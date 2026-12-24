"use client";

import Link from "next/link";
import { useCallback, useId, useRef, useState, useTransition } from "react";
import { useDismiss } from "@/app/components/use-dismiss";
import { copyToClipboard } from "@/app/components/copy-to-clipboard";
import {
  CheckIcon,
  DownloadIcon,
  DuplicateIcon,
  EditIcon,
  LinkIcon,
  MailIcon,
  TrashIcon,
  rowButton,
} from "./row-icons";

type InvoiceRowMenuProps = {
  id: string;
  publicId: string;
  label: string;
  appUrl?: string;
  duplicateAction: (formData: FormData) => void | Promise<void>;
  deleteAction: (formData: FormData) => void | Promise<void>;
};

const item =
  "flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:bg-gray-100 focus-visible:outline-none disabled:opacity-60 [@media(pointer:fine)]:min-h-10";
const itemIcon = "size-4 text-gray-500";
const dangerItem = `${item} text-red-700 hover:bg-red-50 hover:text-red-800 focus-visible:bg-red-50`;

/**
 * Per-invoice actions behind a "⋯" button: Edit, Duplicate, Email to client,
 * then Delete (asks once more). PDF and Copy link are here too below xl, where
 * the row has no room for them as buttons.
 */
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
    if (await copyToClipboard(url, "Copy this link")) {
      setCopied(true);
      setTimeout(close, 1200);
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
        aria-label={`More actions for ${label}`}
        className={`flex size-11 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [@media(pointer:fine)]:size-9 ${
          open
            ? "border-gray-300 bg-gray-100 text-gray-900"
            : "border-gray-200 bg-white text-gray-600 shadow-xs hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
        }`}
      >
        <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
          <circle cx="4.5" cy="10" r="1.5" />
          <circle cx="10" cy="10" r="1.5" />
          <circle cx="15.5" cy="10" r="1.5" />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          className="absolute right-0 top-full z-30 mt-1.5 w-56 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg"
        >
          {error ? (
            <p role="alert" className="px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <Link href={`/invoice/${id}/edit`} className={item}>
            <EditIcon className={itemIcon} />
            Edit
          </Link>
          <button type="button" className={item} disabled={pending} onClick={() => run(duplicateAction)}>
            <DuplicateIcon className={itemIcon} />
            {pending && !confirmDelete ? "Duplicating..." : "Duplicate"}
          </button>
          <Link href={`/invoice/${id}#send`} className={item}>
            <MailIcon className={itemIcon} />
            Email to client
          </Link>
          {/* Buttons on the row from xl up; in the menu on smaller screens. */}
          <a href={`/api/invoice/${id}/pdf`} className={`${item} xl:hidden`} onClick={close}>
            <DownloadIcon className={itemIcon} />
            Download PDF
          </a>
          <button type="button" className={`${item} xl:hidden`} onClick={copyLink}>
            {copied ? (
              <CheckIcon className="size-4 text-brand" />
            ) : (
              <LinkIcon className={itemIcon} />
            )}
            {copied ? "Link copied" : "Copy share link"}
          </button>
          <div className="my-1.5 h-px bg-gray-200" role="separator" />
          {confirmDelete ? (
            <button
              type="button"
              className={`${dangerItem} font-medium`}
              disabled={pending}
              onClick={() => run(deleteAction)}
              autoFocus
            >
              <TrashIcon className="size-4" />
              {pending ? "Deleting..." : "Yes, delete it for good"}
            </button>
          ) : (
            <button type="button" className={dangerItem} onClick={() => setConfirmDelete(true)}>
              <TrashIcon className="size-4" />
              Delete
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

/**
 * "Copy link" button on a dashboard row (xl and up). Copies the public share
 * link; falls back to a prompt when the clipboard is blocked.
 */
export function RowCopyLink({
  publicId,
  appUrl,
  label,
}: {
  publicId: string;
  appUrl?: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = `${appUrl || window.location.origin}/share/${publicId}`;
    if (await copyToClipboard(url, "Copy this link")) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `Share link copied for ${label}` : `Copy share link for ${label}`}
      className={`${rowButton} hidden min-w-[6.75rem] xl:inline-flex`}
    >
      {copied ? (
        <CheckIcon className="size-4 text-brand" />
      ) : (
        <LinkIcon className="size-4 text-gray-500" />
      )}
      <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
    </button>
  );
}
