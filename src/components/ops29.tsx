"use client";
// Iteration 29 panels — render from src/lib/ops29.ts only. Preview/spec,
// plus the public checkout glossary (Qwen canonical terms, 4-lang).
import { useLang } from "@/lib/i18n";
import { CHECKOUT29, GLOSSARY29, advanceSplit29, glossaryGuard29 } from "@/lib/ops29";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Checkout29Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("checkout29Title")} style={{ marginBottom: 18 }}><h3>🧾 {t("checkout29Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHECKOUT29} />
    <p style={gray}>Advance checker (preview): ৳10,000 @ 25% → <b role="status">{advanceSplit29(10000, 25)}</b></p></section>;
}
export function Glossary29Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("glossary29Title")} style={{ marginBottom: 18 }}><h3>📖 {t("glossary29Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={GLOSSARY29} />
    <p style={gray}>Glossary guard (preview): <b role="status">{glossaryGuard29("held")}</b></p></section>;
}
/** Public glossary shown at checkout — same terms as order room/support. */
export function CheckoutGlossary29() {
  const { t } = useLang();
  const rows: [string, string][] = [
    ["glossAdvance", "glossAdvanceDef"], ["glossHeld", "glossHeldDef"],
    ["glossCounted", "glossCountedDef"], ["glossDispute", "glossDisputeDef"],
    ["glossRefundStage", "glossRefundStageDef"],
  ];
  return <section className="panel" aria-label={t("glossary29Title")} style={{ marginTop: 22 }}>
    <h3>📖 {t("glossary29Title")}</h3>
    {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
  </section>;
}
