"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import CopyShareLink from "@/app/components/CopyShareLink";
import DeleteInvoiceButton from "@/app/components/DeleteInvoiceButton";
import PendingActionButton from "@/app/components/PendingActionButton";

type InvoiceActionsMenuProps = {
  id: string;
  publicId: string;
  appUrl?: string;
  duplicateAction: (formData: FormData) => void | Promise<void>;
  deleteAction: (formData: FormData) => void | Promise<void>;
};

export default function InvoiceActionsMenu({
  id,
  publicId,
  appUrl,
  duplicateAction,
  deleteAction,
}: InvoiceActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href="/dashboard" className="btn-secondary">
        Back
      </Link>
      <Link href={`/invoice/${id}/edit`} className="btn-secondary">
        Edit
      </Link>
      <a href={`/api/invoice/${id}/pdf`} className="btn-secondary">
        Download PDF
      </a>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          More
        </button>

        {open ? (
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
            <div className="flex flex-col gap-1">
              <PendingActionButton
                invoiceId={id}
                action={duplicateAction}
                label="Duplicate"
                pendingLabel="Duplicating..."
                className="btn-ghost w-full justify-start text-gray-900"
              />
              <CopyShareLink publicId={publicId} appUrl={appUrl} />
              <Link
                href={`/share/${publicId}`}
                className="btn-ghost w-full justify-start text-gray-900"
                target="_blank"
                rel="noopener noreferrer"
              >
                Preview public page
              </Link>
              <DeleteInvoiceButton
                invoiceId={id}
                action={deleteAction}
                className="btn-danger w-full"
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
