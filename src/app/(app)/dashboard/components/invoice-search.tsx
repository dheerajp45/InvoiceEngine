"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

function searchHref(value: string) {
  const q = value.trim();
  return q ? `/dashboard?q=${encodeURIComponent(q)}` : "/dashboard";
}

/** Filters as you type (after a short pause); still a plain GET form without JS. */
export function InvoiceSearch({ defaultValue }: { defaultValue: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  // "Clear search" links to /dashboard with a soft navigation, which keeps
  // this component; empty the box when the URL's query is cleared.
  const [lastDefault, setLastDefault] = useState(defaultValue);
  if (defaultValue !== lastDefault) {
    setLastDefault(defaultValue);
    if (defaultValue === "") setValue("");
  }
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function go(next: string) {
    if (timer.current) clearTimeout(timer.current);
    startTransition(() => router.replace(searchHref(next), { scroll: false }));
  }

  function onChange(next: string) {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => go(next), 300);
  }

  return (
    <form
      role="search"
      method="GET"
      action="/dashboard"
      onSubmit={(e) => {
        e.preventDefault();
        go(value);
      }}
      className="relative w-full"
    >
      <svg
        viewBox="0 0 20 20"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-500"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by client, invoice name or number"
        aria-label="Search invoices"
        aria-busy={pending}
        className="input pl-9 pr-9"
      />
      {pending ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-gray-200 border-t-gray-500 motion-reduce:animate-none"
        />
      ) : null}
    </form>
  );
}
