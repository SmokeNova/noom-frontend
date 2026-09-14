import { z } from "zod";

/**
 * Form schemas for the auth screens.
 *
 * These **mirror** the API's rules (`auth/password.ts`, `users/dto/`) rather
 * than being the authority on them — the two repositories are separate, so this
 * duplication is the price of the split (§18). Client-side validation is a
 * courtesy that saves a round trip; the server's copy is the control, and it
 * rejects anything this one would have let through.
 */

/**
 * NIST SP 800-63B, length-first: 12 characters minimum and no composition
 * rules. "Must contain a symbol" pushes people towards `Password1!`, which is
 * worse than a long passphrase. The maximum only stops someone posting a
 * megabyte for the server to Argon2.
 */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

const email = z.email("Enter a valid email address").max(254);

const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Use at most ${PASSWORD_MAX_LENGTH} characters`);

/**
 * Sign-in deliberately does not apply the length rule. An account created
 * before a policy change still has to be able to get in, and telling someone
 * their *existing* password is too short is both useless and a hint about what
 * is stored. Empty is the only thing worth catching here.
 */
export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  email,
  password,
});

export const emailRequestSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const onboardingSchema = z.object({
  defaultVisibility: z.enum(["private", "link"]),
  transcriptsEnabled: z.boolean(),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type EmailRequestValues = z.infer<typeof emailRequestSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type OnboardingValues = z.infer<typeof onboardingSchema>;
