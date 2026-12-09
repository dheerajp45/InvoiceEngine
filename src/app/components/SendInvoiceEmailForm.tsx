"use client";

import { useTransition } from "react";

type SendInvoiceEmailFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  defaultEmail?: string;
};

export default function SendInvoiceEmailForm({
  action,
  defaultEmail = "",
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
