import { prisma } from "./prisma";

/**
 * Cuts off connected AI apps (MCP / OAuth clients) for one user: removes the
 * consent and marks their refresh and access tokens revoked. Access tokens are
 * JWTs checked locally, so /api/mcp also requires a live consent (see
 * hasActiveConsent) — that makes this take effect on the next tool call.
 *
 * Pass clientId to disconnect one app, or leave it out to disconnect all.
 */
export async function revokeAiAccess(userId: string, clientId?: string) {
  const where = clientId ? { userId, clientId } : { userId };
  const now = new Date();
  await prisma.$transaction([
    prisma.oauthConsent.deleteMany({ where }),
    prisma.oauthRefreshToken.updateMany({
      where: { ...where, revoked: null },
      data: { revoked: now },
    }),
    prisma.oauthAccessToken.updateMany({
      where: { ...where, revoked: null },
      data: { revoked: now },
    }),
  ]);
}

/** True while the user still allows this AI app (consent not removed). */
export async function hasActiveConsent(userId: string, clientId: string) {
  const consent = await prisma.oauthConsent.findFirst({
    where: { userId, clientId },
    select: { id: true },
  });
  return consent !== null;
}
