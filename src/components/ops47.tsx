"use client";
// Iteration 47 panels — render from src/lib/ops47.ts only, plus a public
// referral and pricing explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { REF47, PRO47, PRICE47, CHAT47, ref47, pro47, price47, chat47 } from "@/lib/ops47";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Ref47Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("ref47Title")} style={{ marginBottom: 18 }}><h3>🎁 {t("ref47Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={REF47} />
    <p style={gray}>Checker (preview): <b role="status">{ref47("Illustrative referral")}</b> · <b role="status">{ref47("lifetime guaranteed")}</b></p></section>;
}
export function Pro47Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("pro47Title")} style={{ marginBottom: 18 }}><h3>⭐ {t("pro47Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PRO47} />
    <p style={gray}>Checker (preview): <b role="status">{pro47("Subscription status only")}</b> · <b role="status">{pro47("Pro buys ranking")}</b></p></section>;
}
export function Price47Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("price47Title")} style={{ marginBottom: 18 }}><h3>🧮 {t("price47Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PRICE47} />
    <p style={gray}>Checker (preview): <b role="status">{price47("Estimate labelled")}</b> · <b role="status">{price47("guaranteed earnings")}</b></p></section>;
}
export function Chat47Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("chat47Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("chat47Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHAT47} />
    <p style={gray}>Checker (preview): <b role="status">{chat47("Provisional, owner open")}</b> · <b role="status">{chat47("name cleared")}</b></p></section>;
}
/** Public referral and pricing explainer on /campaigns. */
export function RefGuide47() {
  const { t } = useLang();
  const rows: [string, string][] = [["refHow", "refHowDef"], ["proHow", "proHowDef"], ["calcHow", "calcHowDef"]];
  return (
    <section className="panel" aria-label={t("ref47Title")} style={{ marginTop: 22 }}>
      <h3>🎁 {t("ref47Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
