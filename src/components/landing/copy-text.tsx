"use client";

import { useState } from "react";
import { copyToClipboard } from "@/app/components/copy-to-clipboard";
import { CheckIcon, CopyIcon } from "./copy-icons";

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
          ? "flex items-start gap-2 rounded-xl border border-white/15 bg-white/5 p-1.5"
          : "flex items-start gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1.5"
      }
    >
      {/* Wraps instead of scrolling, so the whole command is always visible. */}
      <code
        className={`min-w-0 flex-1 self-center break-all px-2.5 py-2 font-mono text-sm leading-6 ${dark ? "text-white" : "text-gray-900"}`}
      >
        {text}
      </code>
      <button
        type="button"
        onClick={copy}
        className={
          dark
            ? "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-sm font-medium text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            : "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        }
      >
        {copied ? (
          <CheckIcon className={`size-4 ${dark ? "text-teal-200" : "text-brand"}`} />
        ) : (
          <CopyIcon className="size-4" />
        )}
        <span aria-live="polite">{copied ? "Copied" : label}</span>
      </button>
    </div>
  );
}
