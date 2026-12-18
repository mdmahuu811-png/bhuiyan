// Iteration 9: usage-rights matrix + Logo Proof / view-verification ledger.
// Rights are agreed per package/campaign and frozen as a snapshot on the
// order. Nothing here locks owner decisions (rate/advance/contact): rates are
// user-entered, amounts are illustrative maths, demo data stays labelled.

export type RightKey = "organic" | "paid" | "whitelisting" | "editing" | "exclusivity" | "logo";
export type RightState = "included" | "optional" | "unavailable";
export type RightsMap = Record<RightKey, RightState>;

export const RIGHT_ROWS: { key: RightKey; label: string; help: string }[] = [
  { key: "organic", label: "Organic posting", help: "Creator posts the video on their own account; brand may share the live link." },
  { key: "paid", label: "Paid boosting / ads", help: "Brand runs the post as a paid ad. Separate fee unless marked included." },
  { key: "whitelisting", label: "Whitelisting", help: "Brand advertises through the creator's handle (creator grants ad access)." },
  { key: "editing", label: "Editing / re-cutting", help: "Brand edits, crops or re-uses clips in other videos." },
  { key: "exclusivity", label: "Category exclusivity", help: "Creator avoids competitor logos for an agreed window (window written in brief)." },
  { key: "logo", label: "Logo placement & duration", help: "Logo upper-left below the top bar (vertical), about 20% of width, visible first frame to last — as written in the brief." },
];

export const DEFAULT_RIGHTS: RightsMap = {
  organic: "included", paid: "optional", whitelisting: "optional",
  editing: "unavailable", exclusivity: "optional", logo: "included",
};

export function normalizeRights(v: unknown): RightsMap {
  const out = { ...DEFAULT_RIGHTS };
  if (v && typeof v === "object") {
    for (const { key } of RIGHT_ROWS) {
      const s = (v as Record<string, unknown>)[key];
      if (s === "included" || s === "optional" || s === "unavailable") out[key] = s;
    }
  }
  return out;
}

// ---- Logo Proof pack + dated view ledger ----
export type LedgerEntry = { date: string; source: string; views: number; link?: string };
export type ProofState = {
  liveLink: string; logoSeconds: number; placement: string; screenshotLink: string;
  disclosureShown: boolean; pinnedComment: boolean;
  ratePerMillion: number; capViews: number; thresholdViews: number;
  entries: LedgerEntry[];
};

export const emptyProof = (liveLink = ""): ProofState => ({
  liveLink, logoSeconds: 0, placement: "Upper-left, below the top bar, full video", // i402 0 = full duration
  screenshotLink: "", disclosureShown: false, pinnedComment: false,
  ratePerMillion: 0, capViews: 0, thresholdViews: 0, entries: [],
});

/** Payable-view maths shown to both sides. Views are cumulative snapshots, so
 *  the highest dated count is the current verified total. Threshold = minimum
 *  verified views before payment counts; cap = maximum payable views.
 *  Rate is user-entered (owner rate not locked) — result is illustrative. */
export function payableCalc(p: ProofState) {
  const verifiedViews = p.entries.reduce((m, e) => Math.max(m, e.views || 0), 0);
  const belowThreshold = p.thresholdViews > 0 && verifiedViews < p.thresholdViews;
  const payableViews = belowThreshold ? 0
    : p.capViews > 0 ? Math.min(verifiedViews, p.capViews) : verifiedViews;
  const amount = Math.round((payableViews / 1_000_000) * (p.ratePerMillion || 0));
  return { verifiedViews, payableViews, amount, belowThreshold };
}

/** ROI maths from entered numbers only (demo labelled in UI). */
export function roiCalc(spend: number, views: number) {
  return {
    perThousand: views > 0 ? Math.round((spend / views) * 1000) : 0,
    perMillion: views > 0 ? Math.round((spend / views) * 1_000_000) : 0,
  };
}
