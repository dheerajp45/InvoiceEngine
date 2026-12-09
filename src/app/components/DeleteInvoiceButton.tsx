"use client";

import { useTransition } from "react";

type DeleteInvoiceButtonProps = {
  invoiceId: string;
  action: (formData: FormData) => void | Promise<void>;
  className?: string;
};

export default function DeleteInvoiceButton({
  invoiceId,
  action,
  className = "btn-danger",
}: DeleteInvoiceButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("Delete this invoice? This cannot be undone.")) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => {
          void action(formData);
        });
      }}
    >
      <input type="hidden" name="id" value={invoiceId} />
      <button type="submit" className={className} disabled={pending}>
        {pending ? "Deleting..." : "Delete"}
      </button>
    </form>
  );
}
