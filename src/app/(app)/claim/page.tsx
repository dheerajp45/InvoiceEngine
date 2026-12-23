import type { Metadata } from "next";
import ClaimDraft from "./ClaimDraft";

export const metadata: Metadata = {
  title: "Saving your invoice",
};

/** Landing spot after sign-up/log-in from the no-signup try-it section. */
export default function ClaimPage() {
  return <ClaimDraft />;
}
