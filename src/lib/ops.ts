// Iteration 11 trust-ops helpers: metric provenance, masked contact,
// message safety, order top-up maths, notification tiers, claim registry,
// referral design. Honesty rules: sample metrics are never "checked",
// referral rewards are NOT locked, email queue is design-only (no send),
// top-up is demo-labelled until live payments exist.
import type { Lang } from "@/lib/i18n";
import type { Creator } from "@/lib/data";

export const LOCALES: Record<Lang, string> = { en: "en-GB", bn: "bn-BD", hi: "hi-IN", ne: "ne-NP" };
export const fmtNum = (n: number, lang: Lang) => new Intl.NumberFormat(LOCALES[lang]).format(n);
export const fmtDate = (iso: string, lang: Lang) => {
  const d = new Date(iso); return isNaN(+d) ? iso : new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium" }).format(d);
};

export type MetricRow = { platform: string; followers: string; avgViews?: number; source: string; checkedAt: string | null; state: "checked" | "reported" | "sample" };
/** Per-platform metric provenance. Demo/sample profiles: source is sample
 *  data and checkedAt is null — never an invented check date. Live profiles
 *  without stored provenance say creator-reported, not checked. */
export function metricRows(c: Creator, live: boolean): MetricRow[] {
  const stored = (c as Creator & { metrics?: MetricRow[] }).metrics;
  if (live && stored?.length) return stored;
  // No per-platform split is stored, so never repeat the combined total on
  // every platform row (identical rows summed past total reach — Duck P0).
  return [{
    platform: `All platforms combined (${c.platforms.join(" · ")}) — per-platform split not reported`,
    followers: c.followers,
    avgViews: c.avgViews,
    source: live ? "Creator-reported combined total at profile setup" : "Sample combined total (demo profile)",
    checkedAt: null,
    state: live ? "reported" : "sample",
  }];
}
export function metricFreshness(checkedAt: string | null, now = Date.now()): "fresh" | "aging" | "stale" | "unchecked" {
  if (!checkedAt) return "unchecked";
  const days = (now - Date.parse(checkedAt)) / 86400_000;
  return days <= 30 ? "fresh" : days <= 90 ? "aging" : "stale";
}
/** Combined reach is a sum across platforms; the same person can be counted
 *  more than once. It is never unique audience and never a view promise. */
export const COMBINED_REACH_NOTE =
  "Combined reach adds follower counts across platforms. The same person following on Facebook and TikTok is counted twice, so it is not a unique-audience number and not a promise of views. Judge a creator by per-platform average views and the dated view ledger in the order room.";

export const maskPhone = (p: string) => p.replace(/(\+?\d{3})\d+(\d{2})$/, "$1 •••• $2");
export const maskEmail = (e: string) => e.replace(/^(.).*(@.*)$/, "$1•••$2");
/** Contact is revealed only inside a funded order, never on public pages —
 *  Ajgubi leaked a personal phone inside a public package; we do the opposite. */
export const CONTACT_POLICY = [
  "Public profile: no phone, email or WhatsApp shown — message on-platform.",
  "Negotiation: on-platform messages only, so proof and payment stay protected.",
  "Funded order: contact details the other side chooses to share appear in the order room.",
  "Sharing contact to move payment off-platform removes held-payment protection.",
];

/** Message safety scan: flags likely off-platform payment / contact sharing.
 *  Warning only — never blocks, never accuses. */
export function scanMessage(text: string): string[] {
  const flags: string[] = [];
  if (/(?:\+?880|0)1[3-9]\d{8}/.test(text.replace(/[\s-]/g, ""))) flags.push("phone-number");
  if (/\b(bkash|nagad|rocket|upay|binance|usdt|whatsapp|telegram)\b/i.test(text)) flags.push("off-platform");
  if (/https?:\/\/(?!.*(facebook|tiktok|youtube|instagram)\.com)/i.test(text)) flags.push("external-link");
  return flags;
}
export function validAttachmentLink(url: string): { ok: boolean; reason: string } {
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "https:") return { ok: false, reason: "Link must start with https://" };
    if (/^(localhost|127\.|192\.168\.|10\.)/.test(u.hostname)) return { ok: false, reason: "Local/private links cannot be shared." };
    return { ok: true, reason: u.hostname };
  } catch { return { ok: false, reason: "That does not look like a valid link." }; }
}

