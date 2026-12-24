"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "../../../lib/auth";
import { revokeAiAccess } from "../../../lib/oauth-revoke";

/** Disconnects one AI app for the signed-in user (consent + tokens). */
export async function disconnectAiApp(
  clientId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, error: "Your session has expired. Please log in again." };
  }
  if (typeof clientId !== "string" || !clientId) {
    return { ok: false, error: "Unknown app." };
  }
  await revokeAiAccess(session.user.id, clientId);
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { ok: true };
}
