"use client";
// Iteration 22 panels — render from src/lib/ops22.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { SLICE_D22, AT24_22, DUCK_MOBILE22, PERPLEXITY22, QWEN22, capCheck22 } from "@/lib/ops22";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const small = { ...gray, fontSize: 13 } as const;
function Panel({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return <section className="panel" aria-label={title} style={{ marginBottom: 18 }}><h3>{badge ? title.replace(/\s*[-—·(]?\s*(preview|প্রিভিউ|पूर्वावलोकन)\)?\s*$/i, "") : title} {badge && <span className="badge gray">{badge}</span>}</h3>{children}</section>;
}
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function SliceD22Panel() {
  const { t } = useLang(); const [used, setUsed] = useState(3); const [cap, setCap] = useState(5);
  const r = capCheck22(used, cap);
  return <Panel title={`🛡️ ${t("sliceD22Title")}`} badge={t("previewLbl")}><Bullets items={SLICE_D22} />
    <p style={gray}>Pilot cap checker (preview, caps owner-open): used <input className="input" type="number" value={used} onChange={(e) => setUsed(Number(e.target.value))} aria-label="Used" style={{ maxWidth: 80 }} /> / cap <input className="input" type="number" value={cap} onChange={(e) => setCap(Number(e.target.value))} aria-label="Cap" style={{ maxWidth: 80 }} /> → <b role="status">{r.state}</b> (remaining {r.remaining}) — synthetic only, no real users contacted.</p></Panel>;
}
export function At24Panel() {
  const { t } = useLang();
  return <Panel title={`⚔️ ${t("at24Title")}`} badge={t("previewLbl")}><Bullets items={AT24_22} /><Bullets items={QWEN22} /></Panel>;
}
export function Mobile22Panel() {
  const { t } = useLang();
  return <Panel title={`📱 ${t("mobile22Title")}`} badge={t("previewLbl")}><Bullets items={DUCK_MOBILE22} /><Bullets items={PERPLEXITY22} />
    <p style={small}>No pilot started, no rail enabled, no owner decision locked. All rails displayed with fencing; hi/ne enabled; RealMoney NO-GO.</p></Panel>;
}
