// Iteration 14: real portfolio links (Ajgubi pattern: 3 free portfolio
// items), repeat-order/rehire, 18+ attestation, prohibited-brief scan.
// Pure logic. No owner economics locked: portfolio cap follows the
// reference pattern only; plan limits stay an owner decision.

export type PortfolioItem = { title: string; url: string; platform: string };

export const MAX_PORTFOLIO = 3;

export const PORTFOLIO_NOTE =
  "Portfolio links are the creator's own public posts, added by the creator. " +
  "They show style and quality; they do not verify view counts, and a link " +
  "being listed is not a platform endorsement. Sample tiles are demo data.";

export function detectPlatform(url: string): string {
  try {
    const h = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    if (h.includes("facebook.") || h === "fb.watch") return "Facebook";
    if (h.includes("tiktok.")) return "TikTok";
    if (h.includes("youtube.") || h === "youtu.be") return "YouTube";
    if (h.includes("instagram.")) return "Instagram";
    return "Web";
  } catch { return "Web"; }
}

// Returns i18n error keys; empty = valid. https only, no local/private hosts.
export function validatePortfolioItem(title: string, url: string): string[] {
  const errs: string[] = [];
  if (title.trim().length < 3 || title.trim().length > 80) errs.push("portfolioErrTitle");
  try {
    const u = new URL(url.trim());
    const h = u.hostname.toLowerCase();
    if (u.protocol !== "https:" || h === "localhost" || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h))
      errs.push("portfolioErrUrl");
  } catch { errs.push("portfolioErrUrl"); }
  return errs;
}

export function normalisePortfolio(raw: unknown): PortfolioItem[] {
  if (!Array.isArray(raw)) return [];
  const out: PortfolioItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const title = typeof o.title === "string" ? o.title.trim() : "";
    const url = typeof o.url === "string" ? o.url.trim() : "";
    if (validatePortfolioItem(title, url).length) continue;
    out.push({ title, url, platform: detectPlatform(url) });
    if (out.length >= MAX_PORTFOLIO) break;
  }
  return out;
}

// Repeat order: same creator/package, brand re-checks price and terms at
// checkout — a repeat never reuses an old price silently and no money moves
// until the brand confirms the new order.
export const REPEAT_NOTE =
  "Ordering again starts a brand-new order at the creator's current package " +
  "price. The old order, its price and its proof stay untouched; nothing is " +
  "charged until you confirm at checkout.";

export function repeatOrderHref(creatorUsername: string, packageId = "standard"): string {
  return `/checkout?creator=${encodeURIComponent(creatorUsername)}&pkg=${encodeURIComponent(packageId)}&repeat=1`;
}

// 18+ attestation at signup (reference pattern had no age gate). This is a
// self-declaration recorded with the account, not identity verification;
// final age policy remains an owner/counsel decision.
export const AGE_NOTE =
  "You confirm you are 18 or older, or that a parent/guardian manages this " +
  "account. This is a self-declaration, not an ID check.";

// Prohibited-content helper scan for campaign briefs. Keyword helper only:
// it flags wording for admin review, it is not a legal decision and a clean
// scan does not approve a campaign.
export const SAFETY_CATEGORIES = ["gambling", "adult", "weapons", "drugs", "fake", "scam"] as const;
export type SafetyCategory = (typeof SAFETY_CATEGORIES)[number];

const SAFETY_WORDS: Record<SafetyCategory, string[]> = {
  gambling: ["gambling", "betting", "casino", "lottery", "জুয়া", "বাজি", "जुआ", "सट्टा", "जुवा"],
  adult: ["adult content", "porn", "18+ video", "অশ্লীল", "अश्लील", "अश्लील"],
  weapons: ["weapon", "firearm", "gun sale", "অস্ত্র", "हथियार", "हतियार"],
  drugs: ["narcotic", "cannabis sale", "drug sale", "মাদক", "नशा बेच", "लागूऔषध"],
  fake: ["buy views", "fake followers", "bought views", "view bot", "ফেক ভিউ", "फेक व्यू", "नक्कली भ्यू"],
  scam: ["guaranteed profit", "double your money", "risk-free income", "নিশ্চিত লাভ", "गारंटीड मुनाफा", "ग्यारेन्टी नाफा"],
};

export function scanBrief(text: string): SafetyCategory[] {
  const low = " " + text.toLowerCase() + " ";
  return SAFETY_CATEGORIES.filter((c) => SAFETY_WORDS[c].some((w) => low.includes(w.toLowerCase())));
}

export const SAFETY_NOTE =
  "Automatic wording check only. Flagged briefs go to admin review before " +
  "going live; a clean check is not an approval.";
