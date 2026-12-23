"use client";

import Link from "next/link";
import { authClient } from "../../../lib/auth-client";
import BrandLogoLink from "@/app/components/BrandLogoLink";
import { ArrowRightIcon } from "./landing-icons";

const quietBase =
  "min-h-11 items-center whitespace-nowrap rounded-lg px-2 text-sm text-gray-600 transition-colors hover:text-gray-900";
const quietLink = `inline-flex ${quietBase}`;

const primaryLink =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800 sm:px-5";

/**
 * Pages using this nav are statically rendered for search traffic, so the
 * logged-out links render first and switch once a session is found.
 */
export function LandingNav() {
  const { data: session } = authClient.useSession();

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow transition-transform focus:translate-y-0 motion-reduce:transition-none"
      >
        Skip to content
      </a>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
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
          {session?.user ? (
            <Link href="/dashboard" className={primaryLink}>
              Go to dashboard
              <ArrowRightIcon />
            </Link>
          ) : (
            <>
              <Link href="/signin" className={quietLink}>
                Log in
              </Link>
              <Link href="/signup" className={primaryLink}>
                Get started
                <ArrowRightIcon />
              </Link>
            </>
          )}
        </nav>
      </header>
    </>
  );
}
