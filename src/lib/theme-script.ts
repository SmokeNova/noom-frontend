import {
  FOREGROUND_ON_DARK,
  FOREGROUND_ON_LIGHT,
  LUMINANCE_THRESHOLD,
  SOFT_ALPHA,
} from "@/lib/color";
import { THEME_STORAGE_KEY } from "@/lib/stores/theme-store";

/** next-themes' default `storageKey`. Not exported by the library. */
export const NEXT_THEMES_STORAGE_KEY = "theme";

/**
 * A blocking script for `<head>` that paints the saved primary colour before
 * the first frame.
 *
 * The problem it solves: the chosen colour lives in a zustand `persist` store,
 * and `persist` reads `localStorage` in an effect after mount. So the server
 * renders with the stylesheet's default, the browser paints it, and only then
 * does `PrimaryColorProvider` overwrite the custom properties — a visible flash
 * of indigo on every reload for anyone who picked something else. next-themes
 * solves the identical problem for dark mode the identical way; this is the same
 * trick applied to the one token it does not own.
 *
 * Being a `<head>` script it runs before next-themes' own, so the `dark` class
 * is not on the element yet and cannot be read. It resolves the theme from the
 * same storage key instead — safe because the app pins `enableSystem={false}`
 * and `defaultTheme="light"`, so stored-or-light is the whole rule.
 *
 * Everything is wrapped in a `try` and does nothing when there is no stored
 * colour: the stylesheet's default is already correct in that case, and a
 * throwing head script would block the page. `PrimaryColorProvider` still runs
 * after hydration and remains the source of truth — this only removes the gap.
 */
export const themeScript = `(function(){try{
var raw=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
if(!raw)return;
var hex=(JSON.parse(raw).state||{}).primaryColor;
if(typeof hex!=="string"||!/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(hex))return;
var h=hex.slice(1);
if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
var n=parseInt(h,16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
var lum=(0.299*r+0.587*g+0.114*b)/255;
var dark=localStorage.getItem(${JSON.stringify(NEXT_THEMES_STORAGE_KEY)})==="dark";
var s=document.documentElement.style;
s.setProperty("--primary",hex);
s.setProperty("--primary-foreground",lum>${LUMINANCE_THRESHOLD}?${JSON.stringify(FOREGROUND_ON_LIGHT)}:${JSON.stringify(FOREGROUND_ON_DARK)});
s.setProperty("--primary-soft","rgba("+r+", "+g+", "+b+", "+(dark?${SOFT_ALPHA.dark}:${SOFT_ALPHA.light})+")");
}catch(e){}})()`;
