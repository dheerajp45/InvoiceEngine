"use client";

import { authClient } from "../../../lib/auth-client";
import { BrandLogo } from "./BrandLogo";

export default function BrandLogoLink() {
  const { data: session } = authClient.useSession();
  const href = session?.user ? "/dashboard" : "/";

  // Slightly smaller on phones so headers fit at 320px.
  return <BrandLogo asLink href={href} className="text-base sm:text-lg" />;
}