/** Where the chosen theme is kept in localStorage: "light", "dark", or absent for system. */
export const THEME_KEY = "wln-theme"

/**
 * Runs before the page paints, so a dark page never flashes light first. Kept tiny and
 * dependency-free because it is inlined into <head> as a string.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`
