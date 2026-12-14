"use client";
// Iteration 27 panels — render from src/lib/ops27.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { HEADER27, CAMPAIGN27, headerMode27, fundedLabel27 } from "@/lib/ops27";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Header27Panel() {
  const { t } = useLang(); const [w, setW] = useState(1366);
  return <section className="panel" aria-label={t("header27Title")} style={{ marginBottom: 18 }}><h3>🧭 {t("header27Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={HEADER27} />
    <p style={gray}>Width checker (preview): <input className="input" type="number" value={w} onChange={(e) => setW(+e.target.value || 0)} aria-label="Viewport width" style={{ maxWidth: 120 }} /> px → <b role="status">{headerMode27(w)}</b></p></section>;
}
export function Campaign27Panel() {
  const { t } = useLang(); const [sample, setSample] = useState(true);
  return <section className="panel" aria-label={t("campaign27Title")} style={{ marginBottom: 18 }}><h3>🎯 {t("campaign27Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CAMPAIGN27} />
    <p style={gray}>Funded-label guard (preview): <label><input type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} /> sample campaign</label> → <b role="status">{fundedLabel27(sample, true)}</b></p></section>;
}
