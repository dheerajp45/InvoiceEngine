/**
 * What the sign-in and consent pages can safely say about a connecting app.
 *
 * An app's *name* is whatever it typed when it registered itself, so anyone
 * can call their app "ChatGPT". Where the browser is sent back to after Allow
 * (redirect_uri, part of the signed request) is what decides who gets access,
 * so that is what we show and judge.
 */

export type ClientTrust = "known" | "local" | "unknown";

export type ClientOrigin = {
  /** e.g. "chatgpt.com", or null when the request has no usable redirect. */
  returnHost: string | null;
  trust: ClientTrust;
};

/** Sites of AI tools we document on /connect. Subdomains count too. */
const KNOWN_HOSTS = [
  "chatgpt.com",
  "openai.com",
  "claude.ai",
  "claude.com",
  "anthropic.com",
  "cursor.com",
  "cursor.sh",
];

export function isKnownHost(host: string) {
  return KNOWN_HOSTS.some((known) => host === known || host.endsWith(`.${known}`));
}

export function clientOrigin(redirectUri: unknown): ClientOrigin {
  if (typeof redirectUri !== "string" || !redirectUri) {
    return { returnHost: null, trust: "unknown" };
  }
  try {
    const url = new URL(redirectUri);
    // Desktop apps and CLIs (Claude Code, Cursor) listen on this computer
    // or use their own app scheme, e.g. cursor://.
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      const scheme = url.protocol.replace(/:$/, "");
      return { returnHost: `${scheme}:// app`, trust: scheme === "cursor" ? "known" : "local" };
    }
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") {
      return { returnHost: "an app on this computer", trust: "local" };
    }
    return { returnHost: host, trust: isKnownHost(host) ? "known" : "unknown" };
  } catch {
    return { returnHost: null, trust: "unknown" };
  }
}
