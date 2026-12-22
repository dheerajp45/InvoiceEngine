"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type ShareLinkNoticeProps = {
  publicId: string;
  appUrl?: string;
};

/** Shown after a draft is saved for sharing: tries to copy the link straight away. */
export default function ShareLinkNotice({ publicId, appUrl }: ShareLinkNoticeProps) {
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => ""
  );
  const base = appUrl || origin;
  const url = base ? `${base}/share/${publicId}` : "";
  const [copied, setCopied] = useState(false);

  // Try to copy straight away; browsers may refuse without a click.
  useEffect(() => {
    if (!url) return;
    navigator.clipboard
      ?.writeText(url)
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
      <p className="font-medium" role="status">
        {copied
          ? "Saved, and the share link is copied. Paste it to your client."
          : "Saved. Copy the share link below and send it to your client."}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          readOnly
          value={url}
          aria-label="Share link"
          onFocus={(e) => e.currentTarget.select()}
          className="input min-w-0 flex-1 bg-white"
        />
        <button type="button" onClick={copy} className="btn-secondary">
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
