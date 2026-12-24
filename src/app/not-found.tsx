import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/app/components/BrandLogo";
import { buildCanonical, siteConfig } from "../../lib/seo";

const NOT_FOUND_DESCRIPTION =
  "This page doesn't exist on Invoice Engine or may have been moved.";

// Own description and social preview, so a pasted broken link doesn't show
// the homepage's title and URL. No og:url: a 404 has no canonical address.
export const metadata: Metadata = {
  title: "Page not found",
  description: NOT_FOUND_DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `Page not found | ${siteConfig.name}`,
    description: NOT_FOUND_DESCRIPTION,
    images: [{ url: buildCanonical(siteConfig.ogImage), width: 1197, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Page not found | ${siteConfig.name}`,
    description: NOT_FOUND_DESCRIPTION,
  },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
      <BrandLogo className="text-2xl" />
      <h1 className="mt-8 text-4xl font-bold tracking-tight text-gray-900">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-center text-sm text-gray-600">
        The page you&apos;re looking for doesn&apos;t exist or may have been
        moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn-primary">
          Go home
        </Link>
        <Link href="/signin" className="btn-secondary">
          Log in
        </Link>
      </div>
    </div>
  );
}