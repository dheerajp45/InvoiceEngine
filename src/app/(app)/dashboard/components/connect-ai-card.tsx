import Link from "next/link";
import { CopyText } from "@/components/landing/copy-text";
import type { ConnectedApp } from "../../../../../lib/connected-apps";
import { formatDisplayDate } from "@/app/components/InvoiceDocument";

function lastUsedText(app: ConnectedApp) {
  if (!app.lastUsedAt) return `Connected ${formatDisplayDate(app.connectedAt)}`;
  return `Last used ${formatDisplayDate(app.lastUsedAt)}`;
}

/**
 * Dashboard side panel: which AI apps can make invoices in this account,
 * how to connect one, and the standing "download everything" link.
 */
export function ConnectAiCard({
  mcpUrl,
  apps,
}: {
  mcpUrl: string;
  apps: ConnectedApp[];
}) {
  return (
    <aside
      aria-labelledby="connect-ai-heading"
      className="rounded-2xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="connect-ai-heading"
            className="text-base font-semibold tracking-tight text-gray-900"
          >
            Connected AI apps
          </h2>
          {apps.length > 0 ? (
            <Link
              href="/settings#connected-apps"
              className="inline-flex min-h-11 items-center text-sm font-medium text-brand-strong underline-offset-4 hover:underline"
            >
              Manage
            </Link>
          ) : null}
        </div>

        {apps.length > 0 ? (
          <>
            <p className="mt-1 text-sm text-gray-600">
              These apps can create, find, copy and edit invoices here. They
              can&apos;t delete invoices or email clients.
            </p>
            <ul className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-200">
              {apps.map((app) => (
                <li key={app.clientId} className="flex items-start gap-3 px-3.5 py-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-line bg-brand-soft text-sm font-semibold text-brand-deep"
                  >
                    {app.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-gray-900">
                      <span className="truncate">{app.name}</span>
                      {app.trust === "unknown" ? (
                        <span className="text-xs font-medium text-amber-800">
                          Unverified
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {app.returnHost ? `${app.returnHost} · ` : ""}
                      {lastUsedText(app)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href="/connect"
              className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-gray-900 underline-offset-4 hover:underline"
            >
              + Connect another AI tool
            </Link>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-gray-600">
              Make invoices from ChatGPT or Claude. Paste this URL into your AI
              tool, press Allow once, and invoices you ask for are saved here.
            </p>
            <div className="mt-4">
              <CopyText text={mcpUrl} label="Copy URL" />
            </div>
            <Link
              href="/connect"
              className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-gray-900 underline-offset-4 hover:underline"
            >
              See setup steps
            </Link>
          </>
        )}
      </div>

      <div className="border-t border-gray-100 px-5 py-4">
        <a
          href="/api/invoices/export"
          className="btn-secondary min-h-11 w-full"
          download
        >
          Download all invoices (.zip)
        </a>
        <p className="mt-2 text-xs text-gray-500">
          Your invoices are yours. Download a full copy of the PDFs any time.
        </p>
      </div>
    </aside>
  );
}
