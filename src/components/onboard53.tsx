"use client";
import Link from "next/link";
import { useState } from "react";
import { LANGS, useLang } from "@/lib/i18n";

// Iteration 53: 3-screen onboarding — language, role, goal.
// Language pills follow the locked owner order English, Bangla,
// Hindi, Nepali (LANGS). One choice per screen; skip anytime.
export function Onboard53() {
  const { lang, setLang, t } = useLang();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<"brand" | "creator">("brand");
  const goals = role === "brand"
    ? [["/creators", t("goalFind53")], ["/dashboard/create-campaign", t("goalCamp53")], ["/signup?role=brand", t("goalJoin53")]]
    : [["/campaigns", t("goalEarn53")], ["/signup?role=creator", t("goalJoin53")], ["/creators", t("goalLook53")]];
  return (
    <section className="onboard53" aria-label={t("onboard53")}>
      <div className="onboard53-dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
      {step === 0 && (<>
        <h2>{t("lang52")}</h2>
        <div className="onboard53-row" role="group" aria-label={t("lang52")}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" className={lang === l.code ? "on" : ""} aria-pressed={lang === l.code}
              onClick={() => { setLang(l.code); setStep(1); }}>{l.label}</button>
          ))}
        </div>
      </>)}
      {step === 1 && (<>
        <h2>{t("role53")}</h2>
        <div className="onboard53-row">
          <button type="button" onClick={() => { setRole("brand"); setStep(2); }}>🏢 {t("brand53")}</button>
          <button type="button" onClick={() => { setRole("creator"); setStep(2); }}>🎬 {t("creator53")}</button>
        </div>
      </>)}
      {step === 2 && (<>
        <h2>{t("goal53")}</h2>
        <div className="onboard53-row">
          {goals.map(([href, label], i) => (
            <Link key={href + label} href={href} className={i === 0 ? "btn btn-lime" : "btn btn-ghost"}>{label}</Link>
          ))}
        </div>
      </>)}
      <p className="onboard53-skip">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>← {t("back53")}</button>}
        <Link href="/login">{t("welcome51")} →</Link>
        <Link href="/creators">{t("goalLook53")} →</Link>
      </p>
    </section>
  );
}

// Iteration 53: Creators/Campaigns search toggle, query preserved.
export function SearchToggle53({ active, q }: { active: "creators" | "campaigns"; q: string }) {
  const { t } = useLang();
  const suffix = q ? `?q=${encodeURIComponent(q)}` : "";
  return (
    <nav className="toggle53" aria-label={t("search53")}>
      <Link href={`/creators${suffix}`} aria-current={active === "creators" ? "page" : undefined} className={active === "creators" ? "on" : ""}>{t("creators53")}</Link>
      <Link href={`/campaigns${suffix}`} aria-current={active === "campaigns" ? "page" : undefined} className={active === "campaigns" ? "on" : ""}>{t("campaigns53")}</Link>
    </nav>
  );
}
