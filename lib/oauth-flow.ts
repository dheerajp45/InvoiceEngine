/**
 * When an AI tool (ChatGPT, Claude, ...) connects to Invoice Engine, Better
 * Auth sends the person to /signin or /consent with a signed copy of the
 * tool's request in the query string (client_id, ..., sig). These helpers spot
 * that, so the pages can carry it along instead of doing their usual redirect.
 */

type QueryInput = Record<string, string | string[] | undefined>;

/** The signed request as a query string, or null on a normal visit. */
export function oauthQueryFrom(params: QueryInput): string | null {
  if (typeof params.sig !== "string" || typeof params.client_id !== "string") {
    return null;
  }
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    // ?error= is added by a failed Google login; it isn't part of the request.
    if (key === "error") continue;
    // Better Auth signs repeated keys (ba_param=...&ba_param=...), which Next
    // hands over as arrays. Dropping them breaks the signature, so the
    // connect can't resume after switching between log in and sign up.
    if (typeof value === "string") query.append(key, value);
    else if (Array.isArray(value)) value.forEach((v) => query.append(key, v));
  }
  return query.toString();
}

/**
 * Same as oauthQueryFrom, for a browser URL (client components). Leaves out
 * keys that belong to the current page, like the password-reset token.
 */
export function oauthQueryFromSearch(
  search: string | URLSearchParams,
  omit: string[] = ["token", "error"]
): string | null {
  const params = new URLSearchParams(search);
  if (!params.get("sig") || !params.get("client_id")) return null;
  const query = new URLSearchParams();
  params.forEach((value, key) => {
    if (!omit.includes(key)) query.append(key, value);
  });
  return query.toString();
}
