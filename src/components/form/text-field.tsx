"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { cn } from "@/lib/utils";

/**
 * A labelled text input in the shape the design uses everywhere: a small
 * uppercase mono label over a pill-shaped field, with the error message taking
 * the place of the hint rather than appearing beside it.
 *
 * It wraps `Input` rather than a native `<input>` (per `AGENTS.md`) so the theme
 * tokens, focus ring, disabled state and `aria-invalid` styling all come from
 * one place and keep working when the primary colour changes.
 */
export interface TextFieldProps extends Omit<React.ComponentProps<"input">, "id"> {
  label: string;
  /** Message from validation. Present means the field is in an error state. */
  error?: string;
  /** Shown when there is no error — never both, they compete for the same line. */
  hint?: string;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, className, type, ...props },
  ref,
) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  const fieldProps = {
    ...props,
    id,
    ref,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": message ? messageId : undefined,
    className: cn(
      "h-12 rounded-full px-4.5 text-[15px] font-semibold placeholder:font-medium",
      className,
    ),
  };

  return (
    <div className="flex flex-col gap-2">
      <Label
        htmlFor={id}
        className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase"
      >
        {label}
      </Label>
      {/*
        `type="password"` opts the field into the reveal toggle automatically,
        so every password in the app gets one without each form remembering to
        ask. `PasswordInput` owns the `type` from there — flipping it is the
        whole job — which is why it is not forwarded.
      */}
      {type === "password" ? (
        <PasswordInput {...fieldProps} />
      ) : (
        <Input {...fieldProps} type={type} />
      )}
      {message && (
        <span
          id={messageId}
          role={error ? "alert" : undefined}
          className={cn("px-1 text-[12.5px]", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </span>
      )}
    </div>
  );
});
