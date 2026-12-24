import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import BrandLogoLink from "../components/BrandLogoLink";
import Header from "../components/Header";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user
    ? { name: session.user.name, email: session.user.email }
    : null;
  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow transition-transform focus:translate-y-0 motion-reduce:transition-none"
      >
        Skip to content
      </a>
      <header className="border-b border-gray-200 bg-white">
        {/* Same width and padding as the landing nav, so the logo never moves. */}
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-3 min-[380px]:px-4 sm:gap-3 sm:px-6">
          <BrandLogoLink />
          <nav aria-label="Main">
            <Header user={user} />
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="min-h-[calc(100vh-4rem)] bg-white focus:outline-none">{children}</main>
    </>
  );
}
