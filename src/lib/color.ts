export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3
    ? h.split("").map((c) => c + c).join("")
    : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Relative luminance (0-1), used to decide black vs white foreground text. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * Named because `theme-script.ts` inlines them into a string of JavaScript that
 * runs before React does, and a threshold that drifted between the two would
 * show up as a colour that changes a frame after the page paints — exactly the
 * flicker that script exists to remove.
 */
export const LUMINANCE_THRESHOLD = 0.62;
export const FOREGROUND_ON_LIGHT = "#14141a";
export const FOREGROUND_ON_DARK = "#ffffff";
/** Alpha for `--primary-soft`; the darker canvas needs more of it to read. */
export const SOFT_ALPHA = { dark: 0.2, light: 0.11 } as const;

export function contrastForeground(hex: string): string {
  return luminance(hex) > LUMINANCE_THRESHOLD ? FOREGROUND_ON_LIGHT : FOREGROUND_ON_DARK;
}
