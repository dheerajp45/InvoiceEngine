import Link from "next/link";
import { BrandLogo } from "@/app/components/BrandLogo";

/** Shown for share links whose invoice was deleted (or never existed). */
export default function ShareNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <BrandLogo className="text-lg" />
      <h1 className="mt-8 text-2xl font-bold tracking-tight text-gray-900">
        This invoice is no longer available
      </h1>
      <p className="mt-2 max-w-sm text-sm text-gray-600">
        The sender may have deleted it. If you still need it, ask them for a
        new link or a PDF copy.
      </p>
      <Link href="/" className="btn-secondary mt-6">
        About Invoice Engine
      </Link>
    </main>
  );
}
