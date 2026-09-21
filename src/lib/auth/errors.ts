/**
 * Turns a Better Auth client error into something worth showing a person.
 *
 * Two rules shape the copy below:
 *
 * 1. **Sign-in never says which half was wrong.** "That email and password
 *    don't match" covers both an unknown address and a bad password, because
 *    distinguishing them turns the form into an account-enumeration oracle. The
 *    API already answers identically in both cases; this keeps the UI from
 *    undoing that.
 * 2. Verification and reset failures should explain the next action without
 *    exposing account existence.
 */
export interface AuthClientError {
  status?: number;
  code?: string;
  message?: string;
}

const GENERIC = "Something went wrong. Try again.";

export function describeAuthError(
  error: AuthClientError | null | undefined,
): string {
  if (!error) return GENERIC;

  if (error.status === 429) {
    return "Too many attempts. Wait a few minutes and try again.";
  }

  if (error.status === 503 || error.status === 502 || error.status === 504) {
    return "Noom is unavailable right now. Try again in a moment.";
  }

  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_EMAIL":
    case "INVALID_PASSWORD":
      return "That email and password don't match.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with that email already exists. Sign in instead.";
    case "PASSWORD_TOO_SHORT":
      return "That password is too short.";
    case "PASSWORD_TOO_LONG":
      return "That password is too long.";
    case "EMAIL_NOT_VERIFIED":
      return "Verify your email before signing in. Check your inbox or request a new code.";
    case "INVALID_OTP":
      return "That code isn’t correct. Check the email and try again.";
    case "OTP_EXPIRED":
      return "That code has expired. Request a new one.";
    case "TOO_MANY_ATTEMPTS":
      return "That code can’t be used after too many attempts. Request a new one.";
    case "INVALID_TOKEN":
    case "TOKEN_EXPIRED":
      return "That link has expired or has already been used. Request a new one.";
    default:
      return error.message ?? GENERIC;
  }
}
