import type { Metadata } from "next";
import ClaimDraft from "./ClaimDraft";

export const metadata: Metadata = {
  title: "Saving your invoice",
};

type PageProps = { searchParams: Promise<{ guest?: string }> };

/**
 * Landing spot after sign-up/log-in: saves the no-signup try-it draft from
 * this browser, or (with ?guest=) an invoice made in an AI chat.
 */
export default async function ClaimPage({ searchParams }: PageProps) {
  const { guest } = await searchParams;
  return <ClaimDraft guestId={typeof guest === "string" ? guest : undefined} />;
}
