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
import { ONBOARDING_START } from "@/lib/auth/routes";
import {
  PASSWORD_MIN_LENGTH,
  signUpSchema,
  type SignUpValues,
} from "@/lib/auth/schemas";
import { reportError } from "@/lib/observability/report-error";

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

    // The API signs the account straight in (`autoSignIn`), so there is a
    // session by the time this resolves and onboarding is the next thing owed.
    // `refresh()` first — after the navigation it would supersede it.
    router.refresh();
    router.replace(ONBOARDING_START);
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
