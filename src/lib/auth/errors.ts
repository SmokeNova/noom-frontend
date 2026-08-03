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
 * 2. **No "forgot password?" anywhere.** There is no domain and so no
 *    transactional email, which means no reset link can be delivered (§7.2.1).
 *    Offering the link would send people down a corridor with no door.
 */
export interface AuthClientError {
  status?: number;
  code?: string;
  message?: string;
}

const GENERIC = "Something went wrong. Try again.";

export function describeAuthError(error: AuthClientError | null | undefined): string {
  if (!error) return GENERIC;

  if (error.status === 429) {
    return "Too many attempts. Wait a few minutes and try again.";
  }

  if (error.status === 503 || error.status === 502 || error.status === 504) {
    return "We can't reach the server right now. Try again in a moment.";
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
    default:
      return error.message ?? GENERIC;
  }
}
