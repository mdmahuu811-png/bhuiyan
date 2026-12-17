// i314 pass2 (round 16 analytics): consent-safe event stub.
// No network, no third-party SDK, no PII. Events queue in memory only
// and only after the user accepted cookies ("accepted"); necessary-only
// or no choice = nothing recorded. A real vendor/server pipeline is a
// later decision — this stub fixes the taxonomy + privacy contract now.
export const ANALYTICS_EVENTS314 = [
  "page_viewed", "campaign_list_viewed", "campaign_viewed",
  "signup_started", "profile_step_completed", "application_started",
  "proof_upload_started", "pwa_install_prompt_shown",
  "pwa_install_accepted", "pwa_install_dismissed", "pwa_launched",
  "client_error_shown",
] as const;
export type AnalyticsEvent314 = (typeof ANALYTICS_EVENTS314)[number];
// Round 16 forbidden properties: never send these to any analytics sink.
const FORBIDDEN314 = /name|phone|email|bkash|nagad|binance|nid|balance|earnings|amount|handle|url|query|address|otp|pin/i;
type Props314 = Record<string, string | number | boolean>;
const queue314: { event: AnalyticsEvent314; props: Props314; at: number }[] = [];
export function track314(event: AnalyticsEvent314, props: Props314 = {}): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (localStorage.getItem("bhuiyan-cookie-choice") !== "accepted") return false;
  } catch { return false; }
  if (!ANALYTICS_EVENTS314.includes(event)) return false;
  const clean: Props314 = {};
  for (const [k, v] of Object.entries(props)) {
    if (FORBIDDEN314.test(k)) continue; // drop PII/money keys, never throw in UI
    clean[k] = typeof v === "string" ? v.slice(0, 64) : v;
  }
  clean.display_mode = window.matchMedia("(display-mode: standalone)").matches ? "standalone" : "browser";
  if (queue314.length < 100) queue314.push({ event, props: clean, at: Date.now() });
  return true;
}
export function analyticsQueue314() { return queue314.slice(); }
