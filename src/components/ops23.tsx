"use client";
// Iteration 23 panels — render from src/lib/ops23.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { GATE_E23, TRUST23, SEO23, gateCheck23 } from "@/lib/ops23";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const small = { ...gray, fontSize: 13 } as const;
function Panel({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return <section className="panel" aria-label={title} style={{ marginBottom: 18 }}><h3>{badge ? title.replace(/\s*[-—·(]?\s*(preview|প্রিভিউ|पूर्वावलोकन)\)?\s*$/i, "") : title} {badge && <span className="badge gray">{badge}</span>}</h3>{children}</section>;
}
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function GateE23Panel() {
  const { t } = useLang(); const [done, setDone] = useState(0); const [blockers, setBlockers] = useState(8);
  const r = gateCheck23(done, blockers);
  return <Panel title={`🚪 ${t("gateE23Title")}`} badge={t("previewLbl")}><Bullets items={GATE_E23} />
    <p style={gray}>Gate evidence checker (preview): evidence done <input className="input" type="number" value={done} onChange={(e) => setDone(Number(e.target.value))} aria-label="Evidence done" style={{ maxWidth: 80 }} /> / blockers <input className="input" type="number" value={blockers} onChange={(e) => setBlockers(Number(e.target.value))} aria-label="Blockers" style={{ maxWidth: 80 }} /> → <b role="status">{r.state}</b> (remaining {r.remaining}) — even complete evidence only reaches the owner call, never auto-enables money.</p></Panel>;
}
export function Trust23Panel() {
  const { t } = useLang();
  return <Panel title={`🤝 ${t("trust23Title")}`} badge={t("previewLbl")}><Bullets items={TRUST23} /></Panel>;
}
export function Seo23Panel() {
  const { t } = useLang();
  return <Panel title={`🔎 ${t("seo23Title")}`} badge={t("previewLbl")}><Bullets items={SEO23} />
    <p style={small}>No rail enabled, no owner decision locked. All rails displayed with fencing; hi/ne enabled; RealMoney NO-GO.</p></Panel>;
}
