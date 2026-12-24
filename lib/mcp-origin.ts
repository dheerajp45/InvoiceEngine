import { isKnownHost } from "./oauth-client-trust";

/**
 * Origin check for /api/mcp (MCP Streamable HTTP: servers must reject
 * unexpected browser origins with 403).
 *
 * - No Origin header: allowed. Server-side AI tools and desktop apps don't send one.
 * - This site, the AI tools we document (chatgpt.com, claude.ai, cursor.com, ...)
 *   and anything listed in MCP_ALLOWED_ORIGINS (comma-separated origins): allowed.
 * - localhost: allowed outside production only (MCP Inspector during development).
 */
export function isAllowedMcpOrigin(origin: string | null, siteUrl: string): boolean {
  if (!origin) return true;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.origin === "null") return false;
  try {
    if (url.origin === new URL(siteUrl).origin) return true;
  } catch {
    // Bad site URL config: fall through to the other rules.
  }
  const extra = (process.env.MCP_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
  if (extra.includes(url.origin)) return true;

  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") {
    return process.env.NODE_ENV !== "production";
  }
  return url.protocol === "https:" && isKnownHost(host);
}
