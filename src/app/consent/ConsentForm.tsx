"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "../../../lib/auth-client";
import { BrandLogo } from "@/app/components/BrandLogo";
import { useOAuthClient } from "@/app/components/auth/OAuthClientName";
import { ConnectingAppBanner } from "@/app/components/auth/ConnectingApp";
import type { ClientOrigin } from "../../../lib/oauth-client-trust";
import { MCP_DAILY_LIMIT } from "../../../lib/mcp-limits";

const CAN = [
  {
    title: "Create invoices",
    detail: `Up to ${MCP_DAILY_LIMIT} a day from AI chat, so a runaway request can't flood your account`,
  },
  { title: "See and search your invoices", detail: "Client, number, date and amount" },
  { title: "Copy your invoices", detail: "Copies are saved as new invoices you can change" },
  { title: "Edit your invoices", detail: "It confirms changes with you in the chat first" },
] as const;

const CANNOT = [
  { title: "Delete your invoices", detail: "Only you can remove them" },
  { title: "Email your clients", detail: "Sending a PDF or link stays with you" },
  {
    title: "Change your settings, password or account",
    detail: "Your business details stay yours",
  },
] as const;

function CheckIcon() {
  return (
    <span
      aria-hidden
      className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand ring-1 ring-brand-line"
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25">
        <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function CrossIcon() {
  return (
    <span
      aria-hidden
      className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 ring-1 ring-gray-200"
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25">
        <path d="M4.5 4.5l7 7m0-7l-7 7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** How much we can vouch for the app, based on where Allow sends you back. */
function TrustNotice({ origin, clientName }: { origin: ClientOrigin; clientName: string }) {
  const host = origin.returnHost ?? "an unknown address";

  if (origin.trust === "known") {
    return (
      <div className="mt-5 flex gap-3 rounded-lg border border-brand-line bg-brand-soft px-4 py-3 text-sm text-brand-deep">
        <CheckIcon />
        <p>
          <span className="font-semibold">Sends you back to {host}.</span> That&apos;s the
          official site of an AI tool we support, so it matches the name {clientName}.
        </p>
      </div>
    );
  }

  if (origin.trust === "local") {
    return (
      <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
        <p className="font-semibold text-gray-900">An app on this computer</p>
        <p className="mt-1">
          This request comes from a program running on your device ({host}), such as a
          code editor or command-line tool. Only allow it if you just started connecting
          from that program yourself.
        </p>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="mt-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
    >
      <p className="font-semibold">Unverified app: check before you allow</p>
      <p className="mt-1">
        Any app can call itself &ldquo;{clientName}&rdquo;. This one sends you back to{" "}
        <span className="font-semibold">{host}</span>, which isn&apos;t a site we know. Only
        allow it if you started connecting from {host} yourself.
      </p>
    </div>
  );
}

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
  const [busy, setBusy] = useState<"allow" | "cancel" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const returnHost = origin.returnHost ?? "your AI tool";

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
    <main
      id="main-content"
      className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 100%, #f4f4f5 0%, #ffffff 50%, #ffffff 100%)",
        }}
        aria-hidden
      />
      <div className="relative w-full max-w-[600px]">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <BrandLogo className="text-xl" />
          </Link>
        </div>

        {hasRequest ? (
          <ConnectingAppBanner appName={clientName} origin={origin} step="review" />
        ) : null}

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
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Signed in as <span className="font-medium text-gray-900">{email}</span>. This
                is the complete list: {clientName} gets exactly these abilities and no others.
              </p>

              <TrustNotice origin={origin} clientName={clientName} />

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <section
                  aria-labelledby="consent-can"
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <h2 id="consent-can" className="text-sm font-semibold text-gray-900">
                    {clientName} will be able to
                  </h2>
                  <ul className="mt-3 space-y-3">
                    {CAN.map((item) => (
                      <li key={item.title} className="flex gap-2.5">
                        <CheckIcon />
                        <span className="text-sm">
                          <span className="block font-medium text-gray-900">{item.title}</span>
                          <span className="block text-xs leading-relaxed text-gray-600">
                            {item.detail}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section
                  aria-labelledby="consent-cannot"
                  className="rounded-lg border border-gray-200 bg-gray-50/60 p-4"
                >
                  <h2 id="consent-cannot" className="text-sm font-semibold text-gray-900">
                    It won&apos;t be able to
                  </h2>
                  <ul className="mt-3 space-y-3">
                    {CANNOT.map((item) => (
                      <li key={item.title} className="flex gap-2.5">
                        <CrossIcon />
                        <span className="text-sm">
                          <span className="block font-medium text-gray-900">{item.title}</span>
                          <span className="block text-xs leading-relaxed text-gray-600">
                            {item.detail}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="mt-5 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm leading-relaxed text-gray-700">
                <p>
                  <span className="font-semibold text-gray-900">Changed your mind later?</span>{" "}
                  Disconnect anytime in{" "}
                  <span className="font-medium text-gray-900">Settings → Connected AI apps</span>,
                  or in {clientName}&apos;s own settings. Disconnecting stops access straight
                  away and your invoices stay in your account. Changing your password
                  disconnects every AI app too.
                </p>
                <p className="mt-2 text-xs text-gray-600">
                  {clientName} also sees your name and email address, and keeps access while
                  you&apos;re logged out of Invoice Engine.
                </p>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"
                >
                  {error}
                </p>
              ) : null}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => answer(false)}
                  disabled={busy !== null}
                  className="btn-secondary order-2 w-full sm:order-1"
                >
                  {busy === "cancel" ? "Cancelling..." : "Cancel, don't connect"}
                </button>
                <button
                  type="button"
                  onClick={() => answer(true)}
                  disabled={busy !== null || !loaded}
                  aria-describedby="consent-allow-hint"
                  className="btn-primary order-1 w-full sm:order-2"
                >
                  {busy === "allow"
                    ? "Allowing..."
                    : loaded
                      ? `Allow ${clientName}`
                      : "Loading..."}
                </button>
              </div>
              <p id="consent-allow-hint" className="mt-3 text-center text-xs text-gray-600">
                Cancelling sends you back to {returnHost} and connects nothing.{" "}
                <Link href="/privacy" className="underline underline-offset-2 hover:text-gray-900">
                  Privacy
                </Link>{" "}
                ·{" "}
                <Link href="/terms" className="underline underline-offset-2 hover:text-gray-900">
                  Terms
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
