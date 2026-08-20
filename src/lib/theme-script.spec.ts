import { describe, expect, it } from "vitest";
import { contrastForeground, rgba, SOFT_ALPHA } from "@/lib/color";
import { DEFAULT_PRIMARY } from "@/lib/stores/theme-store";
import { NEXT_THEMES_STORAGE_KEY, themeScript } from "@/lib/theme-script";

function run(store: Record<string, string>): Record<string, string> {
  const written: Record<string, string> = {};
  const localStorage = { getItem: (key: string) => store[key] ?? null };
  const document = {
    documentElement: {
      style: {
        setProperty: (property: string, value: string) => {
          written[property] = value;
        },
      },
    },
  };

  new Function("localStorage", "document", themeScript)(localStorage, document);
  return written;
}

describe("themeScript", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`writes the canonical tokens before ${theme} mode paints`, () => {
      const written = run({ [NEXT_THEMES_STORAGE_KEY]: theme });

      expect(written).toEqual({
        "--primary": DEFAULT_PRIMARY,
        "--primary-foreground": contrastForeground(DEFAULT_PRIMARY),
        "--primary-soft": rgba(DEFAULT_PRIMARY, SOFT_ALPHA[theme]),
      });
    });
  }

  it("uses the light soft token when no theme has been saved", () => {
    expect(run({})["--primary-soft"]).toBe(rgba(DEFAULT_PRIMARY, SOFT_ALPHA.light));
  });
});
