"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { disconnectAiApp } from "@/app/actions/connected-apps";
import { CopyText } from "@/components/landing/copy-text";

export type ConnectedAppView = {
  clientId: string;
  name: string;
  returnHost: string | null;
  unverified: boolean;
  /** Already formatted on the server, so server and client text match. */
  connectedOn: string;
  lastUsed: string | null;
};

export default function ConnectedApps({
  apps,
  mcpUrl,
}: {
  apps: ConnectedAppView[];
  mcpUrl: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function disconnect(app: ConnectedAppView) {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await disconnectAiApp(app.clientId);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setConfirming(null);
        setMessage(
          `${app.name} is disconnected. It can't see or make invoices until you connect it again.`
        );
        router.refresh();
      } catch {
        setError("Could not disconnect. Check your connection and try again.");
      }
    });
  }

  return (
    <div className="space-y-4">
      {message ? (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {apps.length === 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">No AI apps connected yet.</p>
          <CopyText text={mcpUrl} label="Copy URL" />
          <Link
            href="/connect"
            className="inline-flex min-h-11 items-center text-sm font-medium text-gray-900 underline underline-offset-4"
          >
            How to connect
          </Link>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
            {apps.map((app) => (
              <li key={app.clientId} className="px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">{app.name}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {app.returnHost ?? "Unknown site"}
                      {app.unverified ? " · Unverified app" : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      Connected {app.connectedOn}
                      {app.lastUsed ? ` · Last used ${app.lastUsed}` : ""}
                    </p>
                  </div>
                  {confirming === app.clientId ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-danger"
                        disabled={pending}
                        onClick={() => disconnect(app)}
                        autoFocus
                      >
                        {pending ? "Disconnecting..." : "Yes, disconnect"}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={pending}
                        onClick={() => setConfirming(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setMessage(null);
                        setConfirming(app.clientId);
                      }}
                    >
                      Disconnect
                    </button>
                  )}
                </div>
                {confirming === app.clientId ? (
                  <p className="mt-2 text-sm text-gray-600">
                    {app.name} will stop seeing and making invoices right away.
                    Invoices it already made stay in your account.
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          <Link
            href="/connect"
            className="inline-flex min-h-11 items-center text-sm font-medium text-gray-900 underline underline-offset-4"
          >
            Connect another AI tool
          </Link>
        </>
      )}
    </div>
  );
}
