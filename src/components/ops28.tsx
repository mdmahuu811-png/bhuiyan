"use client";
// Iteration 28 panels — render from src/lib/ops28.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { LANG28, ORDER28, chromeLabel28, shellMode28 } from "@/lib/ops28";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Lang28Panel() {
  const { t, lang } = useLang();
  return <section className="panel" aria-label={t("lang28Title")} style={{ marginBottom: 18 }}><h3>🌐 {t("lang28Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={LANG28} />
    <p style={gray}>Chrome-label guard (preview): <b role="status">{chromeLabel28(lang, "saveCreator")}</b></p></section>;
}
export function Order28Panel() {
  const { t } = useLang(); const [w, setW] = useState(390);
  return <section className="panel" aria-label={t("order28Title")} style={{ marginBottom: 18 }}><h3>📱 {t("order28Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ORDER28} />
    <p style={gray}>Shell checker (preview): <input className="input" type="number" value={w} onChange={(e) => setW(+e.target.value || 0)} aria-label="Viewport width" style={{ maxWidth: 120 }} /> px → <b role="status">{shellMode28(w)}</b></p></section>;
}
