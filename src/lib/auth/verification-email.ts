const PENDING_KEY = "noom.auth.pending-verification-email";
const VERIFIED_KEY = "noom.auth.last-verified-email";

/**
 * Storage is a convenience for carrying a non-sensitive address between auth
 * screens, never a prerequisite for completing authentication. Browsers can
 * deny access to sessionStorage (for example in hardened/private contexts), so
 * every caller must degrade to an empty value instead of stranding a newly
 * created or newly verified account on the current screen.
 */
function authStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function read(key: string): string {
  try {
    return authStorage()?.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function write(key: string, value: string): void {
  try {
    authStorage()?.setItem(key, value);
  } catch {
    // The auth flow continues; the next screen will ask for the address again.
  }
}

function remove(key: string): void {
  try {
    authStorage()?.removeItem(key);
  } catch {
    // Storage is optional and may be unavailable for the whole session.
  }
}

export function normaliseAuthEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function maskEmail(email: string): string {
  const normalised = normaliseAuthEmail(email);
  const at = normalised.lastIndexOf("@");
  if (at <= 0) return normalised;

  const local = normalised.slice(0, at);
  const domain = normalised.slice(at + 1);
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(3, Math.min(8, local.length - visible.length)))}@${domain}`;
}

export function rememberPendingVerificationEmail(email: string): void {
  write(PENDING_KEY, normaliseAuthEmail(email));
}

export function pendingVerificationEmail(): string {
  return read(PENDING_KEY);
}

export function rememberVerifiedEmail(email: string): void {
  remove(PENDING_KEY);
  write(VERIFIED_KEY, normaliseAuthEmail(email));
}

export function verifiedEmail(): string {
  return read(VERIFIED_KEY);
}

export function clearVerifiedEmail(): void {
  remove(VERIFIED_KEY);
}

export function forgetPendingVerificationEmail(): void {
  remove(PENDING_KEY);
}
