import { oauthProviderAuthServerMetadata } from "@better-auth/oauth-provider";
import { auth } from "../../../../../lib/auth";

/**
 * RFC 8414 metadata, so AI tools can find the sign-in endpoints. Served at the
 * root and at /api/auth (the issuer path), since clients try both.
 */
export const GET = oauthProviderAuthServerMetadata(auth);
