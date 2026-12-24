"use client";

import { useState } from "react";
import { copyToClipboard } from "./copy-to-clipboard";

type CopyShareLinkProps = {
  publicId: string;
  appUrl?: string;
  className?: string;
};

export default function CopyShareLink({
  publicId,
  appUrl,
  className = "btn-secondary",
}: CopyShareLinkProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const baseUrl = appUrl || window.location.origin;
    const shareUrl = `${baseUrl}/share/${publicId}`;
    if (await copyToClipboard(shareUrl, "Copy this link")) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button type="button" onClick={handleCopy} className={className}>
      <span aria-live="polite">{copied ? "Copied!" : "Copy share link"}</span>
    </button>
  );
}
