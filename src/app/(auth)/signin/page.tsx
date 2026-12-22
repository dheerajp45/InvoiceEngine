import { privatePageMetadata } from "../../../../lib/seo";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { safeNextPath } from "../../../../lib/safe-next";
import SignInForm from "./SignInForm";

export const metadata = privatePageMetadata("Log in", "/signin");

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNextPath((await searchParams).next);
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    redirect(next);
  }

  return <SignInForm next={next} />;
}
