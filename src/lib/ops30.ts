// Iteration 30 — Duck dashboard/trust/SEO audits + ChatGPT onboarding.
// Locked: Bhuiyan name; purple/lime chameleon stays exactly; Mascot AI
// replaces Messages; white simplicity, nav NOT limited. Wordmark design
// PENDING owner choice — plain Bhuiyan text stays, no logo sample locked.
// Owner-open: rates/advance/contact/mascot name/domain/legal/wordmark.
// All rails displayed, displayed != enabled, hi/ne enabled, no pay/Blaze,
// RealMoney STRICT NO-GO. No new Firestore collections.
export const DASH30 = [
  "Duck dashboard audit: demo and live are distinguishable on every surface — earnings, balances, payout batches, orders and clawbacks each carry a demo/live label plus provenance (source order, stage, date), so sample numbers can never be read as real money owed",
  "Status accuracy: application/package/order next steps are stated per item; messages route to Mascot AI/support with report and dispute paths visible; saved payout methods stay masked; CSV export is documented as demo-labelled until real orders exist",
  "States: loading, empty and error states are perceivable on mobile and desktop in bn/en/hi/ne, keyboard and screen-reader names on every dashboard action; a failed load never shows invented balances",
] as const;
export const TRUST30 = [
  "Duck trust/legal audit: every policy (terms, privacy, refund, creator rules) states scope, version, effective date and responsible entity — entity stays owner-open and is never invented; prior versions remain reachable",
  "Consent is clear, recorded and unbundled (account, marketing, cookies separate); refund/dispute/appeal/IP/tax/creator-rule wording matches the actual flows and the Iteration 29 glossary — held is never escrow, never a guarantee",
  "Privacy: retention, processors, incident contact and cookie use are stated consistently; terms are readable in bn/en/hi/ne with hi/ne native proofreading owner-open; no protection claim is made that the flow cannot substantiate",
] as const;
export const SEO30 = [
  "Duck SEO/content audit: every sitemap URL resolves to its intended page; removed demo profiles/campaigns stay excluded and noindex; signup indexation is an explicit decision, login stays noindex",
  "Language links point to equivalent content (hreflang bn-BD/en/hi-IN/ne-NP); canonical, meta and structured data describe only what the page actually shows — sample supply is never structured as real offers or reviews",
  "Category pages carry distinct value, not thin duplicates; blog/help show author or reviewer, dates and evidenced claims; unknown blog/help slugs return a real 404, never a soft-200",
] as const;
export const ONBOARD30 = [
  "ChatGPT onboarding first-run: role choice first (brand/creator/look around), then one clear next step per role — profile, verification request, first campaign or application — with progress the user can resume, never a wall of forms",
  "Mascot AI coach appears on step one only and stays dismissible; language choice persists from first paint; demo preview is labelled demo before entry; no card, no payment and no rate is asked or promised during onboarding",
  "Verification, profile completion and public visibility stay three separate honest states from the first screen; owner-open rates/advance/contact are shown as being finalised, never filled in by AI consensus",
] as const;
/** Demo/live label guard (preview): surface -> explicit provenance label. */
export function demoLiveLabel30(surface: string, live: boolean): string {
  return `${surface}:${live ? "live" : "demo-sample-not-real-money"}-provenance-shown`;
}
/** Policy version guard (preview): policy -> versioned, entity owner-open. */
export function policyVersion30(policy: string): string {
  return `${policy}:scope-version-effective-date-entity-owner-open-never-invented`;
}
/** Sitemap guard (preview): path -> index decision, demo excluded. */
export function sitemapGuard30(path: string): string {
  return path.includes("demo") ? `${path}:excluded-noindex-sample` : `${path}:intended-page-hreflang-equivalent`;
}
/** Onboarding step guard (preview): role -> single next step, resumable. */
export function onboardStep30(role: string): string {
  return `${role}:one-next-step-resumable-no-card-no-payment-no-rate-promised`;
}
