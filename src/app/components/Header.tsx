"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../../lib/auth-client";

export default function Header() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  async function handleSignOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  }

  // Don't flash "Sign in / Sign up" to signed-in users while the session loads.
  // The fixed height keeps the header from jumping when the links appear.
  if (isPending) {
    return <span className="block h-9" aria-hidden="true" />;
  }

  return (
    <>
      {session ? (
        <>
          <Link href="/dashboard" className="btn-ghost px-2.5 sm:px-4">
            Dashboard
          </Link>
          <Link href="/create" className="btn-ghost px-2.5 sm:px-4">
            Create
          </Link>
          <Link href="/settings" className="btn-ghost px-2.5 sm:px-4">
            Settings
          </Link>
          <button type="button" onClick={handleSignOut} className="btn-ghost px-2.5 sm:px-4">
            Logout
          </button>
        </>
      ) : (
        <>
          <Link href="/signin" className="btn-ghost px-2.5 sm:px-4">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary">
            Sign up
          </Link>
        </>
      )}
    </>
  );
}
