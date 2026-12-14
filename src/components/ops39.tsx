"use client";
// Iteration 39 panels — render from src/lib/ops39.ts only, plus a public
// pricing explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { PRO39, PRICE39, SEARCH39, pro39, price39, search39 } from "@/lib/ops39";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Pro39Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("pro39Title")} style={{ marginBottom: 18 }}><h3>⭐ {t("pro39Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PRO39} />
    <p style={gray}>Checker (preview): <b role="status">{pro39("Pro badge shown on profile")}</b> · <b role="status">{pro39("Pro boosts rank in search")}</b></p></section>;
}
export function Price39Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("price39Title")} style={{ marginBottom: 18 }}><h3>🧮 {t("price39Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PRICE39} />
    <p style={gray}>Checker (preview): <b role="status">{price39("Illustrative estimate with assumptions")}</b> · <b role="status">{price39("guaranteed earnings")}</b></p></section>;
}
export function Search39Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("search39Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("search39Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SEARCH39} />
    <p style={gray}>Checker (preview): <b role="status">{search39("Relevance sort, documented")}</b> · <b role="status">{search39("sponsored relevance")}</b></p></section>;
}
/** Public pricing explainer on /campaigns. */
export function PricingGuide39() {
  const { t } = useLang();
  const rows: [string, string][] = [["priceHow", "priceHowDef"], ["priceCalc", "priceCalcDef"], ["priceNever", "priceNeverDef"]];
  return (
    <section className="panel" aria-label={t("price39Title")} style={{ marginTop: 22 }}>
      <h3>🧮 {t("price39Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
