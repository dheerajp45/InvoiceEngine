"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "../../../../lib/auth-client";
import { authErrorMessage, isRateLimited } from "../../../../lib/auth-errors";
import {
  AuthPageShell,
  authPrimaryButtonClass,
} from "@/app/components/auth/AuthPageShell";

export default function PasswordResetRequestForm({
  oauthQuery = null,
}: {
  /** Set when this started while connecting an AI tool; carried through the
   * reset email so logging in afterwards finishes that connect. */
  oauthQuery?: string | null;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "");

    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: oauthQuery ? `/password-reset?${oauthQuery}` : "/password-reset",
    });

    setLoading(false);

    // Only the rate limit is surfaced as an error. Every other outcome shows
    // the same generic message, so the form never reveals whether an
    // account exists for the email.
    if (error && isRateLimited(error)) {
      setError(authErrorMessage(error, ""));
      return;
    }

    setMessage(
      "If an account exists for that email, a password reset link has been sent."
    );
  }

  return (
    <AuthPageShell
      title="Reset your password"
      subtitle="Enter your account email and we'll send a reset link if the account exists."
      error={error}
      message={message}
      showGoogle={false}
      footer={
        <>
          Remember your password?{" "}
          <Link
            href={oauthQuery ? `/signin?${oauthQuery}` : "/signin"}
            className="font-medium text-gray-900 underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={sendRequest} className="space-y-4">
        <div>
          <label className="field-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="input"
            type="email"
            name="email"
            placeholder="you@email.com"
            required
            disabled={loading}
            autoComplete="email"
          />
        </div>

        <button
          type="submit"
          className={authPrimaryButtonClass}
          disabled={loading}
        >
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>
    </AuthPageShell>
  );
}