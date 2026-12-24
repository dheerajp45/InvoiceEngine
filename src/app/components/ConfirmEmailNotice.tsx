"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../../lib/auth-client";
import { authErrorMessage } from "../../../lib/auth-errors";

type ConfirmEmailNoticeProps = {
  email: string;
  /** Page to come back to after the link in the email is opened. */
  returnTo: string;
};

/** Emailing clients needs a confirmed address; everything else works without it. */
export default function ConfirmEmailNotice({ email, returnTo }: ConfirmEmailNoticeProps) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setState("sending");
    setError(null);
    const { error: sendError } = await authClient.sendVerificationEmail({
      email,
      callbackURL: returnTo,
    });
    if (sendError) {
      setError(authErrorMessage(sendError, "Could not send the link. Try again."));
      setState("idle");
      return;
    }
    setState("sent");
  }

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-medium">Confirm your email to send invoices</p>
      <p className="mt-1">
        We sent a link to <span className="font-medium">{email}</span> when you
        signed up. Open it, then come back here. This keeps invoices from being
        sent from an address that isn&apos;t yours.
      </p>
      <p className="mt-1">
        Need it sooner? Use <span className="font-medium">Download PDF</span> or{" "}
        <span className="font-medium">Copy share link</span> above and send it
        yourself.
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={send}
          disabled={state === "sending"}
          className="btn-secondary"
        >
          {state === "sending"
            ? "Sending..."
            : state === "sent"
              ? "Link sent. Send again"
              : "Send the link again"}
        </button>
        <button type="button" onClick={() => router.refresh()} className="btn-ghost text-gray-900">
          I&apos;ve confirmed
        </button>
      </div>
      {state === "sent" ? (
        <p className="mt-2" role="status">
          Sent. Check your inbox (and spam folder).
        </p>
      ) : null}
    </div>
  );
}
