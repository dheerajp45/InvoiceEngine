/**
 * Accepts only same-site paths ("/claim", "/invoice/abc?x=1") for post-login
 * redirects, so a crafted ?next= can never send someone to another site.
 */
export function safeNextPath(raw: unknown, fallback = "/dashboard"): string {
  if (typeof raw !== "string") return fallback;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }
  return value;
}

/** Appends ?next= to an auth page link, leaving the default destination implicit. */
export function withNext(path: string, next?: string | null): string {
  return next && next !== "/dashboard"
    ? `${path}?next=${encodeURIComponent(next)}`
    : path;
}
