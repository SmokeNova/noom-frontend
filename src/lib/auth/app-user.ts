import type { Me } from "@/lib/auth/dal";

/** What the app shell needs to show about the person signed in. */
export interface AppUser {
  name: string;
  email: string;
  initials: string;
  /**
   * A presigned GET on the profile picture, or null.
   *
   * Both are sent rather than one being derived from the other's absence: the
   * URL expires, and `initials` is what renders when it is null *and* what
   * renders if the image fails to load. A shell that had only the URL would show
   * an empty circle in both cases.
   */
  avatarUrl: string | null;
}

/**
 * Narrows the `/me` payload down to the fields the shell renders — a Data
 * Transfer Object in the Next.js sense: Server Components can hand this to
 * Client Components without shipping the rest of the session along with it.
 *
 * `profile.displayName` wins over `user.name` because it is the one the user
 * chose during onboarding; `user.name` is only what they typed at sign-up.
 */
export function toAppUser(me: Me): AppUser {
  const name = me.profile.displayName?.trim() || me.user.name.trim() || me.user.email;

  return {
    name,
    email: me.user.email,
    initials: initialsOf(name),
    avatarUrl: me.profile.avatarUrl,
  };
}

/**
 * First letters of the first two words, falling back to the first two
 * characters for a single-word name (and never returning an empty string,
 * which would render an empty circle).
 */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}
