"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form/form-error";
import { TextField } from "@/components/form/text-field";
import { signIn } from "@/lib/auth/client";
import { describeAuthError } from "@/lib/auth/errors";
import { NEXT_PARAM, safeNextPath } from "@/lib/auth/routes";
import { signInSchema, type SignInValues } from "@/lib/auth/schemas";
import { reportError } from "@/lib/observability/report-error";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: standardSchemaResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: SignInValues) {
    setFormError(null);

    let result: Awaited<ReturnType<typeof signIn.email>>;
    try {
      result = await signIn.email({
        email: values.email,
        password: values.password,
      });
    } catch (error) {
      reportError(error, { feature: "auth", operation: "sign_in" });
      setFormError(
        "We couldn’t reach Noom. Check your connection and try again.",
      );
      return;
    }

    if (result.error) {
      setFormError(describeAuthError(result.error));
      return;
    }

    /**
     * Where to go next is decided on the server, not here. `/library` is the
     * destination; if this account has not finished onboarding, that route's
     * layout redirects it — one rule, in one place, that also covers someone
     * typing the URL in directly.
     *
     * `refresh()` discards the RSC payloads the router cached while signed out,
     * so the shell renders with the new session rather than a stale one — and
     * it goes **before** the navigation. Called after, it starts a second
     * navigation for the route being left, which supersedes the one just
     * requested and leaves the user on the sign-in form.
     */
    router.refresh();
    router.replace(safeNextPath(searchParams.get(NEXT_PARAM)));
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

      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Your password"
        error={errors.password?.message}
        {...register("password")}
      />

      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <Link href="/verify-email" className="font-semibold text-primary hover:underline">
          Need a verification link?
        </Link>
        <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        size="xl"
        className="mt-1 justify-center"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
