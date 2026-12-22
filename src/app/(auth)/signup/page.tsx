import { privatePageMetadata } from "../../../../lib/seo";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { safeNextPath } from "../../../../lib/safe-next";
import SignUpForm from "./SignUpForm";

export const metadata = privatePageMetadata("Create a free account", "/signup");

export default async function SignUpPage({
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

  return <SignUpForm next={next} />;
}
