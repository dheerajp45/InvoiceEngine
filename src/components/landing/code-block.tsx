"use client";

import { useState } from "react";
import { copyToClipboard } from "@/app/components/copy-to-clipboard";

/** A config snippet with a Copy button in its corner. */
export function CodeBlock({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (await copyToClipboard(children)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-4 pr-24 font-mono text-sm text-gray-900">
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 min-h-11 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
      >
        <span aria-live="polite">{copied ? "Copied!" : "Copy"}</span>
      </button>
    </div>
  );
}
