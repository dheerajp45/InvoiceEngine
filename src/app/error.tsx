"use client";

import { RouteError } from "./components/RouteError";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-white">
      <RouteError error={error} reset={reset} />
    </main>
  );
}
