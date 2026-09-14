"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form/form-error";
import { TextField } from "@/components/form/text-field";
import { authClient } from "@/lib/auth/client";
import { describeAuthError } from "@/lib/auth/errors";
import { PASSWORD_MIN_LENGTH, resetPasswordSchema, type ResetPasswordValues } from "@/lib/auth/schemas";
import { reportError } from "@/lib/observability/report-error";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [token] = useState(() => searchParams.get("token"));
  const [linkError] = useState(() => searchParams.get("error"));
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: standardSchemaResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (token || linkError) {
      // The token is single-use; keep it out of subsequent navigations and logs.
      window.history.replaceState(window.history.state, "", "/reset-password");
    }
  }, [token, linkError]);

  async function onSubmit(values: ResetPasswordValues) {
    if (!token) return;
    setFormError(null);
    try {
      const result = await authClient.resetPassword({ newPassword: values.password, token });
      if (result.error) {
        setFormError(describeAuthError(result.error));
        return;
      }
      setDone(true);
    } catch (error) {
      reportError(error, { feature: "auth", operation: "reset_password" });
      setFormError("We couldn’t reach Noom. Check your connection and try again.");
    }
  }

  if (done) {
    return (
      <div role="status" className="flex flex-col gap-4 text-center text-sm text-muted-foreground">
        <p>Your password has been changed. Sign in with your new password.</p>
        <Button render={<Link href="/login" />} size="xl">Sign in</Button>
      </div>
    );
  }

  if (!token || linkError) {
    return (
      <div className="flex flex-col gap-4 text-center text-sm text-muted-foreground">
        <p>This reset link is invalid or has expired.</p>
        <Button render={<Link href="/forgot-password" />} size="xl">Request a new link</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <FormError>{formError}</FormError>
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 12 characters"
        hint={`Use ${PASSWORD_MIN_LENGTH} characters or more.`}
        error={errors.password?.message}
        {...register("password")}
      />
      <TextField
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        placeholder="Enter it again"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" size="xl" className="mt-1 justify-center" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}
