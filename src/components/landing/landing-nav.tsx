"use client";

import Link from "next/link";
import { useCallback, useId, useRef, useState } from "react";
import BrandLogoLink from "@/app/components/BrandLogoLink";
import { useDismiss } from "@/app/components/use-dismiss";
import { useSignedIn } from "./auth-aware-cta";
import { ArrowRightIcon } from "./landing-icons";

const quietBase =
  "min-h-11 items-center whitespace-nowrap rounded-lg px-2 text-sm text-gray-600 transition-colors hover:text-gray-900";

const primaryLink =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gray-900 px-3 text-sm font-medium text-white transition hover:bg-gray-800 min-[380px]:px-4 sm:px-5";

const menuItem =
  "flex min-h-11 items-center rounded-lg px-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900";

const MENU_LINKS = [
  { href: "/#try-it", label: "Try it" },
  { href: "/connect", label: "Use with AI tools" },
  { href: "/invoice-templates", label: "Templates" },
  { href: "/#faq", label: "FAQ" },
] as const;

/**
 * Pages using this nav are statically rendered for search traffic, so the
 * logged-out links render first and switch once a session is found.
 */
export function LandingNav() {
  const signedIn = useSignedIn();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, wrapRef, buttonRef);

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow transition-transform focus:translate-y-0 motion-reduce:transition-none"
      >
        Skip to content
      </a>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-4 min-[380px]:px-4 sm:gap-4 sm:px-6 sm:py-5">
        <BrandLogoLink />

        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          <Link href="/#try-it" className={`hidden sm:inline-flex ${quietBase}`}>
            Try it
          </Link>
          <Link href="/connect" className={`hidden md:inline-flex ${quietBase}`}>
            Use with AI tools
          </Link>
          <Link href="/#faq" className={`hidden sm:inline-flex ${quietBase}`}>
            FAQ
          </Link>
          {signedIn ? (
            <Link href="/dashboard" className={primaryLink}>
              <span className="min-[380px]:hidden">Dashboard</span>
              <span className="hidden min-[380px]:inline">Go to dashboard</span>
              <span className="hidden min-[380px]:inline">
                <ArrowRightIcon />
              </span>
            </Link>
          ) : (
            <>
              <Link href="/signin" className={`hidden sm:inline-flex ${quietBase}`}>
                Log in
              </Link>
              <Link href="/signup" className={primaryLink}>
                <span className="min-[380px]:hidden">Sign up</span>
                <span className="hidden min-[380px]:inline">Get started</span>
                <span className="hidden min-[380px]:inline">
                  <ArrowRightIcon />
                </span>
              </Link>
            </>
          )}

          <div ref={wrapRef} className="relative md:hidden">
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-11 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
            {open && (
              <div
                id={menuId}
                className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
              >
                <ul className="flex flex-col">
                  {MENU_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={menuItem} onClick={close}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  {!signedIn && (
                    <li className="sm:hidden">
                      <Link href="/signin" className={menuItem} onClick={close}>
                        Log in
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </nav>
      </header>
    </>
  );
}
