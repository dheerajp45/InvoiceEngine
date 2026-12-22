import type { Metadata } from "next";
import BrandLogoLink from "../components/BrandLogoLink";
import Header from "../components/Header";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        {/* Same width and padding as the landing nav, so the logo never moves. */}
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogoLink />
          <nav aria-label="Main">
            <Header />
          </nav>
        </div>
      </header>
      <main className="min-h-[calc(100vh-4rem)] bg-white">{children}</main>
    </>
  );
}
