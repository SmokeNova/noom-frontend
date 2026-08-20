import {
  FOREGROUND_ON_DARK,
  FOREGROUND_ON_LIGHT,
  LUMINANCE_THRESHOLD,
  SOFT_ALPHA,
} from "@/lib/color";
import { DEFAULT_PRIMARY } from "@/lib/stores/theme-store";

/** next-themes' default storage key. */
export const NEXT_THEMES_STORAGE_KEY = "theme";

/**
 * Paints the canonical accent before hydration. The colour is fixed for this
 * build, but the semantic tokens and light/dark soft variants remain dynamic.
 */
export const themeScript = `(function(){try{
var hex=${JSON.stringify(DEFAULT_PRIMARY)};
var h=hex.slice(1),n=parseInt(h,16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
var lum=(0.299*r+0.587*g+0.114*b)/255;
var dark=localStorage.getItem(${JSON.stringify(NEXT_THEMES_STORAGE_KEY)})==="dark";
var s=document.documentElement.style;
s.setProperty("--primary",hex);
s.setProperty("--primary-foreground",lum>${LUMINANCE_THRESHOLD}?${JSON.stringify(FOREGROUND_ON_LIGHT)}:${JSON.stringify(FOREGROUND_ON_DARK)});
s.setProperty("--primary-soft","rgba("+r+", "+g+", "+b+", "+(dark?${SOFT_ALPHA.dark}:${SOFT_ALPHA.light})+")");
}catch(e){}})()`;
