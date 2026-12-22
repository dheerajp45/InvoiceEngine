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
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:flex-nowrap sm:px-6 sm:py-4 lg:px-8">
          <BrandLogoLink />
          {/* Phones: links drop to their own full-width row so nothing runs off-screen */}
          <nav className="-mx-2 flex w-full items-center justify-between sm:mx-0 sm:w-auto sm:justify-end sm:gap-2">
            <Header />
          </nav>
        </div>
      </header>
      <main className="min-h-[calc(100vh-4rem)] bg-white">{children}</main>
    </>
  );
}
