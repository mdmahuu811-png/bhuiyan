"use client";
import { useState } from "react";
import Link from "next/link";
import { faqs } from "@/lib/data";
import { helpArticles } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { Faq, PageHero } from "@/components/ui";
import { PaymentRoutes } from "@/components/money";

const cats = [
  ["🚀", "Getting Started", "Accounts, profiles and verification"],
  ["🎬", "For Creators", "Packages, applications and earnings"],
  ["🏢", "For Brands", "Campaigns, hiring and approvals"],
  ["💸", "Payments & Payouts", "Held money, wallet and withdrawals"],
  ["🛡", "Trust & Safety", "Reporting, disputes and rules"],
  ["⚙️", "Account Settings", "Password, notifications and privacy"],
];

export default function HelpPage() {
  const { lang } = useLang(); const bn = lang === "bn";
  const [q, setQ] = useState("");
  const shown = faqs.filter((f) => !q || `${f.q} ${f.a}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHero title="Help Centre" sub="Answers for brands and creators — in Bangla and English." />
      <section className="sec" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <div style={{ maxWidth: 680, margin: "0 auto 48px" }}>
            <input className="input" style={{ padding: "16px 20px", fontSize: 16, borderRadius: 14 }}
              placeholder="🔍 Search help articles…" value={q} onChange={(e) => setQ(e.target.value)}
              aria-label="Search help" />
          </div>
          <div className="grid3" style={{ marginBottom: 64 }}>
            {cats.map(([icon, title, desc]) => (
              <div key={title} className="card cat">
                <div className="cat-ic">{icon}</div>
                <h3>{title}</h3><p>{desc}</p>
              </div>
            ))}
          </div>
          <div className="sec-head"><h2>Help articles</h2></div>
          <div className="grid3" style={{ marginBottom: 64 }}>
            {helpArticles.filter((a) => !q || `${a.titleEn} ${a.titleBn} ${a.cat}`.toLowerCase().includes(q.toLowerCase())).map((a) => (
              <Link key={a.slug} href={`/help/${a.slug}`} className="card cat">
                <span className="chip">{a.cat}</span>
                <h3 style={{ marginTop: 14 }}>{bn ? a.titleBn : a.titleEn}</h3>
                <p>বাংলা + English →</p>
              </Link>))}
          </div>
          <div style={{maxWidth:860,margin:"0 auto 64px"}}><PaymentRoutes /></div>
          <div className="sec-head"><h2>Frequently asked questions</h2></div>
          {shown.length ? <Faq items={shown} /> : (
            <p style={{ textAlign: "center", color: "var(--gray)" }}>
              No answers match “{q}”. Try different words, or contact support from your dashboard.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
