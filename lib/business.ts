import { headers } from "next/headers";
import { currencyFromRequest, DEFAULT_CURRENCY } from "./money";
import { DEFAULT_PDF_TEMPLATE } from "./pdf-templates";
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

/**
 * Reads business settings without creating them. Read-only paths (AI-tool
 * lookups, public share pages) use this so a request never writes to the
 * account or picks the owner's currency from a visitor's (or an AI vendor's)
 * location. Returns null when the user hasn't been set up yet.
 */
export async function findBusinessSettings(userId: string) {
  return prisma.businessSettings.findUnique({ where: { userId } });
}

/** Settings for display: the saved row, or unsaved defaults when there is none. */
export async function getBusinessSettingsOrDefault(userId: string) {
  const existing = await findBusinessSettings(userId);
  if (existing) return existing;
  // Fixed time, so caches (the share PDF's ETag) stay stable until settings exist.
  const now = new Date(0);
  return {
    id: "",
    businessName: null,
    address: null,
    taxInfo: null,
    currency: DEFAULT_CURRENCY,
    numberLocale: null,
    logoUrl: null,
    pdfTemplate: DEFAULT_PDF_TEMPLATE as string,
    userId,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Creates settings with a currency the caller already knows (for example the
 * one an AI tool was told), instead of guessing from request headers.
 */
export async function ensureBusinessSettingsWithCurrency(userId: string, currency: string) {
  return prisma.businessSettings.upsert({
    where: { userId },
    create: { userId, currency },
    update: {},
  });
}

/** For signed-in pages in the browser: creates settings on first visit. */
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
