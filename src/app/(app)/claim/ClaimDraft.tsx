"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { claimDraft, claimGuestDraft } from "@/app/actions/draft";
import { clearDraft, loadDraft } from "../../../../lib/try-draft";
import { rememberUnits } from "../../../../lib/recent-units";

/**
 * Moves the browser draft into the account, then finishes what the visitor
 * asked for before signing up: save, copy the share link, or email the client.
 */
export default function ClaimDraft({ guestId }: { guestId?: string }) {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (guestId) {
      // An invoice made in an AI chat: it lives on the server, not in this browser.
      claimGuestDraft(guestId)
        .then((result) => {
          if (!result.ok) {
            setError(result.error);
            return;
          }
          router.replace(`/invoice/${result.id}?claimed=save`);
        })
        .catch(() => {
          setError("Could not save your invoice. Check your connection and try again.");
        });
      return;
    }

    const draft = loadDraft();
    if (!draft) {
      router.replace("/dashboard");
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
        router.replace(
          action === "email"
            ? `/invoice/${result.id}?claimed=email#send`
            : `/invoice/${result.id}?claimed=${action}`
        );
      })
      .catch(() => {
        setError("Could not save your invoice. Check your connection and try again.");
      });
  }, [router, guestId]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      {error ? (
        <>
          <h1 className="text-xl font-semibold text-gray-900">
            Your invoice wasn&apos;t saved
          </h1>
          <p role="alert" className="mt-2 text-sm text-gray-600">
            {error}{" "}
            {guestId
              ? "The link from your AI chat still works until it expires."
              : "Your draft is still on this device."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={guestId ? `/draft/${encodeURIComponent(guestId)}` : "/#try-it"}
              className="btn-primary"
            >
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
