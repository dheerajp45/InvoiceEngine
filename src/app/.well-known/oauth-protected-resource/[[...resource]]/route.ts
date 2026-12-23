import { auth } from "../../../../../lib/auth";

/**
 * RFC 9728 metadata for /api/mcp: tells AI tools which server signs them in.
 * The MCP plugin builds it; Better Auth only sees requests we hand it.
 */
export function GET(request: Request) {
  return auth.handler(request);
}
