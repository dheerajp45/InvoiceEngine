"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shared body for error boundaries: says what happened and offers a retry. */
export function RouteError({
  error,
  reset,
  homeHref = "/",
  homeLabel = "Go home",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center"
    >
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-gray-600">
        This page didn&apos;t load. Your invoices are safe. Try again, and if
        it keeps happening, come back in a few minutes.
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-gray-500">Error code: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href={homeHref} className="btn-secondary">
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}

/** Grey placeholder blocks shown while a signed-in page loads. */
export function PageSkeleton({ label, rows = 4 }: { label: string; rows?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6"
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="h-8 w-48 rounded-lg bg-gray-100" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="h-16 rounded-xl bg-gray-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
