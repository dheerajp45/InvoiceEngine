"use client";

import "./globals.css";
import { RouteError } from "./components/RouteError";

/** Last-resort boundary when the root layout itself fails. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-white font-sans antialiased">
        <main>
          <RouteError error={error} reset={reset} />
        </main>
      </body>
    </html>
  );
}
