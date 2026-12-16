"use client";
// Iteration 21 panels — render from src/lib/ops21.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { SLICE_C21, I18N_COVERAGE21, VENDOR21, QWEN_GROK21, DUCK_P0_21, canTransition21, ledgerReplay21, visibleCoverage21 } from "@/lib/ops21";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const small = { ...gray, fontSize: 13 } as const;
function Panel({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return <section className="panel" aria-label={title} style={{ marginBottom: 18 }}><h3>{badge ? title.replace(/\s*[-—·(]?\s*(preview|প্রিভিউ|पूर्वावलोकन)\)?\s*$/i, "") : title} {badge && <span className="badge gray">{badge}</span>}</h3>{children}</section>;
}
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function SliceC21Panel() {
  const { t } = useLang(); const [from, setFrom] = useState("funded_active"); const [to, setTo] = useState("completed");
  const [keys, setKeys] = useState("pay-1,pay-1,pay-2"); const r = ledgerReplay21(keys.split(",").map((s) => s.trim()).filter(Boolean));
  return <Panel title={`🧪 ${t("sliceC21Title")}`} badge={t("previewLbl")}><Bullets items={SLICE_C21} />
    <p style={gray}>Transition checker (preview): <input className="input" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From state" style={{ maxWidth: 180 }} /> → <input className="input" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To state" style={{ maxWidth: 180 }} /> <b role="status">{canTransition21(from.trim(), to.trim()) ? "allowed" : "rejected (illegal)"}</b> — final_closed never reopens.</p>
    <p style={gray}>Ledger idempotency replay (synthetic): <input className="input" value={keys} onChange={(e) => setKeys(e.target.value)} aria-label="Idempotency keys" style={{ maxWidth: 260 }} /> <span role="status">applied {r.applied}, replay no-ops {r.noops}, entries {r.entries}</span> — test ledger only, no money moves.</p></Panel>;
}
export function I18nCoverage21Panel() {
  const { t } = useLang(); const [tr, setTr] = useState(40); const [tot, setTot] = useState(100);
  return <Panel title={`🌐 ${t("i18n21Title")}`} badge={t("previewLbl")}><Bullets items={I18N_COVERAGE21} />
    <p style={gray}>Visible-string coverage (preview): <input className="input" type="number" value={tr} onChange={(e) => setTr(Number(e.target.value))} aria-label="Translated strings" style={{ maxWidth: 90 }} /> / <input className="input" type="number" value={tot} onChange={(e) => setTot(Number(e.target.value))} aria-label="Total visible strings" style={{ maxWidth: 90 }} /> = <b role="status">{visibleCoverage21(tr, tot)}%</b> — below target = “Preview — partly translated”, hi/ne stay enabled.</p></Panel>;
}
export function Vendor21Panel() {
  const { t } = useLang();
  return <Panel title={`🤝 ${t("vendor21Title")}`} badge={t("previewLbl")}><Bullets items={VENDOR21} /><Bullets items={QWEN_GROK21} /><Bullets items={DUCK_P0_21} />
    <p style={small}>No vendor selected, no rail enabled, no owner decision locked. All rails displayed with fencing; RealMoney NO-GO.</p></Panel>;
}
