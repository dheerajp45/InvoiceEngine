"use client";

import { useTransition } from "react";

type PendingActionButtonProps = {
  invoiceId: string;
  action: (formData: FormData) => void | Promise<void>;
  label: string;
  pendingLabel: string;
  className?: string;
};

export default function PendingActionButton({
  invoiceId,
  action,
  label,
  pendingLabel,
  className = "btn-secondary",
}: PendingActionButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={action}
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => {
          void action(formData);
        });
      }}
    >
      <input type="hidden" name="id" value={invoiceId} />
      <button type="submit" className={className} disabled={pending}>
        {pending ? pendingLabel : label}
      </button>
    </form>
  );
}
