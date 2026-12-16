// Iteration 184: Settings theme (Toufiq mandatory) — Light / Dark /
// System, whole site. Preference saved on device; resolved theme on
// <html data-theme>, set pre-paint by the root layout script so there
// is no light flash on refresh for dark users.
export type ThemePref184 = "light" | "dark" | "system";
export const THEME_KEY184 = "bhuiyan-theme";
export const THEME_PREFS184: ThemePref184[] = ["light", "dark", "system"];

export function readTheme184(): ThemePref184 {
  try {
    const v = localStorage.getItem(THEME_KEY184);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch { /* private mode: fall through to system */ }
  return "system";
}
export function resolvedTheme184(pref: ThemePref184): "light" | "dark" {
  if (pref !== "system") return pref;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch { return "light"; }
}
export function applyTheme184(pref: ThemePref184) {
  const resolved = resolvedTheme184(pref);
  const el = document.documentElement;
  el.dataset.theme = resolved;
  el.dataset.themePref = pref;
  el.style.colorScheme = resolved;
  try { localStorage.setItem(THEME_KEY184, pref); } catch { /* device only */ }
  window.dispatchEvent(new CustomEvent("bhuiyan-theme184", { detail: pref }));
  return resolved;
}
