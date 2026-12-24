"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { authClient } from "../../../lib/auth-client";

type Target = { href: string; label: ReactNode };

/**
 * True once a session is found. Marketing pages are static, so the server and
 * the first client paint always render the logged-out version; Better Auth
 * shares one session fetch across every caller on the page.
 */
export function useSignedIn(): boolean {
  const { data } = authClient.useSession();
  return Boolean(data?.user);
}

/**
 * A link that points somewhere else for signed-in visitors. Pass
 * `signedIn={null}` to hide it for them. Same element and classes either way,
 * so the swap does not move the layout.
 */
export function AuthAwareLink({
  signedOut,
  signedIn,
  className,
  id,
}: {
  signedOut: Target;
  signedIn: Target | null;
  className?: string;
  id?: string;
}) {
  const isSignedIn = useSignedIn();
  const target = isSignedIn ? signedIn : signedOut;
  if (!target) return null;
  return (
    <Link id={id} href={target.href} className={className}>
      {target.label}
    </Link>
  );
}

/** Footer "Create an account" item; the whole list item goes away when signed in. */
export function AccountFooterLink({ className }: { className?: string }) {
  const isSignedIn = useSignedIn();
  if (isSignedIn) return null;
  return (
    <li>
      <Link href="/signup" className={className}>
        Create an account
      </Link>
    </li>
  );
}
