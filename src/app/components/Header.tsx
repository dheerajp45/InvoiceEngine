"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { authClient } from "../../../lib/auth-client";
import { useDismiss } from "./use-dismiss";

function isInvoicesPath(pathname: string) {
  return pathname.startsWith("/dashboard") || pathname.startsWith("/invoice");
}

const menuItem =
  "flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900";

/**
 * In-app navigation: one row on every screen size. Invoices and New invoice
 * stay in view; Settings and Log out live in the account menu.
 */
type HeaderUser = { name?: string | null; email: string };

/**
 * `user` comes from the server layout, so the header never depends on a
 * browser session request (which can fail or lag) to know you're logged in.
 */
export default function Header({ user }: { user?: HeaderUser | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const client = authClient.useSession();
  const serverKnown = user !== undefined;
  const session = serverKnown ? (user ? { user } : null) : client.data;
  const isPending = serverKnown ? false : client.isPending;
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, menuRef, buttonRef);

  async function handleSignOut() {
    setOpen(false);
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  }

  // Don't flash logged-out links to signed-in users while the session loads.
  if (isPending) {
    return <span className="block h-11" aria-hidden="true" />;
  }

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/signin" className="btn-ghost px-3">
          Log in
        </Link>
        <Link href="/signup" className="btn-primary px-4">
          Sign up
        </Link>
      </div>
    );
  }

  const name = session.user.name?.trim() || session.user.email;
  const initial = (name[0] ?? "?").toUpperCase();
  const onInvoices = isInvoicesPath(pathname);
  const onCreate = pathname.startsWith("/create");

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <Link
        href="/dashboard"
        aria-current={onInvoices ? "page" : undefined}
        className={`hidden min-h-11 items-center rounded-lg px-3 text-sm transition-colors sm:inline-flex ${
          onInvoices
            ? "font-semibold text-gray-900"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        Invoices
      </Link>

      <Link
        href="/connect"
        aria-current={pathname.startsWith("/connect") ? "page" : undefined}
        className="hidden min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-sm text-gray-600 transition-colors hover:text-gray-900 md:inline-flex"
      >
        Connect AI tools
      </Link>

      <Link
        href="/create"
        aria-current={onCreate ? "page" : undefined}
        className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-gray-900 px-3 min-[380px]:px-4 text-sm font-medium text-white transition hover:bg-gray-800"
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
          <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="sr-only min-[380px]:not-sr-only">New invoice</span>
        <span aria-hidden="true" className="min-[380px]:hidden">
          New
        </span>
      </Link>

      <div className="relative ml-1" ref={menuRef}>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="account-menu"
          aria-label="Account menu"
          className={`flex size-11 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
            open || pathname.startsWith("/settings")
              ? "border-brand bg-brand-soft text-brand-deep"
              : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
          }`}
        >
          {initial}
        </button>

        {open ? (
          <div
            id="account-menu"
            className="absolute right-0 z-30 mt-2 w-60 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg"
          >
            <div className="border-b border-gray-100 px-3 pb-2.5 pt-1.5">
              <p className="truncate text-sm font-medium text-gray-900">{name}</p>
              {name !== session.user.email ? (
                <p className="truncate text-xs text-gray-500">{session.user.email}</p>
              ) : null}
            </div>
            <div className="pt-1.5">
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className={`${menuItem} sm:hidden`}
              >
                Invoices
              </Link>
              <Link
                href="/connect"
                onClick={() => setOpen(false)}
                className={`${menuItem} md:hidden`}
              >
                Connect AI tools
              </Link>
              <Link href="/settings" onClick={() => setOpen(false)} className={menuItem}>
                Settings
              </Link>
              <button type="button" onClick={handleSignOut} className={menuItem}>
                Log out
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
