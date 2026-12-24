type AuthClientError = {
  status?: number;
  message?: string;
};

export const TOO_MANY_ATTEMPTS_MESSAGE =
  "Too many attempts. Please wait a few minutes and try again.";

export function isRateLimited(error?: AuthClientError | null): boolean {
  return error?.status === 429;
}

/** User-facing message for a Better Auth client error. */
export function authErrorMessage(
  error: AuthClientError | null | undefined,
  fallback: string
): string {
  if (isRateLimited(error)) return TOO_MANY_ATTEMPTS_MESSAGE;
  return error?.message || fallback;
}

/**
 * Text for ?error=<code> after a Google login comes back without signing in
 * (GoogleButton's errorCallbackURL). Null when there's no error.
 */
export function googleLoginErrorMessage(code: unknown): string | null {
  if (typeof code !== "string" || !code) return null;
  switch (code) {
    case "account_not_linked":
    case "unable_to_link_account":
      return "That Google account matches an account here whose email isn't confirmed yet. Log in with your email and password, or confirm your email first, then use Google.";
    case "access_denied":
      return "Google login was cancelled. You can try again or use your email.";
    default:
      return "Google login didn't work. Please try again or use your email.";
  }
}
