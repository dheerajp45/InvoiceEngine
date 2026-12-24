"use client";

import { useCallback, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CopyShareLink from "@/app/components/CopyShareLink";
import DeleteInvoiceButton from "@/app/components/DeleteInvoiceButton";
import PendingActionButton from "@/app/components/PendingActionButton";
import { useDismiss } from "@/app/components/use-dismiss";
import { resetShareLink } from "@/app/actions/share-link";

type InvoiceActionsMenuProps = {
  id: string;
  publicId: string;
  appUrl?: string;
  duplicateAction: (formData: FormData) => void | Promise<void>;
  deleteAction: (formData: FormData) => void | Promise<void>;
};

const menuItem = "btn-ghost w-full justify-start text-gray-900";

export default function InvoiceActionsMenu({
  id,
  publicId,
  appUrl,
  duplicateAction,
  deleteAction,
}: InvoiceActionsMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetting, startReset] = useTransition();
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setConfirmReset(false);
  }, []);
  useDismiss(open, close, menuRef, buttonRef);

  function turnOffShareLink() {
    startReset(async () => {
      try {
        const result = await resetShareLink(id);
        setResetMessage(
          result.ok
            ? "The old share link no longer works. Copy the new link to share this invoice again."
            : result.error
        );
        if (result.ok) router.refresh();
      } catch {
        setResetMessage("Could not change the link. Try again.");
      }
      close();
    });
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/invoice/${id}/edit`} className="btn-secondary">
          Edit
        </Link>
        <a href={`/api/invoice/${id}/pdf`} className="btn-secondary">
          Download PDF
        </a>
        <CopyShareLink publicId={publicId} appUrl={appUrl} />

        <div className="relative" ref={menuRef}>
          <button
            ref={buttonRef}
            type="button"
            className="btn-secondary"
            onClick={() => (open ? close() : setOpen(true))}
            aria-expanded={open}
            aria-controls={menuId}
          >
            More
          </button>

          {open ? (
            <div
              id={menuId}
              className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
            >
              <div className="flex flex-col gap-1">
                <PendingActionButton
                  invoiceId={id}
                  action={duplicateAction}
                  label="Duplicate"
                  pendingLabel="Duplicating..."
                  className={menuItem}
                />
                <Link
                  href={`/share/${publicId}`}
                  className={menuItem}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Preview public page
                </Link>
                {confirmReset ? (
                  <button
                    type="button"
                    className={`${menuItem} h-auto py-2 text-left`}
                    onClick={turnOffShareLink}
                    disabled={resetting}
                    autoFocus
                  >
                    {resetting
                      ? "Turning off..."
                      : "Yes, stop the old link (anyone with it loses access)"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => setConfirmReset(true)}
                  >
                    Turn off share link
                  </button>
                )}
                <div className="my-1 border-t border-gray-100" />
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
      {resetMessage ? (
        <p role="status" className="max-w-sm text-sm text-gray-600 sm:text-right">
          {resetMessage}
        </p>
      ) : null}
    </div>
  );
}
