import Link from "next/link";
import { CopyText } from "@/components/landing/copy-text";

/**
 * Where signed-in people find the AI connection. Before any app is
 * connected it shows the MCP URL; afterwards, which apps are connected.
 */
export function ConnectAiCard({
  mcpUrl,
  connectedNames,
}: {
  mcpUrl: string;
  connectedNames: string[];
}) {
  if (connectedNames.length > 0) {
    return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm">
        <p className="min-w-0 text-gray-700">
          <span className="font-medium text-gray-900">Connected AI apps:</span>{" "}
          {connectedNames.join(", ")}
        </p>
        <Link
          href="/settings#connected-apps"
          className="inline-flex min-h-11 items-center font-medium text-gray-900 underline-offset-4 hover:underline"
        >
          Manage
        </Link>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="connect-ai-heading"
      className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="connect-ai-heading" className="text-sm font-semibold text-gray-900">
          Make invoices from ChatGPT, Claude or Cursor
        </h2>
        <Link
          href="/connect"
          className="inline-flex min-h-11 items-center text-sm font-medium text-gray-900 underline-offset-4 hover:underline"
        >
          See setup steps
        </Link>
      </div>
      <p className="mb-3 text-sm text-gray-600">
        Paste this URL into your AI tool. It asks you to Allow once, then saves
        invoices here.
      </p>
      <CopyText text={mcpUrl} label="Copy URL" />
    </section>
  );
}
