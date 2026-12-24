import { privatePageMetadata } from "../../../../lib/seo";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { safeNextPath } from "../../../../lib/safe-next";
import { oauthQueryFrom } from "../../../../lib/oauth-flow";
import { googleLoginErrorMessage } from "../../../../lib/auth-errors";
import { clientOrigin } from "../../../../lib/oauth-client-trust";
import SignUpForm from "./SignUpForm";

export const metadata = privatePageMetadata("Create a free account", "/signup");

export default async function SignUpPage({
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
    // Logged in already while an AI tool connects: go to "Allow access?".
    redirect(oauthQuery ? `/consent?${oauthQuery}` : next);
  }

  return (
    <SignUpForm
      next={next}
      oauthQuery={oauthQuery}
      origin={oauthQuery ? clientOrigin(params.redirect_uri) : null}
      initialError={googleLoginErrorMessage(params.error)}
    />
  );
}
