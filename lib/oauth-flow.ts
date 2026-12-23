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
    if (typeof value === "string") query.set(key, value);
  }
  return query.toString();
}
