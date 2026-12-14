"use client";
// Iteration 31 panels — render from src/lib/ops31.ts only, plus a public
// campaign-budget explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { WORDMARK31, CAMP31, ENTRY31, DUCK31, dualBudget31, eligibility31, urgency31 } from "@/lib/ops31";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Wordmark31Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("camp31Title")} style={{ marginBottom: 18 }}><h3>🎨 {t("camp31Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={WORDMARK31} /></section>;
}
export function Camp31Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("camp31Title")} style={{ marginBottom: 18 }}><h3>🎯 {t("camp31Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CAMP31} />
    <p style={gray}>Checker (preview): <b role="status">{dualBudget31(30000, 10000, 3)}</b> · <b role="status">{eligibility31(["category", "district"])}</b> · <b role="status">{urgency31("Apply by 20 Dec")}</b></p></section>;
}
export function Entry31Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("entry31Title")} style={{ marginBottom: 18 }}><h3>🌐 {t("entry31Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ENTRY31} /></section>;
}
export function Duck31Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("duck31Title")} style={{ marginBottom: 18 }}><h3>🦆 {t("duck31Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DUCK31} /></section>;
}
/** Public dual-budget / eligibility explainer on /campaigns. */
export function CampBudget31() {
  const { t } = useLang();
  const rows: [string, string][] = [["campDual", "campDualDef"], ["campElig", "campEligDef"]];
  return (
    <section className="panel" aria-label={t("camp31Title")} style={{ marginTop: 22 }}>
      <h3>🎯 {t("camp31Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
      <p style={gray}>{t("campNoUrgency")}</p>
    </section>
  );
}
