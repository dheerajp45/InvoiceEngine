"use client";

import { useTransition } from "react";

type SendInvoiceEmailFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  defaultEmail?: string;
  autoFocus?: boolean;
};

export default function SendInvoiceEmailForm({
  action,
  defaultEmail = "",
  autoFocus = false,
}: SendInvoiceEmailFormProps) {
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
      className="flex flex-wrap items-end gap-3"
    >
      <div className="min-w-[220px] flex-1">
        <label htmlFor="toEmail" className="field-label">
          Client email
        </label>
        <input
          id="toEmail"
          type="email"
          name="toEmail"
          defaultValue={defaultEmail}
          required
          autoFocus={autoFocus}
          disabled={pending}
          className="input"
          placeholder="client@example.com"
        />
      </div>
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Sending..." : "Send invoice + PDF"}
      </button>
    </form>
  );
}
