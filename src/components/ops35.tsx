"use client";
// Iteration 35 panels — render from src/lib/ops35.ts only, plus a public
// dispute explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { DISP35, SHARE35, MIST35, dispute35, share35, verify35 } from "@/lib/ops35";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Disp35Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("disp35Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("disp35Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DISP35} />
    <p style={gray}>Checker (preview): <b role="status">{dispute35("Under review — evidence requested")}</b> · <b role="status">{dispute35("guaranteed refund")}</b></p></section>;
}
export function Share35Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("share35Title")} style={{ marginBottom: 18 }}><h3>🔗 {t("share35Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SHARE35} />
    <p style={gray}>Checker (preview): <b role="status">{share35("share-image")}</b> · <b role="status">{share35("checkout")}</b></p></section>;
}
export function Mist35Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("mist35Title")} style={{ marginBottom: 18 }}><h3>🪪 {t("mist35Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MIST35} />
    <p style={gray}>Checker (preview): <b role="status">{verify35("verified")}</b> · <b role="status">{verify35("verified-complete-visible")}</b></p></section>;
}
/** Public dispute explainer on /campaigns. */
export function DisputeGuide35() {
  const { t } = useLang();
  const rows: [string, string][] = [["dispHow", "dispHowDef"], ["dispFreeze", "dispFreezeDef"], ["dispAppeal", "dispAppealDef"]];
  return (
    <section className="panel" aria-label={t("disp35Title")} style={{ marginTop: 22 }}>
      <h3>⚖️ {t("disp35Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
