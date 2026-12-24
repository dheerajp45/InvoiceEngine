import { privatePageMetadata } from "../../../../lib/seo";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { safeNextPath } from "../../../../lib/safe-next";
import { oauthQueryFrom } from "../../../../lib/oauth-flow";
import { googleLoginErrorMessage } from "../../../../lib/auth-errors";
import { clientOrigin } from "../../../../lib/oauth-client-trust";
import SignInForm from "./SignInForm";

export const metadata = privatePageMetadata("Log in", "/signin");

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  // Opened by an AI tool connecting to Invoice Engine (see lib/oauth-flow.ts).
  const oauthQuery = oauthQueryFrom(params);
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    // Already logged in (e.g. in another tab) while an AI tool is connecting:
    // skip the form and go straight to "Allow access?" with the same signed
    // request, which the consent step checks itself.
    redirect(oauthQuery ? `/consent?${oauthQuery}` : next);
  }

  return (
    <SignInForm
      next={next}
      oauthQuery={oauthQuery}
      origin={oauthQuery ? clientOrigin(params.redirect_uri) : null}
      initialError={googleLoginErrorMessage(params.error)}
    />
  );
}
