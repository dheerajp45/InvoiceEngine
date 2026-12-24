import { oauthQueryFrom } from "../../../../lib/oauth-flow";
import PasswordResetRequestForm from "./PasswordResetRequestForm";

export default async function PasswordResetRequestPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Kept when the reset started while connecting an AI tool (lib/oauth-flow.ts).
  const oauthQuery = oauthQueryFrom(await searchParams);
  return <PasswordResetRequestForm oauthQuery={oauthQuery} />;
}
