// Iteration 184/185: Settings theme — White / Black only (Toufiq
// 2026-12-16 removed System: device-following flipped on click), whole site. Preference saved on device; resolved theme on
// <html data-theme>, set pre-paint by the root layout script so there
// is no light flash on refresh for dark users.
export type ThemePref184 = "light" | "dark";
export const THEME_KEY184 = "bhuiyan-theme";
export const THEME_PREFS184: ThemePref184[] = ["light", "dark"];

export function readTheme184(): ThemePref184 {
  return "light"; // i188 Toufiq: Black disabled until properly developed
}
export function resolvedTheme184(pref: ThemePref184): "light" | "dark" { return pref; }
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
