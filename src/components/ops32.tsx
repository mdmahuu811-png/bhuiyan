"use client";
// Iteration 32 panels — render from src/lib/ops32.ts only, plus a public
// apply/selection explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { CAMP32, WORD32, READ32, MIST32, dualBudget32, applyState32, selection32, wordmark32 } from "@/lib/ops32";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Camp32Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("camp32Title")} style={{ marginBottom: 18 }}><h3>🎯 {t("camp32Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CAMP32} />
    <p style={gray}>Checker (preview): <b role="status">{dualBudget32(30000, 3)}</b> · <b role="status">{applyState32("verification-pending")}</b> · <b role="status">{selection32("Still reviewing")}</b></p></section>;
}
export function Word32Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("word32Title")} style={{ marginBottom: 18 }}><h3>🎨 {t("word32Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={WORD32} />
    <p style={gray}>Checker (preview): <b role="status">{wordmark32("header")}</b> · <b role="status">{wordmark32("checkout")}</b></p></section>;
}
export function Read32Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("read32Title")} style={{ marginBottom: 18 }}><h3>🌐 {t("read32Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={READ32} /></section>;
}
export function Mist32Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("mist32Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("mist32Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MIST32} /></section>;
}
/** Public apply / selection explainer on /campaigns. */
export function ApplyGuide32() {
  const { t } = useLang();
  const rows: [string, string][] = [["applyHow", "applyHowDef"], ["selectHow", "selectHowDef"], ["campFair", "campFairDef"]];
  return (
    <section className="panel" aria-label={t("camp32Title")} style={{ marginTop: 22 }}>
      <h3>🎯 {t("camp32Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
