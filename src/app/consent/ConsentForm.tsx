"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "../../../lib/auth-client";
import { BrandLogo } from "@/app/components/BrandLogo";
import { useOAuthClient } from "@/app/components/auth/OAuthClientName";
import type { ClientOrigin } from "../../../lib/oauth-client-trust";
import { MCP_DAILY_LIMIT } from "../../../lib/mcp-limits";

const CAN = [
  `Create invoices in your account (up to ${MCP_DAILY_LIMIT} a day from AI chat)`,
  "See and search your invoices",
  "Copy (duplicate) your invoices",
  "Edit your invoices",
] as const;

const CANNOT = [
  "Delete your invoices",
  "Email your clients",
  "Change your settings, password or account",
] as const;

export default function ConsentForm({
  clientId,
  email,
  hasRequest,
  origin,
}: {
  clientId: string | null;
  email: string;
  hasRequest: boolean;
  origin: ClientOrigin;
}) {
  const { name: clientName, loaded } = useOAuthClient(hasRequest ? clientId : null, true);
  const unverified = origin.trust === "unknown";
  const [busy, setBusy] = useState<"allow" | "cancel" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function answer(accept: boolean) {
    setBusy(accept ? "allow" : "cancel");
    setError(null);
    // On success Better Auth's client sends the browser back to the AI tool.
    const { error } = await authClient.oauth2.consent({ accept });
    if (error) {
      setBusy(null);
      setError(
        "This request has expired or was already answered. Go back to your AI tool and connect again."
      );
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="relative w-full max-w-[460px]">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <BrandLogo className="text-xl" />
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          {!hasRequest ? (
            <>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Nothing to approve</h1>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                This page opens when you connect Invoice Engine from an AI tool like ChatGPT or
                Claude. Start from your AI tool to connect.
              </p>
              <Link href="/connect" className="btn-secondary mt-6 inline-flex">
                How to connect
              </Link>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Allow {clientName} to use your account?
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Signed in as <span className="font-medium text-gray-900">{email}</span>
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Sends you back to{" "}
                <span className="font-medium text-gray-900">
                  {origin.returnHost ?? "an unknown address"}
                </span>
              </p>

              {unverified ? (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                >
                  <p className="font-semibold">Unverified app</p>
                  <p className="mt-1">
                    Any app can call itself &ldquo;{clientName}&rdquo;. Only allow this if you
                    started connecting from {origin.returnHost ?? "this app"} yourself.
                  </p>
                </div>
              ) : null}

              <h2 className="mt-6 text-sm font-semibold text-gray-900">{clientName} will be able to:</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-gray-700">
                {CAN.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="text-brand">✓</span>
                    {item}
                  </li>
                ))}
              </ul>

              <h2 className="mt-5 text-sm font-semibold text-gray-900">It won&apos;t be able to:</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-gray-700">
                {CANNOT.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="text-gray-500">✕</span>
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-xs leading-relaxed text-gray-500">
                {clientName} will also see your name and email address. It keeps this
                access while you&apos;re logged out of Invoice Engine. Disconnect anytime in
                Settings → Connected AI apps, or in your AI tool. Changing your Invoice
                Engine password disconnects it too.
              </p>

              {error ? (
                <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
                  {error}
                </p>
              ) : null}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => answer(false)}
                  disabled={busy !== null}
                  className="btn-secondary w-full"
                >
                  {busy === "cancel" ? "Cancelling..." : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => answer(true)}
                  disabled={busy !== null || !loaded}
                  className="btn-primary w-full"
                >
                  {busy === "allow" ? "Allowing..." : loaded ? "Allow" : "Loading..."}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
