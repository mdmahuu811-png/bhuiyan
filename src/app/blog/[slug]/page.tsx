"use client";
import Link from "next/link";
import { use } from "react";
import { posts } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { lang, setLang } = useLang(); const bn = lang === "bn"; const hi = lang === "hi"; const ne = lang === "ne";
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound(); // I23 P0: unknown slug = real 404, never soft-404 200
  const related = posts.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <article>
      <section style={{ background: `linear-gradient(135deg,hsl(${p.hue},80%,32%),hsl(${(p.hue + 50) % 360},85%,48%))`, color: "#fff", padding: "64px 0" }}>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <span className="chip" style={{ background: "var(--lime)", color: "#1a2e05", marginRight: 8 }}>{p.tag}</span>{" "}
          <span className="chip">English · বাংলা · हिन्दी · नेपाली</span>
          <h1 style={{ fontSize: 40, lineHeight: 1.25, margin: "18px 0 12px" }}>{bn ? p.titleBn : hi && p.titleHi ? p.titleHi : ne && p.titleNe ? p.titleNe : p.titleEn}</h1>
          <p style={{ opacity: .92 }}>{p.author} · {p.date} · {p.read}</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-white" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
            <button className="btn btn-white" aria-pressed={bn} onClick={() => setLang("bn")}>বাংলা</button>
            <button className="btn btn-white" aria-pressed={hi} onClick={() => setLang("hi")}>हिन्दी</button>
            <button className="btn btn-white" aria-pressed={ne} onClick={() => setLang("ne")}>नेपाली</button>
          </div>
        </div>
      </section>
      <div className="prose">
        {((hi||ne) && !(hi?p.bodyHi:p.bodyNe)) && <p className="ok">{hi?"इस लेख का हिन्दी संस्करण जल्द आ रहा है — नीचे English संस्करण है।":"यस लेखको नेपाली संस्करण चाँडै आउँदैछ — तल English संस्करण छ।"}</p>}
        {(bn ? p.bodyBn : hi && p.bodyHi ? p.bodyHi : ne && p.bodyNe ? p.bodyNe : p.bodyEn).map((para, i) => <p key={i} style={{ fontSize: 17 }}>{para}</p>)}
        <div className="cta" style={{ marginTop: 44 }}>
          <div><h2 style={{ color: "#fff" }}>{bn ? "আজই শুরু করুন" : hi ? "आज ही शुरू करें" : ne ? "आजै सुरु गर्नुहोस्" : "Start today"}</h2><p>{bn ? "Promoter হয়ে campaign-এ apply করুন, logo বসান, প্রতি মিলিয়ন counted view-তে dollar আয় করুন।" : hi ? "Promoter बनकर campaign में apply करें, logo लगाएं और प्रति million counted views पर dollar कमाएं।" : ne ? "Promoter बनेर campaign मा apply गर्नुहोस्, logo राख्नुहोस् र प्रति million counted views मा dollar कमाउनुहोस्।" : "Join as a promoter, apply to campaigns and earn dollars per million counted views."}</p></div>
          <span style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/signup" className="btn btn-lime">Get Started →</Link>
            <button type="button" className="btn btn-white" onClick={async () => { const url = window.location.href;
              try { if (navigator.share) await navigator.share({ title: document.title, url }); else await navigator.clipboard.writeText(url); } catch {} }}>Share article</button>
          </span>
        </div>
        <h2>Related articles</h2>
        <div className="grid3">
          {related.map((r) => (
            <Link key={r.slug} href={`/blog/${r.slug}`} className="card" style={{ padding: 22 }}>
              <span className="chip">{r.tag}</span>
              <h3 style={{ fontSize: 17, lineHeight: 1.45 }}>{bn ? r.titleBn : hi && r.titleHi ? r.titleHi : ne && r.titleNe ? r.titleNe : r.titleEn}</h3>
              <p style={{ color: "var(--gray)", fontSize: 13 }}>{r.date} · {r.read}</p>
            </Link>))}
        </div>
      </div>
    </article>
  );
}
