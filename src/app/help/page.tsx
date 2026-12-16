"use client";
import { useState } from "react";
import Link from "next/link";
import { faqs } from "@/lib/data";
import { helpArticles } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { Faq, PageHero } from "@/components/ui";
import { LineIcon } from "@/components/line-icon";

const cats = [
  ["sparkles", "Getting Started", "Accounts, profiles and verification"],
  ["clapper", "For Promoters", "Applications, proof and earnings"],
  ["megaphone", "Campaigns", "Browse, apply and proof"],
  ["wallet", "Payments & Payouts", "Held money, wallet and withdrawals"],
  ["shield", "Trust & Safety", "Reporting, disputes and rules"],
  ["gear", "Account Settings", "Password, notifications and privacy"],
];

export default function HelpPage() {
  const { lang, t } = useLang(); const bn = lang === "bn";
  const [q, setQ] = useState(""); const [topic233, setTopic233] = useState(""); // i233 topic never writes into search
  // i234 topic is its own state with an explicit map — topic words are
  // never text-searched into FAQ (Payments topic used to empty the FAQ).
  const topicFaq234: Record<string, string[]> = { "Getting Started": ["verified", "platforms"], "For Promoters": ["paid", "posts"],
    "Campaigns": ["posts", "work"], "Payments & Payouts": ["paid"], "Trust & Safety": ["work"], "Account Settings": ["verified"] };
  const shown = faqs.filter((f) => (!q || `${f.q} ${f.a}`.toLowerCase().includes(q.toLowerCase()))
    && (!topic233 || (topicFaq234[topic233] || []).some((w) => `${f.q} ${f.a}`.toLowerCase().includes(w))));
  const articles233 = helpArticles.filter((a) => (!q || `${a.titleEn} ${a.titleBn} ${a.cat}`.toLowerCase().includes(q.toLowerCase()))
    && (!topic233 || a.cat === topic233 || (topic233 === "For Promoters" && a.cat === "For Creators")));
  return (
    <>
      <PageHero title="Help Centre" sub="Answers for promoters — in English and Bangla." />
      <section className="sec" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <div style={{ maxWidth: 680, margin: "0 auto 48px" }}>
            <input className="input" style={{ padding: "16px 20px", fontSize: 16, borderRadius: 14 }}
              placeholder="Search help articles…" value={q} onChange={(e) => setQ(e.target.value)}
              aria-label="Search help" />
          </div>
          <p style={{ textAlign: "center", color: "var(--gray)", margin: "0 0 14px" }}>{t("help50")}</p>
          <div className="chip-row" style={{ justifyContent: "center", marginBottom: 40 }}>
            <button type="button" className={!topic233 ? "on" : ""} aria-pressed={!topic233} onClick={() => setTopic233("")}>{t("all49")}</button>
            {cats.map(([icon, title]) => (
              <button key={title} type="button" className={topic233 === title ? "on" : ""} aria-pressed={topic233 === title} onClick={() => setTopic233(topic233 === title ? "" : title)}><LineIcon name={icon} size={16} /> {title}</button>
            ))}
          </div>
          <p style={{ textAlign: "center", color: "var(--gray)" }} aria-live="polite">{articles233.length} articles · {shown.length} answers
            {(q || topic233) && <> · <button type="button" className="btn btn-ghost" style={{ padding: "6px 14px", minHeight: 44 }} onClick={() => { setQ(""); setTopic233(""); }}>Clear</button></>}</p>
          <div className="sec-head"><h2>Help articles</h2></div>
          <div className="grid3" style={{ marginBottom: 64 }}>
            {articles233.map((a) => (
              <Link key={a.slug} href={`/help/${a.slug}`} className="card cat">
                <span className="chip">{a.cat}</span>
                <h3 style={{ marginTop: 14 }}>{bn ? a.titleBn : a.titleEn}</h3>
                <p>English + বাংলা →</p>
              </Link>))}
          </div>
          {!articles233.length && <p style={{ textAlign: "center", color: "var(--gray)", marginBottom: 48 }}>No help articles match. Clear the search or topic above.</p>}
          <div className="sec-head"><h2>Frequently asked questions</h2></div>
          {shown.length ? <Faq items={shown} /> : (
            <p style={{ textAlign: "center", color: "var(--gray)" }}>
              No answers match. Try different words, clear the topic, or <Link href="/contact" style={{ fontWeight: 800 }}>contact support</Link>.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
