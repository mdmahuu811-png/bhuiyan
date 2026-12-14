"use client";
// Iteration 38 panels — render from src/lib/ops38.ts only, plus a public
// security explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { ADM38, SEC38, DASH38, adm38, sec38, dash38 } from "@/lib/ops38";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Adm38Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("adm38Title")} style={{ marginBottom: 18 }}><h3>🗂️ {t("adm38Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ADM38} />
    <p style={gray}>Checker (preview): <b role="status">{adm38("Distinct reviewer assigned")}</b> · <b role="status">{adm38("self-approve this payout")}</b></p></section>;
}
export function Sec38Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("sec38Title")} style={{ marginBottom: 18 }}><h3>🔐 {t("sec38Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SEC38} />
    <p style={gray}>Checker (preview): <b role="status">{sec38("MFA enabled for admin")}</b> · <b role="status">{sec38("password in log")}</b></p></section>;
}
export function Dash38Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("dash38Title")} style={{ marginBottom: 18 }}><h3>🏠 {t("dash38Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DASH38} />
    <p style={gray}>Checker (preview): <b role="status">{dash38("Next step: review applications")}</b> · <b role="status">{dash38("guaranteed earnings")}</b></p></section>;
}
/** Public security explainer on /campaigns. */
export function SecGuide38() {
  const { t } = useLang();
  const rows: [string, string][] = [["secHow", "secHowDef"], ["secData", "secDataDef"], ["secNever", "secNeverDef"]];
  return (
    <section className="panel" aria-label={t("sec38Title")} style={{ marginTop: 22 }}>
      <h3>🔐 {t("sec38Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
