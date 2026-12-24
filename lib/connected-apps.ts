import { prisma } from "./prisma";
import { clientOrigin, type ClientTrust } from "./oauth-client-trust";

export type ConnectedApp = {
  clientId: string;
  /** Name the app registered with; not proof of who it is (see returnHost). */
  name: string;
  /** Where Allow sends the browser back to, e.g. "chatgpt.com". */
  returnHost: string | null;
  trust: ClientTrust;
  connectedAt: Date;
  lastUsedAt: Date | null;
};

/**
 * AI apps (OAuth clients) this user has allowed and not disconnected.
 * "Last used" is the newest token issued to the app, which happens on every
 * refresh, so it is a close guide rather than an exact last call.
 */
export async function listConnectedApps(userId: string): Promise<ConnectedApp[]> {
  const consents = await prisma.oauthConsent.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: {
      clientId: true,
      createdAt: true,
      oauthclient: { select: { name: true, redirectUris: true } },
    },
  });
  if (consents.length === 0) return [];

  const clientIds = [...new Set(consents.map((c) => c.clientId))];
  const lastTokens = await prisma.oauthAccessToken.groupBy({
    by: ["clientId"],
    where: { userId, clientId: { in: clientIds } },
    _max: { createdAt: true },
  });
  const lastUsed = new Map(lastTokens.map((t) => [t.clientId, t._max.createdAt]));

  const seen = new Set<string>();
  const apps: ConnectedApp[] = [];
  for (const consent of consents) {
    if (seen.has(consent.clientId)) continue;
    seen.add(consent.clientId);
    const origin = clientOrigin(consent.oauthclient.redirectUris[0]);
    apps.push({
      clientId: consent.clientId,
      name: consent.oauthclient.name?.trim() || "Unnamed app",
      returnHost: origin.returnHost,
      trust: origin.trust,
      connectedAt: consent.createdAt,
      lastUsedAt: lastUsed.get(consent.clientId) ?? null,
    });
  }
  return apps;
}
