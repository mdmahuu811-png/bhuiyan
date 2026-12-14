"use client";
// Iteration 25 panels — render from src/lib/ops25.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { MINO25, TRUST25, PLAN25, mascotTier25, ledger25 } from "@/lib/ops25";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Mino25Panel() {
  const { t } = useLang(); const [surface, setSurface] = useState("calculator");
  return <section className="panel" aria-label={t("mino25Title")} style={{ marginBottom: 18 }}><h3>🦎 {t("mino25Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MINO25} />
    <p style={gray}>Placement checker (preview): surface <input className="input" value={surface} onChange={(e) => setSurface(e.target.value)} aria-label="Surface" style={{ maxWidth: 160 }} /> → <b role="status">{mascotTier25(surface)}</b></p></section>;
}
export function Trust25Panel() {
  const { t } = useLang(); const [held, setHeld] = useState(10000);
  return <section className="panel" aria-label={t("trust25Title")} style={{ marginBottom: 18 }}><h3>🛡️ {t("trust25Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={[...TRUST25, ...PLAN25]} />
    <p style={gray}>Ledger v1.2 checker (preview): held ৳<input className="input" type="number" value={held} onChange={(e) => setHeld(Number(e.target.value))} aria-label="Held amount" style={{ maxWidth: 100 }} /> vs releasable+disputed+refunded+released ৳10000 → <b role="status">{ledger25(held, 6000, 1000, 1000, 2000)}</b></p></section>;
}
