"use client";

import { useState } from "react";
import { copyToClipboard } from "@/app/components/copy-to-clipboard";
import { CheckIcon, CopyIcon } from "./copy-icons";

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
      <pre className="whitespace-pre-wrap break-all rounded-xl border border-gray-200 bg-gray-50 p-4 pr-28 font-mono text-sm leading-6 text-gray-900">
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {copied ? <CheckIcon className="size-4 text-brand" /> : <CopyIcon className="size-4" />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
