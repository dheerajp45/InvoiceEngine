"use client";

import { useSignedIn } from "./auth-aware-cta";
import { CopyText } from "./copy-text";

/**
 * Shown on /connect once a session is found (the page itself is static and
 * renders logged-out). Signed-in visitors only need the URL.
 */
export function ConnectSignedInBanner({ mcpUrl }: { mcpUrl: string }) {
  const signedIn = useSignedIn();
  if (!signedIn) return null;

  return (
    <div
      role="status"
      className="mb-8 rounded-xl border border-brand-line bg-brand-soft px-4 py-4 sm:px-5"
    >
      <p className="text-sm font-semibold text-gray-900">
        You&apos;re logged in
      </p>
      <p className="mt-1 text-sm text-gray-700">
        Paste this URL into your AI tool. The first time, it opens Invoice
        Engine and asks you to Allow.
      </p>
      <div className="mt-3">
        <CopyText text={mcpUrl} label="Copy URL" />
      </div>
    </div>
  );
}
