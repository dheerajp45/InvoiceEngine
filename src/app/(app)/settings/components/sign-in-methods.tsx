"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../../../../lib/auth-client";
import { authErrorMessage } from "../../../../../lib/auth-errors";
import { GoogleIcon } from "@/app/components/GoogleIcon";

type SignInMethodsProps = {
  email: string;
  emailVerified: boolean;
  hasPassword: boolean;
  hasGoogle: boolean;
  /** Better Auth's id for the linked Google account, used to disconnect it. */
  googleAccountId: string | null;
  /** Set when Google sent the person back with an error after "Connect". */
  googleError?: boolean;
};

const ERROR_CODES_NEEDING_LOGIN = ["SESSION_EXPIRED", "SESSION_NOT_FRESH"];

export default function SignInMethods({
  email,
  emailVerified,
  hasPassword,
  hasGoogle,
  googleAccountId,
  googleError,
}: SignInMethodsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState<"connect" | "disconnect" | "confirm" | null>(null);
  const [error, setError] = useState<string | null>(
    googleError
      ? "Google couldn't be connected. Use a Google account with the same email as this account."
      : null
  );
  const [needsLogin, setNeedsLogin] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function connectGoogle() {
    setBusy("connect");
    setError(null);
    const { error: linkError } = await authClient.linkSocial({
      provider: "google",
      callbackURL: "/settings?google=connected",
      errorCallbackURL: "/settings?google=error",
    });
    if (linkError) {
      setError(authErrorMessage(linkError, "Could not connect Google. Try again."));
      setBusy(null);
    }
  }

  async function disconnectGoogle() {
    setBusy("disconnect");
    setError(null);
    setNeedsLogin(false);
    if (!googleAccountId) {
      setBusy(null);
      router.refresh();
      return;
    }
    const { error: unlinkError } = await authClient.unlinkAccount({
      accountId: googleAccountId,
    });
    setBusy(null);
    if (unlinkError) {
      if (ERROR_CODES_NEEDING_LOGIN.includes(String(unlinkError.code))) {
        setNeedsLogin(true);
        setError("For your safety, log in again before disconnecting Google.");
        return;
      }
      setError(authErrorMessage(unlinkError, "Could not disconnect Google. Try again."));
      return;
    }
    setMessage("Google disconnected. Log in with your email and password from now on.");
    router.refresh();
  }

  async function logInAgain() {
    await authClient.signOut();
    router.push("/signin?next=/settings");
  }

  async function sendConfirmation() {
    setBusy("confirm");
    setError(null);
    const { error: sendError } = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/settings",
    });
    setBusy(null);
    if (sendError) {
      setError(authErrorMessage(sendError, "Could not send the link. Try again."));
      return;
    }
    setMessage(`Confirmation link sent to ${email}.`);
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800"
        >
          {error}
          {needsLogin ? (
            <button
              type="button"
              onClick={logInAgain}
              className="ml-2 font-medium underline underline-offset-2"
            >
              Log in again
            </button>
          ) : null}
        </div>
      ) : null}
      {message ? (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800"
        >
          {message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900">Email</p>
          <p className="truncate text-sm text-gray-600">{email}</p>
        </div>
        {emailVerified ? (
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-deep">
            Confirmed
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
              Not confirmed
            </span>
            <button
              type="button"
              onClick={sendConfirmation}
              disabled={busy !== null}
              className="btn-secondary"
            >
              {busy === "confirm" ? "Sending..." : "Send link"}
            </button>
          </div>
        )}
      </div>
      {!emailVerified ? (
        <p className="-mt-2 text-xs text-gray-500">
          Confirm your email before emailing invoices to clients. Everything else
          works without it.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <GoogleIcon className="size-5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-gray-900">Google</p>
            <p className="text-sm text-gray-600">
              {hasGoogle ? "Connected" : "Optional. Log in with one click."}
            </p>
          </div>
        </div>
        {hasGoogle ? (
          <button
            type="button"
            onClick={disconnectGoogle}
            disabled={busy !== null || !hasPassword}
            className="btn-secondary"
          >
            {busy === "disconnect" ? "Disconnecting..." : "Disconnect"}
          </button>
        ) : (
          <button
            type="button"
            onClick={connectGoogle}
            disabled={busy !== null}
            className="btn-secondary"
          >
            {busy === "connect" ? "Redirecting..." : "Connect Google account"}
          </button>
        )}
      </div>
      {hasGoogle && !hasPassword ? (
        <p className="-mt-2 text-xs text-gray-500">
          Set a password below first, so you can still log in after
          disconnecting Google.
        </p>
      ) : null}
    </div>
  );
}
