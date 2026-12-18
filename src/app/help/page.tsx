"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { helpArticles, type HelpArticleFull } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { Faq, PageHero } from "@/components/ui";
import { LineIcon } from "@/components/line-icon";

const cats = [
  ["sparkles", "Getting Started", "Accounts, profiles and verification"],
  ["clapper", "For Promoters", "Applications, proof and earnings"],
  ["megaphone", "Campaigns", "Browse, apply and proof"],
  ["wallet", "Payments & Payouts", "Pending to Available, wallet and payouts"],
  ["shield", "Trust & Safety", "Reporting, disputes and rules"],
  ["gear", "Account Settings", "Password, notifications and privacy"],
];

export default function HelpPage() {
  const { lang, t } = useLang(); const catLabel237: Record<string,string> = { "Getting Started": t("catStart237"), "For Promoters": t("catProm237"), "For Creators": t("catProm237"), "Campaigns": t("catCamp237"), "Payments & Payouts": t("catPay237"), "Trust & Safety": t("catTrust237"), "Account Settings": t("catAcct237") }; const artTitle237 = (a: HelpArticleFull) => lang==="bn"?a.titleBn:lang==="hi"?(a.titleHi??a.titleEn):lang==="ne"?(a.titleNe??a.titleEn):a.titleEn;
  const [q, setQ] = useState(""); const [topic233, setTopic233] = useState(""); // i233 topic never writes into search
  useEffect(() => { try { const sp = new URLSearchParams(window.location.search); // i397 back from article keeps search
    if (sp.get("q")) setQ(sp.get("q")!.slice(0, 120)); if (sp.get("topic")) setTopic233(sp.get("topic")!); } catch {} }, []);
  useEffect(() => { try { const u = new URL(window.location.href);
    if (q) u.searchParams.set("q", q); else u.searchParams.delete("q");
    if (topic233) u.searchParams.set("topic", topic233); else u.searchParams.delete("topic");
    window.history.replaceState(null, "", u); } catch {} }, [q, topic233]);
  // i234 topic is its own state with an explicit map — topic words are
  // never text-searched into FAQ (Payments topic used to empty the FAQ).
  // i238 FAQ items localised (faq63 promoter model, 4 languages);
  // topic map by index so filtering never depends on English words.
  const topicFaq238: Record<string, number[]> = { "Getting Started": [4, 5], "For Promoters": [2, 3],
    "Campaigns": [3, 1], "Payments & Payouts": [2], "Trust & Safety": [1], "Account Settings": [4] };
  const faqItems238 = [1, 2, 3, 4, 5].map((n) => ({ n, q: t(`faq${n}q63`), a: t(`faq${n}a63`) }));
  const syn314: Record<string, string> = { bikash: "bkash", nogod: "nagad", "ashe nai": "payout", "payment ashe": "payout", "view kom": "counted", "proof disi": "proof", "apply korsi": "application" }; // i314 Banglish help synonyms
  const q272 = q.trim().toLowerCase();
  const qTokens397 = (syn314[q272] || q272).split(/\s+/).filter(Boolean)
    .flatMap((w) => (syn314[w] || w).split(/\s+/)); // i397 "payment ashe nai" matches via tokens
  const alias402: Record<string, string[]> = { proof: ["proof", "live link", "screenshot", "submit"], video: ["video", "live link", "proof", "publish"] }; // i402 proof/video findable in help search
  const match397 = (text: string) => !qTokens397.length || qTokens397.every((w) => { const low = text.toLowerCase(); return low.includes(w) || low.includes(syn314[w] || w) || (alias402[w] || []).some((a) => low.includes(a)); });
  const shown = faqItems238.filter((f) => (match397(`${f.q} ${f.a}`)
    && (!topic233 || (topicFaq238[topic233] || []).includes(f.n))));
  const articles233 = helpArticles.filter((a) => { const f = a as HelpArticleFull;
    return (match397(`${a.titleEn} ${a.titleBn} ${f.titleHi ?? ""} ${f.titleNe ?? ""} ${a.cat} ${a.bodyEn.join(" ")} ${a.bodyBn.join(" ")} ${(f.bodyHi ?? []).join(" ")} ${(f.bodyNe ?? []).join(" ")}`))
    && (!topic233 || a.cat === topic233 || (topic233 === "For Promoters" && a.cat === "For Creators")); });
  const bothEmpty272 = !articles233.length && !shown.length; // i272 one honest empty, never two stacked no-match lines
  return (
    <>
      <PageHero title={t("helpTitle237")} sub={t("helpSub237")} />
      <section className="sec help302 help303 help304 help330" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <form className="help299-searchwrap help304-searchwrap" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}>{/* i397 Enter dismisses keyboard */}<svg className="help304-searchicon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input type="search" className="input help293-search" style={{ padding: "16px 20px", fontSize: 16, borderRadius: 14 }} onKeyDown={(e) => { if (e.key === "Escape") setQ(""); }}
              placeholder={t("helpSearch237")} value={q} maxLength={120} onChange={(e) => setQ(e.target.value)}
              aria-label={t("helpSearchLabel237")} enterKeyHint="search" />
            {q && <button type="button" aria-label={t("helpClear237")} onClick={() => setQ("")} style={{ minWidth: 44, minHeight: 44, border: 0, background: "transparent", fontSize: 18, cursor: "pointer" }}>✕</button>}
          </form>
          <p style={{ textAlign: "center", color: "var(--gray)", margin: "0 0 14px" }}>{t("help50")} · {t("helpType330")}</p>
          <div className="chip-row help293-chips help294-pills help298-pills help299-pills" style={{ marginBottom: 40 }}>{/* i293 pills start at left with fade scroll cue, never cut both sides */}
            <button type="button" className={!topic233 ? "on" : ""} aria-pressed={!topic233} onClick={() => setTopic233("")}>{t("all49")}</button>
            {cats.map(([icon, title]) => (
              <button key={title} type="button" className={topic233 === title ? "on" : ""} aria-pressed={topic233 === title} onClick={() => setTopic233(topic233 === title ? "" : title)}><LineIcon name={icon} size={16} /> {catLabel237[title] ?? title}</button>
            ))}
          </div>
          <p style={{ textAlign: "center", color: "var(--gray)" }} aria-live="polite">{`${articles233.length} ${articles233.length===1?t("helpArtOne237"):t("helpArtMany237")} · ${shown.length} ${shown.length===1?t("helpAnsOne237"):t("helpAnsMany237")}`}
            {(q || topic233) && !bothEmpty272 && <>{/* i290: developer comment must never render as page text (was visible i283 note) */}
            {" "}<button type="button" className="btn btn-ghost" style={{ padding: "6px 14px", minHeight: 44 }} onClick={() => { setQ(""); setTopic233(""); }}>{t("helpClear237")}</button></>}</p>
          {!bothEmpty272 && <><div className="sec-head"><h2>{t("helpArticles237")}</h2></div>{/* i290 no empty articles heading; comment in braces, never rendered */}
          <div className="grid3" style={{ marginBottom: 64 }}>
            {articles233.map((a) => (
              <Link key={a.slug} href={`/help/${a.slug}${q || topic233 ? `?${new URLSearchParams({ ...(q ? { q } : {}), ...(topic233 ? { topic: topic233 } : {}) })}` : ""}`} className="card cat help298-card">
                <span className="chip">{catLabel237[a.cat] ?? a.cat}</span>
                <h3 style={{ marginTop: 14 }}>{artTitle237(a as HelpArticleFull)}</h3>
                <p>{t("helpRead237")}</p>
              </Link>))}
          </div></>}
          {bothEmpty272 ? (
            <div className="panel empty" role="status">
              <h3>{t("helpNoArt237")}</h3>
              <p style={{ color: "var(--gray)" }}>{t("helpNoAns237")}</p>
              <p><button type="button" className="btn btn-ghost" style={{ minHeight: 44 }} onClick={() => { setQ(""); setTopic233(""); }}>{t("helpClear237")}</button>{" "}
              <Link href="/contact" className="btn btn-purple" style={{ minHeight: 44 }}>{t("helpContact237")}</Link></p>
            </div>
          ) : (<>
          {!articles233.length && <p style={{ textAlign: "center", color: "var(--gray)", marginBottom: 48 }}>{t("helpNoArt237")}</p>}
          <div className="sec-head"><h2>{t("helpFaq237")}</h2></div>
          {shown.length ? <Faq items={shown} /> : (
            <p style={{ textAlign: "center", color: "var(--gray)" }}>
              {t("helpNoAns237")} <Link href="/contact" style={{ fontWeight: 800 }}>{t("helpContact237")}</Link>.
            </p>
          )}
          </>)}
          <p style={{ textAlign: "center", marginTop: 40 }}><Link href="/referral" style={{ fontWeight: 800 }}>{t("referral")} →</Link></p>{/* i294 referral reachable from help, preview truth on its page */}
        </div>
      </section>
    </>
  );
}
