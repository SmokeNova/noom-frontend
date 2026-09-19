const PENDING_KEY = "noom.auth.pending-verification-email";
const VERIFIED_KEY = "noom.auth.last-verified-email";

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
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(PENDING_KEY, normaliseAuthEmail(email));
}

export function pendingVerificationEmail(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(PENDING_KEY) ?? "";
}

export function rememberVerifiedEmail(email: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(PENDING_KEY);
  window.sessionStorage.setItem(VERIFIED_KEY, normaliseAuthEmail(email));
}

export function verifiedEmail(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(VERIFIED_KEY) ?? "";
}

export function clearVerifiedEmail(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(VERIFIED_KEY);
}

export function forgetPendingVerificationEmail(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(PENDING_KEY);
}
