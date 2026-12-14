"use client";
// Iteration 30 panels — render from src/lib/ops30.ts only. Preview/spec,
// plus public onboarding checklist (get-started) and policy panel (trust).
import { useLang } from "@/lib/i18n";
import { DASH30, TRUST30, SEO30, ONBOARD30, demoLiveLabel30, policyVersion30, sitemapGuard30, onboardStep30 } from "@/lib/ops30";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Dash30Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("dash30Title")} style={{ marginBottom: 18 }}><h3>📊 {t("dash30Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DASH30} />
    <p style={gray}>Demo/live checker (preview): <b role="status">{demoLiveLabel30("earnings", false)}</b></p></section>;
}
export function Trust30Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("trust30Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("trust30Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={TRUST30} />
    <p style={gray}>Policy checker (preview): <b role="status">{policyVersion30("terms")}</b></p></section>;
}
export function Seo30Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("seo30Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("seo30Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SEO30} />
    <p style={gray}>Sitemap checker (preview): <b role="status">{sitemapGuard30("/campaigns/demo-c1")}</b></p></section>;
}
export function Onboard30Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("onboard30Title")} style={{ marginBottom: 18 }}><h3>🧭 {t("onboard30Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ONBOARD30} />
    <p style={gray}>Onboarding checker (preview): <b role="status">{onboardStep30("creator")}</b></p></section>;
}
/** Public first-run checklist on /get-started — one next step per role. */
export function OnboardChecklist30() {
  const { t } = useLang();
  const rows: [string, string][] = [["onbStepRole","onbStepRoleDef"],["onbStepProfile","onbStepProfileDef"],["onbStepVerify","onbStepVerifyDef"],["onbStepFirst","onbStepFirstDef"]];
  return <section className="panel" aria-label={t("onboard30Title")} style={{ marginTop: 22 }}>
    <h3>🧭 {t("onboard30Title")}</h3>
    {rows.map(([k,d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    <p style={gray}>{t("onbNoCard")}</p>
  </section>;
}
/** Public policy-version panel on /trust — entity owner-open, never invented. */
export function PolicyPanel30() {
  const { t } = useLang();
  const rows: [string, string][] = [["polScope","polScopeDef"],["polConsent","polConsentDef"],["polPrivacy","polPrivacyDef"]];
  return <section className="panel" aria-label={t("trust30Title")} style={{ marginTop: 22 }}>
    <h3>⚖️ {t("trust30Title")}</h3>
    {rows.map(([k,d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
  </section>;
}
