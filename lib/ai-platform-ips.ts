/**
 * Claude and ChatGPT call MCP servers from their own shared servers, so many
 * different people arrive from the same few IPs. A per-IP limit on those would
 * block everyone at once, so callers from these networks skip the per-IP limit
 * (the site-wide daily cap still applies).
 */

/** Anthropic's fixed outbound ranges: https://platform.claude.com/docs/en/api/ip-addresses */
const ANTHROPIC_RANGES = ["160.79.104.0/21", "153.61.208.0/20"];

/** OpenAI's ChatGPT connector ranges, which change: refetched every 6 hours. */
const OPENAI_RANGES_URL = "https://openai.com/chatgpt-connectors.json";
const OPENAI_REFRESH_SECONDS = 6 * 60 * 60;

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n > 255) return null;
    value = value * 256 + n;
  }
  return value;
}

function inRange(ip: number, cidr: string): boolean {
  const [base, bitsText] = cidr.split("/");
  const baseInt = ipv4ToInt(base);
  const bits = Number(bitsText);
  if (baseInt === null || !Number.isInteger(bits) || bits < 0 || bits > 32) return false;
  const size = 2 ** (32 - bits);
  const start = Math.floor(baseInt / size) * size;
  return ip >= start && ip < start + size;
}

async function openAiRanges(): Promise<string[]> {
  try {
    const response = await fetch(OPENAI_RANGES_URL, {
      next: { revalidate: OPENAI_REFRESH_SECONDS },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return [];
    const body = (await response.json()) as { prefixes?: { ipv4Prefix?: string }[] };
    return (body.prefixes ?? [])
      .map((prefix) => prefix.ipv4Prefix)
      .filter((value): value is string => typeof value === "string");
  } catch {
    // List unreachable: those callers just get the normal per-IP limit.
    return [];
  }
}

/** "claude", "chatgpt", or null for a direct caller (Cursor, scripts, ...). */
export async function aiPlatformFor(ip: string): Promise<"claude" | "chatgpt" | null> {
  // "::ffff:1.2.3.4" is an IPv4 address written as IPv6.
  const value = ipv4ToInt(ip.replace(/^::ffff:/i, ""));
  if (value === null) return null;
  if (ANTHROPIC_RANGES.some((cidr) => inRange(value, cidr))) return "claude";
  const openai = await openAiRanges();
  if (openai.some((cidr) => inRange(value, cidr))) return "chatgpt";
  return null;
}
