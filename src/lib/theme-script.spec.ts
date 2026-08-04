import { describe, expect, it } from "vitest";
import { contrastForeground, rgba, SOFT_ALPHA } from "@/lib/color";
import { PRIMARY_PRESETS, THEME_STORAGE_KEY } from "@/lib/stores/theme-store";
import { NEXT_THEMES_STORAGE_KEY, themeScript } from "@/lib/theme-script";

/**
 * The head script is a string of JavaScript, so it cannot import the colour
 * helpers `PrimaryColorProvider` uses — it re-implements them. That duplication
 * is the risk worth testing: if the two ever disagree, the page paints one
 * colour and hydration repaints another, which is the exact flicker the script
 * was added to remove and which no type check would catch.
 *
 * So these tests do not assert the script's *text*. They run it against a fake
 * `localStorage` and compare what it wrote with what the real functions return.
 */
function run(store: Record<string, string>): Record<string, string> {
  const written: Record<string, string> = {};

  const localStorage = { getItem: (key: string) => store[key] ?? null };
  const document = {
    documentElement: {
      style: {
        setProperty: (prop: string, value: string) => {
          written[prop] = value;
        },
      },
    },
  };

  new Function("localStorage", "document", themeScript)(localStorage, document);
  return written;
}

function stored(hex: string) {
  return JSON.stringify({ state: { primaryColor: hex }, version: 0 });
}

describe("themeScript", () => {
  for (const preset of PRIMARY_PRESETS) {
    for (const theme of ["light", "dark"] as const) {
      it(`writes the same tokens as the provider for ${preset.name} in ${theme}`, () => {
        const written = run({
          [THEME_STORAGE_KEY]: stored(preset.hex),
          [NEXT_THEMES_STORAGE_KEY]: theme,
        });

        expect(written).toEqual({
          "--primary": preset.hex,
          "--primary-foreground": contrastForeground(preset.hex),
          "--primary-soft": rgba(preset.hex, SOFT_ALPHA[theme]),
        });
      });
    }
  }

  it("treats a missing theme entry as light, matching defaultTheme", () => {
    const hex = PRIMARY_PRESETS[1].hex;
    const written = run({ [THEME_STORAGE_KEY]: stored(hex) });

    expect(written["--primary-soft"]).toBe(rgba(hex, SOFT_ALPHA.light));
  });

  it("expands a three-digit hex the way hexToRgb does", () => {
    const written = run({ [THEME_STORAGE_KEY]: stored("#0af") });

    expect(written["--primary-soft"]).toBe(rgba("#0af", SOFT_ALPHA.light));
  });

  it("writes nothing when no colour has been chosen", () => {
    // The stylesheet's default is already correct, and touching the inline
    // style here would only make the element harder to reason about.
    expect(run({})).toEqual({});
  });

  it("writes nothing rather than throwing on a corrupt entry", () => {
    // A head script that throws blocks the page, so every bad shape has to be
    // survivable: not JSON, JSON of the wrong shape, and a non-colour string
    // that would otherwise be injected into a CSS declaration.
    expect(run({ [THEME_STORAGE_KEY]: "not json" })).toEqual({});
    expect(run({ [THEME_STORAGE_KEY]: JSON.stringify({ state: {} }) })).toEqual({});
    expect(run({ [THEME_STORAGE_KEY]: JSON.stringify({}) })).toEqual({});
    expect(run({ [THEME_STORAGE_KEY]: stored("red; background: url(x)") })).toEqual({});
  });
});