export const MESSAGE_TEMPLATES: Record<Lang, string[]> = {
  en: ["Assalamu alaikum! My logo file is ready — when can you post?", "Please share the live link once posted, with the #ad disclosure.", "What is your best price for 2 videos with logo + mention?", "Views look good — approving release today, inshaAllah."],
  bn: ["আসসালামু আলাইকুম! আমার লোগো ফাইল তৈরি — কবে পোস্ট করতে পারবেন?", "পোস্ট হয়ে গেলে #ad ডিসক্লোজারসহ লাইভ লিংক শেয়ার করুন।", "লোগো + মেনশনসহ ২টি ভিডিওর সেরা দাম কত?", "ভিউ ভালো — আজই রিলিজ অনুমোদন করছি, ইনশাআল্লাহ।"],
  hi: ["अस्सलामु अलैकुम! मेरी लोगो फ़ाइल तैयार है — कब पोस्ट कर सकते हैं?", "पोस्ट होने पर #ad डिस्क्लोज़र के साथ लाइव लिंक शेयर करें।", "लोगो + मेंशन के साथ 2 वीडियो की सबसे अच्छी कीमत क्या है?", "व्यू अच्छे हैं — आज रिलीज़ मंज़ूर कर रहा हूँ, इंशाअल्लाह।"],
  ne: ["अस्सलामु अलैकुम! मेरो लोगो फाइल तयार छ — कहिले पोस्ट गर्न सक्नुहुन्छ?", "पोस्ट भएपछि #ad डिस्क्लोजरसहित लाइभ लिङ्क सेयर गर्नुहोस्।", "लोगो + मेन्सनसहित २ भिडियोको सबैभन्दा राम्रो मूल्य के हो?", "भ्यू राम्रो छ — आज रिलिज स्वीकृत गर्दैछु, इंशाअल्लाह।"],
};

/** Child top-up: brand adds held money to an existing order (extra videos /
 *  views). Totals must reconcile: current + top-up = new held total. */
export function topUpMath(currentHeld: number, topUp: number) {
  const add = Math.max(0, Math.round(topUp || 0));
  return { currentHeld, topUp: add, newTotal: currentHeld + add, valid: add >= 100 };
}
export const TOPUP_MIN = 100;

export type NotifPrefs = { orders: boolean; verification: boolean; payouts: boolean; marketing: boolean; criticalAlways: true; campaign: boolean; application: boolean; payment: boolean }; // i149 settings keys
export const defaultNotifPrefs: NotifPrefs = { orders: true, verification: true, payouts: true, marketing: false, criticalAlways: true, campaign: true, application: true, payment: true };
export function normaliseNotifPrefs(raw: unknown): NotifPrefs {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<NotifPrefs>;
  return { orders: r.orders !== false, verification: r.verification !== false, payouts: r.payouts !== false, marketing: r.marketing === true, criticalAlways: true, campaign: r.campaign !== false, application: r.application !== false, payment: r.payment !== false };
}
/** mailQueue design: what WOULD be queued when email sending is enabled.
 *  Nothing is written or sent today — preview only, labelled as such. */
export function mailQueuePreview(prefs: NotifPrefs): { kind: string; queued: boolean; why: string }[] {
  return [
    { kind: "Dispute / refund / payout decision", queued: true, why: "Critical — always sent when email is enabled" },
    { kind: "Order proof / approval", queued: prefs.orders, why: prefs.orders ? "Order updates on" : "Order updates off" },
    { kind: "Verification decision", queued: prefs.verification, why: prefs.verification ? "Verification updates on" : "Verification updates off" },
    { kind: "Saved-search digest", queued: false, why: "Digest frequency is set in the digest panel" },
    { kind: "Marketing / offers", queued: prefs.marketing, why: prefs.marketing ? "Marketing on" : "Marketing off (default)" },
  ];
}

/** Claim registry: every public claim type, what evidence backs it, and the
 *  states it can be in. No live claim entries are listed until real orders
 *  exist — the registry defines meaning, it does not invent history. */
// i278 rounds446-450 promoter-only registry: no brand-verification, no
// paid-plan, no deposit/escrow claim — none of those exist in this model,
// so the registry must not define them as if they did.
export const CLAIM_TYPES = [
  { claim: "Verified promoter", evidence: "Admin reviewed the promoter account and channel links; profile completion alone never verifies", states: "pending → verified / rejected; public badge only while the profile is set public; rejection unpublishes" },
  { claim: "Metrics checked", evidence: "Per-platform followers/avg views seen on the live channel, with the check date shown", states: "promoter-reported (not checked yet) → checked (dated); older checks keep their date so staleness is visible" },
  { claim: "Pending earnings", evidence: "Counted views and proof review recorded on the order; amounts in US dollars", states: "Pending → Available → payout requested → paid / failed; no deposit or escrow is claimed" },
  { claim: "Counted views", evidence: "Dated view counts taken from the submitted live post link", states: "counted → earnings per campaign rate; screenshots support the live link, they are not the count" },
  { claim: "Sample campaign / profile", evidence: "Labelled Sample wherever it appears", states: "sample only — never verified, never funded; viewing or applying to a sample never reserves a slot" },
  { claim: "Payout method", evidence: "Saved in My Wallet, shown masked, one marked default", states: "bKash / Nagad / Binance only; adding a method is not a payment and no fee or timing is promised here" },
];

/** Referral design only: invite link exists, reward economics are an owner
 *  decision and are NOT locked or promised anywhere. */
export function referralCode(username: string): string {
  return "ref-" + (username || "guest").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 20);
}
export const REFERRAL_NOTE =
  "Referral rewards are not live yet and no reward amount is promised. Invite attribution is not recorded yet, so sharing this link creates no reward, balance or eligibility. Never pay anyone for a referral code.";
