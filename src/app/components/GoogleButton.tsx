"use client";

import { useState } from "react";
import { authClient } from "../../../lib/auth-client";
import { GoogleIcon } from "./GoogleIcon";

type GoogleButtonProps = {
  callbackURL?: string;
  /** Where a failed or cancelled Google login lands, with ?error=<code>. */
  errorCallbackURL?: string;
};

export default function GoogleButton({
  callbackURL = "/dashboard",
  errorCallbackURL = "/signin",
}: GoogleButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    setLoading(true);
    const result = await authClient.signIn
      .social({ provider: "google", callbackURL, errorCallbackURL })
      .catch(() => null);
    // On success the browser is already leaving for Google; otherwise let
    // the person try again instead of leaving the button stuck.
    if (!result || result.error) setLoading(false);
  }

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={loading}
      className="inline-flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 transition hover:bg-gray-50 disabled:opacity-60"
    >
      <GoogleIcon className="size-5 shrink-0" />
      {loading ? "Redirecting..." : "Continue with Google"}
    </button>
  );
}