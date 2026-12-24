import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../lib/auth";
import { oauthQueryFrom } from "../../../lib/oauth-flow";
import { clientOrigin } from "../../../lib/oauth-client-trust";
import { privatePageMetadata } from "../../../lib/seo";
import ConsentForm from "./ConsentForm";

export const metadata = privatePageMetadata("Allow access", "/consent");

/**
 * "Allow access?" step when an AI tool (ChatGPT, Claude, ...) connects to an
 * Invoice Engine account. Better Auth sends people here after they sign in.
 */
export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const oauthQuery = oauthQueryFrom(params);
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect(oauthQuery ? `/signin?${oauthQuery}` : "/signin");
  }

  return (
    <ConsentForm
      clientId={typeof params.client_id === "string" ? params.client_id : null}
      email={session.user.email}
      hasRequest={Boolean(oauthQuery)}
      origin={clientOrigin(params.redirect_uri)}
    />
  );
}
