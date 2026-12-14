"use client";
// Iteration 44 panels — render from src/lib/ops44.ts only, plus a public
// payout explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { PAYOUT44, DISPUTE44, VERIFY44, CHAT44, payout44, dispute44, verify44, chat44 } from "@/lib/ops44";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Payout44Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("payout44Title")} style={{ marginBottom: 18 }}><h3>💸 {t("payout44Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PAYOUT44} />
    <p style={gray}>Checker (preview): <b role="status">{payout44("Pending, illustrative fee")}</b> · <b role="status">{payout44("withdraw now")}</b></p></section>;
}
export function Dispute44Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("dispute44Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("dispute44Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DISPUTE44} />
    <p style={gray}>Checker (preview): <b role="status">{dispute44("Evidence preserved")}</b> · <b role="status">{dispute44("refund guaranteed")}</b></p></section>;
}
export function Verify44Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("verify44Title")} style={{ marginBottom: 18 }}><h3>🪪 {t("verify44Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={VERIFY44} />
    <p style={gray}>Checker (preview): <b role="status">{verify44("Ownership checked")}</b> · <b role="status">{verify44("buy verification")}</b></p></section>;
}
export function Chat44Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("chat44Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("chat44Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHAT44} />
    <p style={gray}>Checker (preview): <b role="status">{chat44("Provisional, owner open")}</b> · <b role="status">{chat44("trademark cleared")}</b></p></section>;
}
/** Public payout explainer on /campaigns. */
export function PayoutGuide44() {
  const { t } = useLang();
  const rows: [string, string][] = [["payoutHow", "payoutHowDef"], ["disputeHow", "disputeHowDef"], ["verifyHow", "verifyHowDef"]];
  return (
    <section className="panel" aria-label={t("payout44Title")} style={{ marginTop: 22 }}>
      <h3>💸 {t("payout44Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
