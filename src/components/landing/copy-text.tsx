"use client";

import { useState } from "react";
import { copyToClipboard } from "@/app/components/copy-to-clipboard";

/** A line of text (a URL, a command) with a button that copies it. */
export function CopyText({
  text,
  label = "Copy",
  tone = "light",
}: {
  text: string;
  label?: string;
  /** "dark" sits on a gray-900 panel: white button, light text. */
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div
      className={
        dark
          ? "flex items-stretch gap-2 rounded-xl border border-white/15 bg-white/5 p-1.5"
          : "flex items-stretch gap-2 rounded-xl border border-gray-200 bg-white p-1.5 shadow-sm"
      }
    >
      <code
        className={`flex min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap px-3 py-2 font-mono text-sm ${dark ? "text-white" : "text-gray-900"}`}
      >
        {text}
      </code>
      <button
        type="button"
        onClick={copy}
        className={
          dark
            ? "min-h-11 shrink-0 rounded-lg bg-white px-4 text-sm font-medium text-gray-900 transition hover:bg-brand-soft"
            : "min-h-11 shrink-0 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800"
        }
      >
        <span aria-live="polite">{copied ? "Copied!" : label}</span>
      </button>
    </div>
  );
}
