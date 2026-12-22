import { privatePageMetadata } from "../../../../lib/seo";

export const metadata = privatePageMetadata(
  "Reset your password",
  "/password-reset-request"
);

export default function PasswordResetRequestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
