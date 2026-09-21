"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { FormError } from "@/components/form/form-error";
import { TextField } from "@/components/form/text-field";
import { authClient } from "@/lib/auth/client";
import { describeAuthError } from "@/lib/auth/errors";
import { emailRequestSchema } from "@/lib/auth/schemas";
import {
  forgetPendingVerificationEmail,
  maskEmail,
  normaliseAuthEmail,
  pendingVerificationEmail,
  rememberPendingVerificationEmail,
  rememberVerifiedEmail,
} from "@/lib/auth/verification-email";
import { reportError } from "@/lib/observability/report-error";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SEC = 60;

export function EmailVerificationForm() {
  const router = useRouter();
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const [hydrated, setHydrated] = useState(false);
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const actionInFlight = useRef(false);
  const busy = isSending || isVerifying;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const remembered = pendingVerificationEmail();
      if (remembered) {
        setEmail(remembered);
        setCodeSent(true);
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timeout = window.setTimeout(
      () => setCooldown((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timeout);
  }, [cooldown]);

  async function sendCode(rawEmail: string) {
    if (actionInFlight.current) return;

    const parsed = emailRequestSchema.safeParse({ email: rawEmail });
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      );
      return;
    }

    const target = normaliseAuthEmail(parsed.data.email);
    setFormError(null);
    setStatus(null);
    actionInFlight.current = true;
    setIsSending(true);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: target,
        type: "email-verification",
      });
      if (result.error) {
        setFormError(describeAuthError(result.error));
        return;
      }

      rememberPendingVerificationEmail(target);
      setEmail(target);
      setCodeSent(true);
      setOtp("");
      setCooldown(RESEND_COOLDOWN_SEC);
      setStatus(
        "If that address has an unverified account, a fresh code is on the way.",
      );
    } catch (error) {
      reportError(error, {
        feature: "auth",
        operation: "send_verification_otp",
      });
      setFormError(
        "We couldn’t reach Noom. Check your connection and try again.",
      );
    } finally {
      actionInFlight.current = false;
      setIsSending(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actionInFlight.current) return;
    if (otp.length !== CODE_LENGTH) {
      setFormError("Enter the complete six-digit code.");
      return;
    }

    setFormError(null);
    setStatus(null);
    actionInFlight.current = true;
    setIsVerifying(true);
    try {
      const result = await authClient.emailOtp.verifyEmail({ email, otp });
      if (result.error) {
        setFormError(describeAuthError(result.error));
        return;
      }

      rememberVerifiedEmail(email);
      router.replace("/login?verified=1");
    } catch (error) {
      reportError(error, { feature: "auth", operation: "verify_email_otp" });
      setFormError(
        "We couldn’t reach Noom. Check your connection and try again.",
      );
    } finally {
      actionInFlight.current = false;
      setIsVerifying(false);
    }
  }

  function useDifferentEmail() {
    if (actionInFlight.current) return;
    forgetPendingVerificationEmail();
    setEmail("");
    setOtp("");
    setCodeSent(false);
    setCooldown(0);
    setFormError(null);
    setStatus(null);
  }

  if (!hydrated) {
    return (
      <div
        className="flex min-h-32 items-center justify-center"
        aria-label="Loading verification"
      >
        <Spinner className="size-6" />
      </div>
    );
  }

  if (!codeSent) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void sendCode(email);
        }}
        noValidate
        className="flex flex-col gap-4"
      >
        <FormError>{formError}</FormError>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={busy}
        />
        <Button
          type="submit"
          size="xl"
          className="mt-1 justify-center"
          disabled={busy}
        >
          {isSending ? "Sending code…" : "Send verification code"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} noValidate className="flex flex-col gap-5">
      <FormError>{formError}</FormError>

      <div className="rounded-2xl border border-border bg-card px-4 py-3 text-center text-[13.5px] leading-6 text-muted-foreground">
        Code sent to{" "}
        <span className="font-bold text-foreground">{maskEmail(email)}</span>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Label
          htmlFor={inputId}
          className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase"
        >
          Verification code
        </Label>
        <InputOTP
          id={inputId}
          name="otp"
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={otp}
          onChange={setOtp}
          disabled={busy}
          aria-invalid={formError ? true : undefined}
          aria-describedby={hintId}
          containerClassName="justify-center"
        >
          <InputOTPGroup>
            {[0, 1, 2].map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={formError ? true : undefined}
                className="size-12 rounded-none text-xl font-extrabold first:rounded-l-xl last:rounded-r-xl sm:size-13"
              />
            ))}
          </InputOTPGroup>
          <InputOTPSeparator className="mx-1 text-muted-foreground" />
          <InputOTPGroup>
            {[3, 4, 5].map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={formError ? true : undefined}
                className="size-12 rounded-none text-xl font-extrabold first:rounded-l-xl last:rounded-r-xl sm:size-13"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <p
          id={hintId}
          className="text-center text-[12.5px] leading-5 text-muted-foreground"
        >
          The code expires after 5 minutes. Only the newest code will work.
        </p>
      </div>

      {status && (
        <p
          role="status"
          className="text-center text-[13px] leading-5 text-muted-foreground"
        >
          {status}
        </p>
      )}

      <Button
        type="submit"
        size="xl"
        className="justify-center"
        disabled={busy}
      >
        {isVerifying ? "Verifying…" : "Verify email"}
      </Button>

      <div className="flex flex-wrap items-center justify-center gap-x-1 text-[13px] text-muted-foreground">
        <span>Didn’t receive it?</span>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto px-1 py-1"
          disabled={busy || cooldown > 0}
          onClick={() => void sendCode(email)}
        >
          {isSending
            ? "Sending…"
            : cooldown > 0
              ? `Resend in 0:${String(cooldown).padStart(2, "0")}`
              : "Resend code"}
        </Button>
        <span aria-hidden="true">·</span>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto px-1 py-1"
          disabled={busy}
          onClick={useDifferentEmail}
        >
          Change email
        </Button>
      </div>
    </form>
  );
}
