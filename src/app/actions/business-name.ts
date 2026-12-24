"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

/** Saves only the business name (the quick prompt on an invoice page). */
export async function saveBusinessName(
  name: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please log in again." };
  }
  const businessName = String(name ?? "").trim().slice(0, 200);
  if (!businessName) return { ok: false, error: "Enter your business name." };

  const updated = await prisma.businessSettings.updateMany({
    where: { userId: session.user.id },
    data: { businessName },
  });
  if (updated.count === 0) {
    return { ok: false, error: "Open Settings to add your business details." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
