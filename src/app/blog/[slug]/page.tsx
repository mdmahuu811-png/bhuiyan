"use client";
import Link from "next/link";
import { use, useState } from "react";
import { posts } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { lang, setLang } = useLang(); const bn = lang === "bn"; const hi = lang === "hi"; const ne = lang === "ne";
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound(); // I23 P0: unknown slug = real 404, never soft-404 200
  const related = posts.filter((x) => x.slug !== slug).slice(0, 3);
  // i272 CTA/share/related/tag/date/read follow the interface language;
  // share reports shared/copied/failed honestly, never silent false success.
  const [shareMsg272, setShareMsg272] = useState("");
  const L272 = {
    en: { start: "Get Started →", share: "Share article", related: "Related articles", shared: "Shared.", copied: "Link copied.", cancelled: "Share cancelled — nothing was shared.", failed: "Sharing failed — copy the address from your browser.", min: "{n} min read" },
    bn: { start: "শুরু করুন →", share: "আর্টিকেল শেয়ার করুন", related: "সম্পর্কিত আর্টিকেল", shared: "শেয়ার হয়েছে।", copied: "লিংক কপি হয়েছে।", cancelled: "শেয়ার বাতিল হয়েছে — কিছু শেয়ার হয়নি।", failed: "শেয়ার হয়নি — ব্রাউজার থেকে ঠিকানা কপি করুন।", min: "{n} মিনিট পড়া" },
    hi: { start: "शुरू करें →", share: "लेख साझा करें", related: "संबंधित लेख", shared: "साझा हुआ।", copied: "लिंक कॉपी हुआ।", cancelled: "साझा रद्द हुआ — कुछ साझा नहीं हुआ।", failed: "साझा नहीं हुआ — ब्राउज़र से पता कॉपी करें।", min: "{n} मिनट पढ़ना" },
    ne: { start: "सुरु गर्नुहोस् →", share: "लेख साझा गर्नुहोस्", related: "सम्बन्धित लेख", shared: "साझा भयो।", copied: "लिङ्क कपी भयो।", cancelled: "साझा रद्द भयो — केही साझा भएन।", failed: "साझा भएन — ब्राउजरबाट ठेगाना कपी गर्नुहोस्।", min: "{n} मिनेट पढाइ" },
  }[lang];
  const tag272: Record<string, Record<string, string>> = {
    "Promoter Tips": { en: "Promoter Tips", bn: "Promoter টিপস", hi: "Promoter टिप्स", ne: "Promoter टिप्स" },
    Campaigns: { en: "Campaigns", bn: "Campaign", hi: "Campaign", ne: "Campaign" },
    Growth: { en: "Growth", bn: "গ্রোথ", hi: "ग्रोथ", ne: "ग्रोथ" },
    Platform: { en: "Platform", bn: "প্ল্যাটফর্ম", hi: "प्लेटफ़ॉर्म", ne: "प्लेटफर्म" },
  };
  const locale272 = lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-GB";
  const date272 = (d: string) => new Intl.DateTimeFormat(locale272, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  const read272 = (r: string) => L272.min.replace("{n}", String(parseInt(r, 10) || 0));
  return (
    <article>
      <section style={{ background: `linear-gradient(135deg,hsl(${p.hue},80%,32%),hsl(${(p.hue + 50) % 360},85%,48%))`, color: "#fff", padding: "64px 0" }}>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <span className="chip" style={{ background: "var(--lime)", color: "#1a2e05", marginRight: 8 }}>{tag272[p.tag]?.[lang] ?? p.tag}</span>{" "}
          <span className="chip">English · বাংলা · हिन्दी · नेपाली</span>
          <h1 style={{ fontSize: 40, lineHeight: 1.25, margin: "18px 0 12px" }}>{bn ? p.titleBn : hi && p.titleHi ? p.titleHi : ne && p.titleNe ? p.titleNe : p.titleEn}</h1>
          <p style={{ opacity: .92 }}>{`${p.author} · ${date272(p.date)} · ${read272(p.read)}`}</p>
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
            <Link href="/signup" className="btn btn-lime">{L272.start}</Link>
            <button type="button" className="btn btn-white" onClick={async () => { setShareMsg272(""); const url = window.location.href;
              try { if (navigator.share) { await navigator.share({ title: document.title, url }); setShareMsg272(L272.shared); }
                else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); setShareMsg272(L272.copied); } else { const ta=document.createElement("textarea"); ta.value=url; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); const ok289=document.execCommand("copy"); ta.remove(); setShareMsg272(ok289 ? L272.copied : L272.failed); } }
              catch (e) { setShareMsg272((e as Error)?.name === "AbortError" ? L272.cancelled : L272.failed); } }}>{L272.share}</button>
          </span>
          {shareMsg272 && <p role="status" aria-live="polite" style={{ color: "#fff", margin: "10px 0 0" }}>{shareMsg272}</p>}
        </div>
        <h2>{L272.related}</h2>
        <div className="grid3">
          {related.map((r) => (
            <Link key={r.slug} href={`/blog/${r.slug}`} className="card" style={{ padding: 22 }}>
              <span className="chip">{tag272[r.tag]?.[lang] ?? r.tag}</span>{" "}
              <h3 style={{ fontSize: 17, lineHeight: 1.45 }}>{bn ? r.titleBn : hi && r.titleHi ? r.titleHi : ne && r.titleNe ? r.titleNe : r.titleEn}</h3>
              <p style={{ color: "var(--gray)", fontSize: 13 }}>{`${date272(r.date)} · ${read272(r.read)}`}</p>
            </Link>))}
        </div>
      </div>
    </article>
  );
}
