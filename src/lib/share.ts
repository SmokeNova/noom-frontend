/**
 * Building and copying a video's share link.
 *
 * Both halves used to be theatre: the URL was the literal string `noom.to/...`
 * and the Copy button set a "Copied" flag without going near the clipboard. They
 * live together here because they are one feature — a link nobody can copy is
 * as useless as a link that points at a domain we do not own.
 */

/**
 * The absolute share URL for a slug, on **whatever origin the app is being
 * served from**.
 *
 * A hard-coded host is wrong everywhere except the one deployment it was
 * written for: on localhost it hands out a link to a stranger's domain, and on
 * a preview deployment it points at production. Client-side only, so callers
 * render `relativeShareUrl` until they have hydrated.
 */
export function shareUrlFor(slug: string): string {
  return `${window.location.origin}${relativeShareUrl(slug)}`;
}

export function relativeShareUrl(slug: string): string {
  return `/v/${slug}`;
}

/** `https://noom.example/v/abc` → `noom.example/v/abc`. Display only. */
export function withoutScheme(url: string): string {
  return url.replace(/^https?:\/\//, "");
}

/**
 * Copies `text`, returning whether it worked.
 *
 * `navigator.clipboard` is the real path and fails in more situations than it
 * looks: it is undefined outside a secure context (which includes a phone
 * testing against a LAN IP over plain HTTP) and rejects when the document is
 * not focused. The `execCommand` fallback is deprecated and still the only
 * thing that works in those cases, so it is worth the ten lines — and the
 * boolean is what lets the caller say "couldn't copy" instead of showing a
 * "Copied" tick over an empty clipboard.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through — a rejected promise here is exactly the case the fallback
    // below exists for.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    // Off-screen rather than `display: none`: a hidden element cannot be
    // selected, and an unselected one cannot be copied.
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
