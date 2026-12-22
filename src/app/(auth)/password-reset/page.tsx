import { privatePageMetadata } from "../../../../lib/seo";
import { Suspense } from "react";
import { AuthPageLoading } from "@/app/components/auth/AuthPageShell";
import PasswordResetForm from "./PasswordResetForm";

export const metadata = privatePageMetadata("Choose a new password", "/password-reset");

export default function PasswordResetPage() {
  return (
    <Suspense fallback={<AuthPageLoading />}>
      <PasswordResetForm />
    </Suspense>
  );
}