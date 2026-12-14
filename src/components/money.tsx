"use client";
// Iteration 8 shared money/trust/disclosure UI — everything renders from
// the payment route registry (src/lib/routes.ts), never hard-coded copy.
import { useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import {
  PAYMENT_ROUTES, POLICY_VERSION, checkoutMath, heldBreakdown,
  refundOutcomeForStage, type ConsistencyIssue,
} from "@/lib/routes";
import type { Creator } from "@/lib/data";
import { toast } from "@/components/widgets";

const fmt = (n: number) => "$" + n.toLocaleString("en-US");
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;

/** Held vs direct routes, from the registry. compact = held route only. */
export function PaymentRoutes({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const routes = compact ? PAYMENT_ROUTES.slice(0, 1) : PAYMENT_ROUTES;
  return (
    <section className="panel" aria-label={t("payRoutes")} style={{ marginBottom: 22 }}>
      <h3>🧭 {t("payRoutes")} <span className="badge gray">{POLICY_VERSION}</span></h3>
      {routes.map((r) => (
        <div key={r.id} style={{ borderTop: "1px solid var(--line)", paddingTop: 14, marginTop: 14 }}>
          <b>{r.id === "held" ? "🔒 " + t("routeHeld") : "⚠ " + t("routeDirect")}</b>
          <span style={{ color: "var(--gray)" }}> — {r.name}</span>
          {[
            [t("whoPays"), r.payer], [t("whoGets"), r.payee], [t("whoHolds"), r.holder],
            [t("feesLabel"), r.fees], [t("disputeLabel"), r.dispute], [t("payoutLabel"), r.payout],
          ].map(([k, v]) => (
            <div className="row" key={k}><span style={{ color: "var(--gray)", fontWeight: 700 }}>{k}</span><span style={{ textAlign: "right", maxWidth: "68%" }}>{v}</span></div>
          ))}
          <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>{t("refundByStage")}</p>
          {r.refundByStage.map((s) => (
            <div className="row" key={s.stage}><span>{s.stage}</span><span style={{ textAlign: "right", maxWidth: "60%", color: "var(--gray)" }}>{s.outcome}</span></div>
          ))}
          {r.warning && <div className="err" style={{ marginTop: 12 }}>{r.warning}</div>}
        </div>
      ))}
      <p style={{ ...gray, fontSize: 13 }}>Held payment is not a guarantee of views or sales. Release, refund and dispute outcomes follow the order terms and evidence review.</p>
    </section>
  );
}

/** Itemised due-now / due-later summary; totals reconcile to the price. */
export function ItemisedSummary({ price, advancePct }: { price: number; advancePct: number }) {
  const { t } = useLang();
  const m = checkoutMath(price, advancePct);
  return (
    <div aria-label={t("orderSummary")}>
      <div className="row"><span>{t("dueNow")} ({advancePct}%)</span><b>{fmt(m.dueNow)}</b></div>
      <div className="row"><span>{t("dueLater")}</span><b>{fmt(m.dueLater)}</b></div>
      <div className="row"><span>{t("feeIllustrative")}</span><span style={{ color: "var(--gray)" }}>−{fmt(m.feeIllustrative)}</span></div>
      <div className="row"><span>{t("creatorNet")}</span><b>{fmt(m.creatorNetIllustrative)}</b></div>
      <p style={{ ...gray, fontSize: 13 }}>Due now + due later = {fmt(m.price)} package price. Brand pays nothing on top; the illustrative creator fee comes out of creator earnings, and the first completed job is fee-free ({fmt(m.creatorNetFirstJob)}).</p>
    </div>
  );
}

/** Receipt preview (demo labelled by caller). */
export function ReceiptPreview({ title, price, advancePct, method, refCode }: {
  title: string; price: number; advancePct: number; method: string; refCode?: string;
}) {
  const { t } = useLang();
  const m = checkoutMath(price, advancePct);
  return (
    <section className="panel" aria-label={t("receiptPreview")} style={{ marginTop: 22 }}>
      <h3>🧾 {t("receiptPreview")} <span className="badge amber">{t("demoNoPayment")}</span></h3>
      {[
        ["Item", title], ["Package price", fmt(m.price)],
        [`${t("dueNow")} (${advancePct}%)`, fmt(m.dueNow)], [t("dueLater"), fmt(m.dueLater)],
        [t("paymentMethod"), method], ["Route", t("routeHeld") + " · " + POLICY_VERSION],
        ...(refCode ? [["Order ref", refCode] as [string, string]] : []),
      ].map(([k, v]) => <div className="row" key={k}><span style={{ color: "var(--gray)", fontWeight: 700 }}>{k}</span><b>{v}</b></div>)}
      <p style={{ ...gray, fontSize: 13 }}>This preview is not a payment receipt — no money has moved. A real receipt is issued when a live deposit is confirmed.</p>
    </section>
  );
}

/** Held-funds breakdown + refund panel for an order amount/stage. */
export function HeldFundsPanel({ amount, stage }: { amount: number; stage: string }) {
  const { t } = useLang();
  const b = heldBreakdown(amount, stage);
  const rows: [string, number][] = [
    [t("heldAmt"), b.held], [t("releasableAmt"), b.releasable],
    [t("disputedAmt"), b.disputed], [t("refundedAmt"), b.refunded], [t("releasedAmt"), b.released],
  ];
  return (
    <section className="panel" aria-label={t("heldFunds")} style={{ marginBottom: 18 }}>
      <h3>🔒 {t("heldFunds")}</h3>
      {rows.map(([k, v]) => (
        <div className="row" key={k} style={{ opacity: v ? 1 : 0.55 }}><span>{k}</span><b>{fmt(v)}</b></div>
      ))}
      <div className="row"><span style={{ fontWeight: 800 }}>Total</span><b>{fmt(rows.reduce((a, [, v]) => a + v, 0))}</b></div>
      <h3 style={{ marginTop: 20 }}>↩ {t("refundPanel")}</h3>
      <p style={gray}><b>Current stage:</b> {stage}. {refundOutcomeForStage(stage)}.</p>
      {PAYMENT_ROUTES[0].refundByStage.map((s) => (
        <div className="row" key={s.stage}><span>{s.stage}</span><span style={{ textAlign: "right", maxWidth: "60%", color: "var(--gray)" }}>{s.outcome}</span></div>
      ))}
    </section>
  );
}

/** Trust-details panel + badge taxonomy. Honest states only: a sample/demo
 *  profile shows "not checked", never invented check dates. */
export function TrustPanel({ c, live }: { c: Creator; live: boolean }) {
  const { t } = useLang();
  const rows: [string, string, string][] = [
    [t("socialConnected"), c.platforms.join(", ") || "—", c.platforms.length ? "connected" : "none"],
    [t("ownershipChecked"), live && c.verified ? "Admin reviewed account ownership" : t("notChecked"), live && c.verified ? "checked" : "pending"],
    [t("metricsChecked"), live && c.avgViews ? `Avg views ${c.avgViews.toLocaleString("en-US")} (creator-reported, spot-checked)` : t("notChecked") + (live ? "" : " — sample profile"), live && c.avgViews ? "checked" : "pending"],
    [t("proBadge"), "Paid plan — more portfolio/packages; not a quality check", "info"],
    [t("brandVerified"), "Shown on brand profiles after business review", "info"],
  ];
  return (
    <section className="panel" aria-label={t("trustDetails")} style={{ marginBottom: 22 }}>
      <h3>🛡 {t("trustDetails")} {!live && <span className="badge amber">◐ {t("sample")}</span>}</h3>
      {rows.map(([k, v, state]) => (
        <div className="row" key={k}>
          <span><b>{k}</b><br /><small style={{ color: "var(--gray)" }}>{v}</small></span>
          <span className={state === "checked" || state === "connected" ? "badge green" : state === "info" ? "badge gray" : "badge amber"}>
            {state === "checked" ? "✔" : state === "connected" ? "●" : state === "info" ? "ℹ" : "◐"} {state}
          </span>
        </div>
      ))}
      <p style={{ ...gray, fontSize: 13 }}>
        {t("lastChecked")}: {live && c.verified ? "at verification approval — rechecked on dispute or metric change" : t("notChecked")}. {t("trustLimits")}
      </p>
    </section>
  );
}

const CAPTIONS: Record<Lang, (brand: string) => string[]> = {
  en: (b) => [`#ad — This video features a paid logo placement for ${b}.`, `Sponsored placement: ${b} logo appears in this video. #ad #sponsored`],
  bn: (b) => [`#ad — এই ভিডিওতে ${b}-এর পেইড লোগো প্লেসমেন্ট রয়েছে।`, `স্পনসরড প্লেসমেন্ট: এই ভিডিওতে ${b}-এর লোগো দেখা যাচ্ছে। #ad #sponsored`],
  hi: (b) => [`#ad — इस वीडियो में ${b} का भुगतान किया गया लोगो प्लेसमेंट है।`, `प्रायोजित प्लेसमेंट: इस वीडियो में ${b} का लोगो दिख रहा है। #ad #sponsored`],
  ne: (b) => [`#ad — यो भिडियोमा ${b} को भुक्तानी गरिएको लोगो प्लेसमेन्ट छ।`, `प्रायोजित प्लेसमेन्ट: यो भिडियोमा ${b} को लोगो देखिन्छ। #ad #sponsored`],
};

/** Copyable #ad disclosure captions in bn/en/hi/ne. */
export function DisclosureHelper({ defaultBrand = "" }: { defaultBrand?: string }) {
  const { t, lang } = useLang();
  const [brand, setBrand] = useState(defaultBrand);
  const caps = CAPTIONS[lang](brand.trim() || "[brand]");
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); toast("Caption copied ✓"); }
    catch { toast("Copy failed — select the text manually."); }
  }
  return (
    <section className="panel" aria-label={t("disclosureHelper")} style={{ marginBottom: 18 }}>
      <h3>🏷 {t("disclosureHelper")}</h3>
      <p style={gray}>{t("disclosureNote")}</p>
      <input className="input" value={brand} onChange={(e) => setBrand(e.target.value)}
        placeholder="Campaign name" aria-label="Campaign name for caption" style={{ marginBottom: 12 }} />
      {caps.map((cap) => (
        <div className="row" key={cap}>
          <span style={{ lineHeight: 1.6 }}>{cap}</span>
          <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => copy(cap)}>{t("copyCaption")}</button>
        </div>
      ))}
    </section>
  );
}

/** Publish consistency checker results (card = detail, expired never live). */
export function ConsistencyList({ issues }: { issues: ConsistencyIssue[] }) {
  const { t } = useLang();
  return (
    <div aria-label={t("consistencyCheck")} style={{ marginTop: 22 }}>
      <h3>✅ {t("consistencyCheck")}</h3>
      {issues.length === 0
        ? <div className="ok" role="status">✔ Card and detail numbers match, deadline is in the future, advance is a preview option — ready to publish for review.</div>
        : issues.map((i) => (
          <div key={i.msg} className={i.level === "error" ? "err" : "ok"} role="status" style={{ marginBottom: 8 }}>
            {i.level === "error" ? "⛔" : "⚠"} {i.msg}
          </div>
        ))}
    </div>
  );
}
