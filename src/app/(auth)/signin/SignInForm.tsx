"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "../../../../lib/auth-client";
import { authErrorMessage, isRateLimited } from "../../../../lib/auth-errors";
import { useRouter } from "next/navigation";
import { AuthPageShell } from "@/app/components/auth/AuthPageShell";
import { withNext } from "../../../../lib/safe-next";
import { useOAuthClientName } from "@/app/components/auth/OAuthClientName";
import { ConnectingAppBanner, PasswordStaysHereNote } from "@/app/components/auth/ConnectingApp";
import type { ClientOrigin } from "../../../../lib/oauth-client-trust";

export default function SignInForm({
  next = "/dashboard",
  oauthQuery = null,
  origin = null,
  initialError = null,
}: {
  next?: string;
  /** Set when an AI tool opened this page to connect (lib/oauth-flow.ts). */
  oauthQuery?: string | null;
  /** Where the connecting app sends people back to (connect mode only). */
  origin?: ClientOrigin | null;
  /** A message for ?error= after a failed Google login. */
  initialError?: string | null;
}) {
  const router = useRouter();
  const clientName = useOAuthClientName(
    oauthQuery ? new URLSearchParams(oauthQuery).get("client_id") : null,
    false
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    await authClient.signIn.email(
      { email, password, rememberMe: true },
      {
        onSuccess: () => {
          // Connecting an AI tool: Better Auth sends the browser on to the
          // consent step itself, so don't navigate away.
          if (oauthQuery) return;
          router.push(next);
        },
        onError: (ctx) => {
          setLoading(false);

          if (isRateLimited(ctx.error)) {
            setError(authErrorMessage(ctx.error, ""));
            return;
          }

          const msg = (ctx.error.message ?? "").toLowerCase();
          if (msg.includes("verify") || msg.includes("verified")) {
            router.push(`/verify-email?email=${encodeURIComponent(email)}`);
            return;
          }

          setError(authErrorMessage(ctx.error, "Could not sign in. Please try again."));
        },
      }
    );
  }

  return (
    <AuthPageShell
      title={oauthQuery ? `Log in to continue to ${clientName}` : "Log in"}
      subtitle={
        oauthQuery ? (
          <>
            Log in so {clientName} can make invoices in your Invoice Engine account. Next
            you&apos;ll review exactly what it can do.{" "}
            <span className="font-medium text-gray-900">
              Nothing is connected until you click Allow.
            </span>
          </>
        ) : (
          "Welcome back. Log in to manage your invoices."
        )
      }
      banner={
        oauthQuery && origin ? (
          <ConnectingAppBanner appName={clientName} origin={origin} step="login" />
        ) : null
      }
      afterForm={oauthQuery ? <PasswordStaysHereNote appName={clientName} /> : null}
      error={error}
      googleCallbackURL={next}
      googleErrorCallbackURL={oauthQuery ? `/signin?${oauthQuery}` : withNext("/signin", next)}
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href={oauthQuery ? `/signup?${oauthQuery}` : withNext("/signup", next)}
            className="font-medium text-gray-900 underline"
          >
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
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
            autoComplete="email"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label className="field-label mb-0" htmlFor="password">
              Password
            </label>
            <Link
              href={oauthQuery ? `/password-reset-request?${oauthQuery}` : "/password-reset-request"}
              className="-my-3 inline-flex min-h-11 items-center text-xs font-medium text-brand hover:text-brand-strong"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            className="input"
            type="password"
            name="password"
            placeholder="Your password"
            required
            autoComplete="current-password"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading
            ? "Logging in..."
            : oauthQuery
              ? "Log in and review access"
              : "Log in with email"}
        </button>
      </form>
    </AuthPageShell>
  );
}