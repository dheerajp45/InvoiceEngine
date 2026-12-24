"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { claimDraft } from "@/app/actions/draft";
import { clearDraft, loadDraft } from "../../../../lib/try-draft";
import { rememberUnits } from "../../../../lib/recent-units";

/**
 * Moves the browser draft into the account, then finishes what the visitor
 * asked for before signing up: save, copy the share link, or email the client.
 */
export default function ClaimDraft() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [noDraft, setNoDraft] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const draft = loadDraft();
    if (!draft) {
      // Drafts live in the browser they were made in (see lib/try-draft.ts).
      // Deferred so the state update isn't synchronous inside the effect.
      queueMicrotask(() => setNoDraft(true));
      return;
    }

    claimDraft(draft)
      .then((result) => {
        if (!result.ok) {
          setError(result.error);
          return;
        }
        clearDraft();
        rememberUnits(draft.invoice.items.map((item) => item.unit));
        const action = draft.pendingAction ?? "save";
        const renumbered = result.renumberedFrom
          ? `&renumbered=${encodeURIComponent(result.renumberedFrom)}`
          : "";
        router.replace(
          action === "email"
            ? `/invoice/${result.id}?claimed=email${renumbered}#send`
            : `/invoice/${result.id}?claimed=${action}${renumbered}`
        );
      })
      .catch(() => {
        setError("Could not save your invoice. Check your connection and try again.");
      });
  }, [router]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      {noDraft ? (
        <>
          <h1 className="text-xl font-semibold text-gray-900">
            No draft to save here
          </h1>
          <p role="status" className="mt-2 text-sm text-gray-600">
            A draft made without an account stays in the browser it was made
            in. If you started on another device, open Invoice Engine there to
            save it, or make a new invoice now.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/create" className="btn-primary">
              Create invoice
            </Link>
            <Link href="/dashboard" className="btn-secondary">
              Go to dashboard
            </Link>
          </div>
        </>
      ) : error ? (
        <>
          <h1 className="text-xl font-semibold text-gray-900">
            Your invoice wasn&apos;t saved
          </h1>
          <p role="alert" className="mt-2 text-sm text-gray-600">
            {error} Your draft is still on this device.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/#try-it" className="btn-primary">
              Back to my draft
            </Link>
            <Link href="/dashboard" className="btn-secondary">
              Go to dashboard
            </Link>
          </div>
        </>
      ) : (
        <>
          <span
            className="size-6 animate-spin rounded-full border-2 border-brand-line border-t-brand motion-reduce:animate-none"
            aria-hidden
          />
          <h1 className="mt-4 text-xl font-semibold text-gray-900" role="status">
            Saving your invoice to your account…
          </h1>
        </>
      )}
    </div>
  );
}
