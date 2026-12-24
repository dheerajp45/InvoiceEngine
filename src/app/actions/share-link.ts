"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

/**
 * Turns off the current share link by giving the invoice a new public id.
 * The old /share/... page and PDF link stop working at once; the new link
 * works the same way as before.
 */
export async function resetShareLink(
  invoiceId: string
): Promise<{ ok: true; publicId: string } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please log in again." };
  }
  const publicId = randomBytes(16).toString("base64url");
  const result = await prisma.invoice.updateMany({
    where: { id: invoiceId, userId: session.user.id },
    data: { publicId },
  });
  if (result.count === 0) {
    return { ok: false, error: "Invoice not found." };
  }
  revalidatePath(`/invoice/${invoiceId}`);
  revalidatePath("/dashboard");
  return { ok: true, publicId };
}
