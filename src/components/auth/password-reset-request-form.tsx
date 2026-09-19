"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form/form-error";
import { TextField } from "@/components/form/text-field";
import { authClient } from "@/lib/auth/client";
import { describeAuthError } from "@/lib/auth/errors";
import {
  emailRequestSchema,
  type EmailRequestValues,
} from "@/lib/auth/schemas";
import { reportError } from "@/lib/observability/report-error";

export function PasswordResetRequestForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailRequestValues>({
    resolver: standardSchemaResolver(emailRequestSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: EmailRequestValues) {
    setFormError(null);
    try {
      const result = await authClient.requestPasswordReset({
        email: values.email,
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) {
        setFormError(describeAuthError(result.error));
        return;
      }
      // The endpoint deliberately gives the same response for an unknown email.
      setSent(true);
    } catch (error) {
      reportError(error, {
        feature: "auth",
        operation: "request_password_reset",
      });
      setFormError(
        "We couldn’t reach Noom. Check your connection and try again.",
      );
    }
  }

  if (sent) {
    return (
      <p
        role="status"
        className="text-center text-sm leading-6 text-muted-foreground"
      >
        If that address has an account, we sent a secure reset link. Check your
        inbox and spam folder.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormError>{formError}</FormError>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <Button
        type="submit"
        size="xl"
        className="mt-1 justify-center"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
