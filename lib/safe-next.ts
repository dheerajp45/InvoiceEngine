/**
 * Accepts only same-site paths ("/claim", "/invoice/abc?x=1") for post-login
 * redirects, so a crafted ?next= can never send someone to another site.
 */
export function safeNextPath(raw: unknown, fallback = "/dashboard"): string {
  if (typeof raw !== "string") return fallback;
  const value = raw.trim();
  // Control characters (tab, newline...) are dropped by URL parsing, so
  // "/\t/evil.example" would become "//evil.example". Reject them outright.
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }
  // Final check: resolved against a dummy origin it must stay on that origin.
  try {
    const base = "https://same-site.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

/** Appends ?next= to an auth page link, leaving the default destination implicit. */
export function withNext(path: string, next?: string | null): string {
  return next && next !== "/dashboard"
    ? `${path}?next=${encodeURIComponent(next)}`
    : path;
}
