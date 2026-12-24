import { prisma } from "./prisma";

/**
 * Fixed-window rate limit stored in Postgres (the "rateLimit" table Better
 * Auth also uses), so it holds across Vercel's serverless instances and
 * survives redeploys. One atomic statement per check.
 *
 * Keys are prefixed "app:" to stay apart from Better Auth's own keys.
 * lastRequest holds the start of the current window (ms since epoch).
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  const now = Date.now();
  const id = `app:${key}`;
  const [row] = await prisma.$queryRaw<{ count: number; windowStart: bigint }[]>`
    INSERT INTO "rateLimit" ("id", "key", "count", "lastRequest")
    VALUES (${id}, ${id}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN ${now} - "rateLimit"."lastRequest" >= ${windowMs}
                     THEN 1 ELSE "rateLimit"."count" + 1 END,
      "lastRequest" = CASE WHEN ${now} - "rateLimit"."lastRequest" >= ${windowMs}
                     THEN ${now} ELSE "rateLimit"."lastRequest" END
    RETURNING "count", "lastRequest" AS "windowStart"`;

  if (row.count <= limit) return { ok: true };
  const resetAt = Number(row.windowStart) + windowMs;
  return { ok: false, retryAfterSec: Math.max(1, Math.ceil((resetAt - now) / 1000)) };
}
