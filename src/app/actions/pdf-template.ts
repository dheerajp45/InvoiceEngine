"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "../../../lib/auth";
import { ensureBusinessSettings } from "../../../lib/business";
import { prisma } from "../../../lib/prisma";
import { isPdfTemplate } from "../../../lib/pdf-templates";

/** Saves the invoice PDF layout for the signed-in user's business. */
export async function savePdfTemplate(
  template: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please log in again." };
  }
  if (!isPdfTemplate(template)) {
    return { ok: false, error: "Pick one of the PDF styles." };
  }

  await ensureBusinessSettings(session.user.id);
  await prisma.businessSettings.update({
    where: { userId: session.user.id },
    data: { pdfTemplate: template },
  });
  revalidatePath("/settings");
  return { ok: true };
}
