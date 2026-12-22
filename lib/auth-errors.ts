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
