"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "../../../../lib/auth-client";
import { authErrorMessage } from "../../../../lib/auth-errors";
import { useRouter } from "next/navigation";
import { AuthPageShell } from "@/app/components/auth/AuthPageShell";
import { withNext } from "../../../../lib/safe-next";
import { useOAuthClientName } from "@/app/components/auth/OAuthClientName";
import { ConnectingAppBanner } from "@/app/components/auth/ConnectingApp";
import type { ClientOrigin } from "../../../../lib/oauth-client-trust";

export default function SignUpForm({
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
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    await authClient.signUp.email(
      { email, password, name },
      {
        // Signed in straight away; a confirmation email goes out quietly.
        onSuccess: () => {
          // Connecting an AI tool: Better Auth sends the browser on to the
          // consent step itself, so don't navigate away.
          if (oauthQuery) return;
          router.push(next);
        },
        onError: (ctx) => {
          setError(authErrorMessage(ctx.error, "Could not create your account. Please try again."));
          setLoading(false);
        },
      }
    );
  }

  return (
    <AuthPageShell
      title={oauthQuery ? `Create an account to connect ${clientName}` : "Create account"}
      subtitle={
        oauthQuery ? (
          <>
            It&apos;s free. Next you&apos;ll review exactly what {clientName} can do.{" "}
            <span className="font-medium text-gray-900">
              Nothing is connected until you click Allow.
            </span>
          </>
        ) : (
          "Your first invoice is about a minute away. Google is optional: email and a password work just as well."
        )
      }
      banner={
        oauthQuery && origin ? (
          <ConnectingAppBanner appName={clientName} origin={origin} step="login" />
        ) : null
      }
      error={error}
      googleCallbackURL={next}
      googleErrorCallbackURL={oauthQuery ? `/signup?${oauthQuery}` : withNext("/signup", next)}
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={oauthQuery ? `/signin?${oauthQuery}` : withNext("/signin", next)}
            className="font-medium text-gray-900 underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="field-label" htmlFor="name">
            Full name
          </label>
          <input
            id="name"
            className="input"
            type="text"
            name="name"
            placeholder="Your name"
            required
            autoComplete="name"
          />
        </div>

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
          <label className="field-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className="input"
            type="password"
            name="password"
            placeholder="Min. 8 characters"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading
            ? "Creating account..."
            : oauthQuery
              ? "Create account and review access"
              : "Sign up with email"}
        </button>

        <p className="text-center text-xs leading-relaxed text-gray-500">
          See our{" "}
          <Link href="/terms" className="underline underline-offset-2">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            privacy policy
          </Link>
          .
        </p>
      </form>
    </AuthPageShell>
  );
}