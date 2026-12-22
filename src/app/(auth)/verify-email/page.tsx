import { privatePageMetadata } from "../../../../lib/seo";
import { Suspense } from "react";
import { AuthPageLoading } from "@/app/components/auth/AuthPageShell";
import VerifyEmailForm from "./VerifyEmailForm";

export const metadata = privatePageMetadata("Confirm your email", "/verify-email");

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthPageLoading />}>
      <VerifyEmailForm />
    </Suspense>
  );
}