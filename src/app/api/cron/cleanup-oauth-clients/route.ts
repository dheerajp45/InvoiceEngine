import { timingSafeEqual } from "node:crypto";
import { prisma } from "../../../../../lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Unused self-registered AI apps older than this are removed. */
const MAX_AGE_DAYS = 30;

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/**
 * Daily clean-up (vercel.json crons). Anyone can register an OAuth client
 * (dynamic client registration, which ChatGPT and Claude need), so abandoned
 * registrations pile up. This removes clients that:
 * - registered themselves (no owning user) more than 30 days ago,
 * - aren't URL-based client metadata documents (those are re-fetched, not stored by us),
 * - and were never used: no consent, no access or refresh tokens.
 * Their resource links cascade. Connected apps are never touched.
 */
export async function GET(request: Request) {
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cutoff = new Date(Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000);
  const result = await prisma.oauthClient.deleteMany({
    where: {
      userId: null,
      createdAt: { lt: cutoff },
      NOT: { clientId: { startsWith: "https://" } },
      oauthconsents: { none: {} },
      oauthaccesstokens: { none: {} },
      oauthrefreshtokens: { none: {} },
    },
  });

  return Response.json({ deleted: result.count, olderThan: cutoff.toISOString() });
}
