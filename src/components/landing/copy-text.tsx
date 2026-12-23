"use client";

import { useState } from "react";

/** A line of text (a URL, a command) with a button that copies it. */
export function CopyText({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex items-stretch gap-2 rounded-xl border border-gray-200 bg-white p-1.5 shadow-sm">
      <code className="flex min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap px-3 py-2 font-mono text-sm text-gray-900">
        {text}
      </code>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800"
        aria-live="polite"
      >
        {copied ? "Copied!" : label}
      </button>
    </div>
  );
}
