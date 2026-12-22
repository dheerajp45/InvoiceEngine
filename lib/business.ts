import { headers } from "next/headers";
import { currencyFromRequest, DEFAULT_CURRENCY } from "./money";
import { prisma } from "./prisma";

export { DEFAULT_CURRENCY };

export function isBusinessProfileComplete(
  business: { businessName?: string | null } | null | undefined
) {
  return Boolean(business?.businessName?.trim());
}

/** Best guess at the visitor's home currency; USD when no request context exists. */
async function guessCurrency() {
  try {
    return currencyFromRequest(await headers());
  } catch {
    return DEFAULT_CURRENCY;
  }
}

export async function ensureBusinessSettings(userId: string) {
  const existing = await prisma.businessSettings.findUnique({
    where: { userId },
  });
  if (existing) return existing;

  return prisma.businessSettings.upsert({
    where: { userId },
    create: {
      userId,
      currency: await guessCurrency(),
    },
    update: {},
  });
}
