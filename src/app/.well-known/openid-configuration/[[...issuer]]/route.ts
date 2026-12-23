import { oauthProviderOpenIdConfigMetadata } from "@better-auth/oauth-provider";
import { auth } from "../../../../../lib/auth";

/** OpenID Connect discovery for AI tools that look here instead of RFC 8414. */
export const GET = oauthProviderOpenIdConfigMetadata(auth);
