"use client";
// Iteration 24 panels — render from src/lib/ops24.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { FORK24, SIMPLE24, fork24 } from "@/lib/ops24";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Fork24Panel() {
  const { t } = useLang(); const [open, setOpen] = useState(8);
  return <section className="panel" aria-label={t("fork24Title")} style={{ marginBottom: 18 }}><h3>🍴 {t("fork24Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={FORK24} />
    <p style={gray}>Fork checker (preview): blockers open <input className="input" type="number" value={open} onChange={(e) => setOpen(Number(e.target.value))} aria-label="Blockers open" style={{ maxWidth: 80 }} /> → <b role="status">{fork24(open)}</b> — Path A prepares guardrails only, never enables money.</p></section>;
}
export function Simple24Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("simple24Title")} style={{ marginBottom: 18 }}><h3>🤍 {t("simple24Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SIMPLE24} /></section>;
}
