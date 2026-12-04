/** localStorage key for the saved theme; absent means "system". */
export const THEME_KEY = "theme";

/**
 * Runs in <head> before first paint (see app/layout.tsx): applies the saved
 * choice, or the OS preference when there is none, and keeps following the OS
 * while on "system". Keep in sync with applyTheme in lib/theme.ts.
 */
export const themeScript = `(function(){try{var m=matchMedia("(prefers-color-scheme: dark)");function a(){var t=localStorage.getItem("${THEME_KEY}"),d=t==="dark"||(t!=="light"&&m.matches),e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}a();m.addEventListener("change",a);window.addEventListener("storage",a)}catch(e){}})()`;
