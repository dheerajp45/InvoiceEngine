"use client";

import { FormEvent, useState } from "react";
import { authClient } from "../../../../../lib/auth-client";
import { authErrorMessage } from "../../../../../lib/auth-errors";

type DeleteAccountProps = {
  hasPassword: boolean;
  /** Google-only accounts: signed in within the last 15 minutes. */
  recentlySignedIn: boolean;
};

const CONFIRM_WORD = "DELETE";

export default function DeleteAccount({ hasPassword, recentlySignedIn }: DeleteAccountProps) {
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typedConfirm = confirmText.trim() === CONFIRM_WORD;
  const needsGoogle = !hasPassword && !recentlySignedIn;
  const canDelete = typedConfirm && (hasPassword ? password.length > 0 : !needsGoogle);

  async function confirmWithGoogle() {
    setBusy(true);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/settings#delete-account",
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canDelete) return;
    setBusy(true);
    setError(null);

    const { error: deleteError } = await authClient.deleteUser(
      hasPassword ? { password } : {}
    );

    if (deleteError) {
      const code = String(deleteError.code ?? "");
      setError(
        code === "INVALID_PASSWORD"
          ? "That password isn't right."
          : code === "SESSION_EXPIRED"
            ? "For your safety, confirm with Google again, then delete."
            : authErrorMessage(deleteError, "Could not delete your account. Try again.")
      );
      setBusy(false);
      return;
    }

    window.location.assign("/");
  }

  return (
    <div className="space-y-4">
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
        <li>All your invoices, business details and settings are deleted for good.</li>
        <li>Share links you sent stop working. Clients will see that the invoice is no longer available.</li>
        <li>Emails already sent to clients can&apos;t be recalled.</li>
      </ul>

      <a href="/api/invoices/export" className="btn-secondary inline-flex" download>
        Download all my invoices first (.zip)
      </a>

      <form onSubmit={onSubmit} className="space-y-4 border-t border-gray-200 pt-4">
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800"
          >
            {error}
          </p>
        ) : null}

        <div>
          <label className="field-label" htmlFor="delete-confirm">
            Type {CONFIRM_WORD} to confirm
          </label>
          <input
            id="delete-confirm"
            className="input"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </div>

        {hasPassword ? (
          <div>
            <label className="field-label" htmlFor="delete-password">
              Your password
            </label>
            <input
              id="delete-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
        ) : needsGoogle ? (
          <div className="rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-600">
            <p>You log in with Google, so confirm it&apos;s you with Google first.</p>
            <button
              type="button"
              onClick={confirmWithGoogle}
              disabled={busy}
              className="btn-secondary mt-3"
            >
              Confirm with Google
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-600">Confirmed with Google. You can delete now.</p>
        )}

        <button type="submit" disabled={!canDelete || busy} className="btn-danger">
          {busy && canDelete ? "Deleting..." : "Delete my account"}
        </button>
      </form>
    </div>
  );
}
