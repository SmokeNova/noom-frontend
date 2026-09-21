"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form/form-error";
import { TextField } from "@/components/form/text-field";
import { signUp } from "@/lib/auth/client";
import { describeAuthError } from "@/lib/auth/errors";
import {
  PASSWORD_MIN_LENGTH,
  signUpSchema,
  type SignUpValues,
} from "@/lib/auth/schemas";
import { reportError } from "@/lib/observability/report-error";
import { rememberPendingVerificationEmail } from "@/lib/auth/verification-email";

export function SignUpForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: standardSchemaResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values: SignUpValues) {
    setFormError(null);

    let result: Awaited<ReturnType<typeof signUp.email>>;
    try {
      result = await signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });
    } catch (error) {
      reportError(error, { feature: "auth", operation: "sign_up" });
      setFormError(
        "We couldn’t reach Noom. Check your connection and try again.",
      );
      return;
    }

    if (result.error) {
      setFormError(describeAuthError(result.error));
      return;
    }

    // Better Auth gives the same response for a new or existing address, and
    // neither response creates a session. Only the non-sensitive address is
    // carried to the OTP page; the password never leaves this form's state.
    rememberPendingVerificationEmail(values.email);
    router.replace("/verify-email");
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormError>{formError}</FormError>

      <TextField
        label="Full name"
        autoComplete="name"
        placeholder="Maya Kern"
        error={errors.name?.message}
        {...register("name")}
      />

      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 12 characters"
        error={errors.password?.message}
        /**
         * Length is the only rule, so it is the only thing said. Composition
         * requirements push people towards `Password1!`, which is weaker than a
         * long passphrase — and a rule the server does not enforce would be a
         * lie besides.
         */
        hint={`Use ${PASSWORD_MIN_LENGTH} characters or more.`}
        {...register("password")}
      />

      <Button
        type="submit"
        size="xl"
        className="mt-1 justify-center"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating your account…" : "Create account"}
      </Button>
    </form>
  );
}
