"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { use, useEffect, useState } from "react";
import { creators, type Creator } from "@/lib/data";
import { fetchCreator } from "@/lib/store";
import { DemoBadge, ShareButtons, toast } from "@/components/widgets";
import { TrustPanel } from "@/components/money";
import { ReportBlock } from "@/components/proof";
import { useLang } from "@/lib/i18n";
import { isReservedUsername } from "@/lib/ops18";
import { fmtViews } from "@/lib/data";

export default function CreatorProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params); const { t, lang } = useLang();
  const L276 = { en: { loading: "Loading promoter profile", resH: "Reserved name", resP: "This name belongs to the platform (admin/support/system routes) and is never a promoter profile.", nfH: "Promoter not found", nfP: "This profile may have moved.", browse: "Browse promoter profiles", camp: "Campaigns", help: "Help Centre", home: "Home" },
    bn: { loading: "promoter প্রোফাইল লোড হচ্ছে", resH: "সংরক্ষিত নাম", resP: "এই নাম platform-এর (admin/support/system route), কখনো promoter প্রোফাইল নয়।", nfH: "Promoter পাওয়া যায়নি", nfP: "এই প্রোফাইল সরে যেতে পারে।", browse: "promoter প্রোফাইল দেখুন", camp: "Campaign", help: "সহায়তা কেন্দ্র", home: "হোম" },
    hi: { loading: "promoter प्रोफ़ाइल लोड हो रही है", resH: "आरक्षित नाम", resP: "यह नाम platform का है (admin/support/system route), कभी promoter प्रोफ़ाइल नहीं।", nfH: "Promoter नहीं मिला", nfP: "यह प्रोफ़ाइल हट सकती है।", browse: "promoter प्रोफ़ाइल देखें", camp: "Campaign", help: "सहायता केंद्र", home: "होम" },
    ne: { loading: "promoter प्रोफाइल लोड हुँदैछ", resH: "आरक्षित नाम", resP: "यो नाम platform को हो (admin/support/system route), कहिल्यै promoter प्रोफाइल होइन।", nfH: "Promoter भेटिएन", nfP: "यो प्रोफाइल सरेको हुन सक्छ।", browse: "promoter प्रोफाइल हेर्नुहोस्", camp: "Campaign", help: "सहायता केन्द्र", home: "होम" } }[lang] || { loading: "Loading promoter profile", resH: "Reserved name", resP: "This name belongs to the platform (admin/support/system routes) and is never a promoter profile.", nfH: "Promoter not found", nfP: "This profile may have moved.", browse: "Browse promoter profiles", camp: "Campaigns", help: "Help Centre", home: "Home" };
  const L282 = { en: { sample: "Sample profile — not a real promoter", sampleMetrics: "Sample numbers only — not checked, not real reach.", saveOff: "Saving is for real promoter profiles", mediaOff: "Media kits are for real promoter profiles" },
    bn: { sample: "নমুনা profile — আসল promoter নয়", sampleMetrics: "শুধু নমুনা সংখ্যা — যাচাই করা নয়, আসল reach নয়।", saveOff: "Save শুধু আসল promoter profile-এর জন্য", mediaOff: "Media kit শুধু আসল promoter profile-এর জন্য" },
    hi: { sample: "नमूना profile — असली promoter नहीं", sampleMetrics: "केवल नमूना संख्याएँ — जाँची नहीं गईं, असली reach नहीं।", saveOff: "Save केवल असली promoter profile के लिए है", mediaOff: "Media kit केवल असली promoter profile के लिए है" },
    ne: { sample: "नमुना profile — वास्तविक promoter होइन", sampleMetrics: "नमुना सङ्ख्या मात्र — जाँचिएको होइन, वास्तविक reach होइन।", saveOff: "Save वास्तविक promoter profile का लागि मात्र हो", mediaOff: "Media kit वास्तविक promoter profile का लागि मात्र हो" } }[lang];
  const L291 = { en: { errH: "Could not load this profile", errP: "The profile check did not finish — this does not mean the promoter does not exist. Check your connection and try again.", retry: "Try again" },
    bn: { errH: "এই প্রোফাইল লোড হয়নি", errP: "প্রোফাইল যাচাই শেষ হয়নি — এর মানে promoter নেই এমন নয়। Connection দেখে আবার চেষ্টা করুন।", retry: "আবার চেষ্টা করুন" },
    hi: { errH: "यह प्रोफ़ाइल लोड नहीं हुई", errP: "प्रोफ़ाइल जाँच पूरी नहीं हुई — इसका मतलब यह नहीं कि promoter मौजूद नहीं है। Connection देखकर फिर कोशिश करें।", retry: "फिर कोशिश करें" },
    ne: { errH: "यो प्रोफाइल लोड भएन", errP: "प्रोफाइल जाँच सकिएन — यसको अर्थ promoter छैन भन्ने होइन। Connection हेरेर फेरि प्रयास गर्नुहोस्।", retry: "फेरि प्रयास गर्नुहोस्" } }[lang] || { errH: "Could not load this profile", errP: "The profile check did not finish — this does not mean the promoter does not exist. Check your connection and try again.", retry: "Try again" }; // i291 timeout/error never infinite skeleton, unknown != unavailable
  const [c, setC] = useState<Creator | null>(() => creators.find((x) => x.username === username || x.id === username) ?? null);
  const [live, setLive] = useState(false); const [checked, setChecked] = useState(!!c);
  const [loadErr291, setLoadErr291] = useState(false); const [attempt291, setAttempt291] = useState(0);
  useEffect(() => { let done291 = false; setLoadErr291(false);
    const timer291 = setTimeout(() => { if (!done291) { done291 = true; setChecked(true); setLoadErr291(true); } }, 9000); // i291 hard cap: skeleton can never hang forever (dynamic import/Firestore stall)
    fetchCreator(username).then(({ item, live, error291 }) => { if (done291) return; done291 = true; clearTimeout(timer291); if (item) setC(item); setLive(live); setChecked(true); if (error291 && !item) setLoadErr291(true); })
      .catch(() => { if (done291) return; done291 = true; clearTimeout(timer291); setChecked(true); setLoadErr291(true); }); // i291 error resolves to honest retry state, never skeleton
    return () => { done291 = true; clearTimeout(timer291); }; }, [username, attempt291]);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (!c) return; try{const cur=JSON.parse(localStorage.getItem("bhuiyan-recent")||"[]") as string[];localStorage.setItem("bhuiyan-recent",JSON.stringify([username,...cur.filter(x=>x!==username)].slice(0,8)))}catch{} }, [username, c]); // i276 unknown/reserved never pollutes recent
  useEffect(() => { try { setSaved((JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[]).includes(username)); } catch { setSaved(false); } }, [username]); // i276 corrupt saved list never crashes profile
  if (isReservedUsername(username)) return <div className="wrap empty"><div className="big80"><LineIcon name="shield" size={44} /></div><h1>{L276.resH}</h1><p>{L276.resP}</p><Link className="btn btn-purple" href="/creators">{L276.browse}</Link></div>;
  if (!c && !checked) return <div className="wrap" style={{ padding: 60 }} role="status" aria-busy="true" aria-label={L276.loading}><div className="skel" style={{ minHeight: 280 }} aria-hidden="true" /><p style={{ color: "var(--gray)" }}>{L276.loading}…</p></div>; // i276 named loading, never blank shell
  if (!c && loadErr291) return <div className="wrap empty" role="alert"><div className="big80"><LineIcon name="search" size={44} /></div><h1>{L291.errH}</h1><p>{L291.errP}</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><button className="btn btn-purple" onClick={() => { setChecked(false); setAttempt291((a) => a + 1); }}>{L291.retry}</button><Link className="btn btn-ghost" href="/creators">{L276.browse}</Link><Link className="btn btn-ghost" href="/campaigns">{L276.camp}</Link></div></div>;
  if (!c) return <div className="wrap empty"><div className="big80"><LineIcon name="search" size={44} /></div><h1>{L276.nfH}</h1><p>{L276.nfP}</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link className="btn btn-purple" href="/creators">{L276.browse}</Link><Link className="btn btn-ghost" href="/campaigns">{L276.camp}</Link><Link className="btn btn-ghost" href="/help">{L276.help}</Link><Link className="btn btn-ghost" href="/">{L276.home}</Link></div></div>;
  const initials = c.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  function toggleSave() {
    let cur: string[] = []; try { cur = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[]; } catch { cur = []; }
    const next = saved ? cur.filter((x) => x !== username) : [...cur, username];
    localStorage.setItem("bhuiyan-saved", JSON.stringify(next)); setSaved(!saved); toast(saved ? "Removed from saved" : "Saved promoter");
  }
  return (
    <>
      <section className="profile-hero49" style={{ background: `linear-gradient(135deg,hsl(${c.hue},80%,32%),hsl(${(c.hue + 60) % 360},85%,48%))`, color: "#fff", padding: "56px 0 44px" }}>
        <div className="wrap" style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          <div className="avatar" style={{ width: 104, height: 104, fontSize: 38, background: `hsl(${c.hue},70%,26%)` }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 40 }}>{c.name}</h1>
            <p style={{ margin: 0, opacity: .92, lineHeight: 1.6 }}>{c.tagline}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              <span className="badge">{c.category}</span><span className="badge">{c.location}</span>
              {c.platforms.map((p) => <span key={p} className="badge">{p}</span>)}
              {!live ? <span className="badge amber">{L282.sample}</span> : c.verified ? (<span className="badge green">Verified</span>) : <span className="badge amber">Verification pending</span>}{/* i282 sample never wears a verification state */}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
            {live ? <><button className="btn btn-white" onClick={toggleSave} aria-pressed={saved}>{saved ? "Saved" : "Save promoter"}</button>
            <ShareButtons title={`${c.name} — logo promotion promoter`} path={`/${c.username}`} /></>
            : <span style={{ fontSize: 13, opacity: .92 }}>{L282.saveOff}</span>}{/* i282 no save/share for a sample person */}
          </div>
        </div>
      </section>
      <div className="wrap profile-grid">
        <div>
          <div className="tiles">
            {[[c.followers, live ? "Followers" : "Sample followers"], [fmtViews(c.avgViews), live ? "Avg views" : "Sample avg views"], [c.platforms.join(" · "), "Channels"], [c.category, "Category"]].map(([b, s]) => (
              <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
          </div>
          {!live && <p role="note" style={{ color: "var(--gray)", fontSize: 14 }}>{L282.sampleMetrics}</p>}
          <section className="panel" style={{ marginBottom: 22 }}><h3>About</h3>
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live && c.bio ? c.bio + " " : ""}{({ en: `${c.name} creates ${c.category.toLowerCase()} content from ${c.location} for audiences on ${c.platforms.join(", ")}. Logo promotion is placed naturally inside regular videos — never as a forced ad break. On Iftopia campaigns the live post link is submitted as proof and counted views are checked before payout is decided.`, bn: `${c.name} ${c.location} থেকে ${c.platforms.join(", ")}-এর দর্শকের জন্য ${c.category} content তৈরি করেন। Logo promotion নিয়মিত video-র ভেতরে স্বাভাবিকভাবে বসে — জোর করে ad break নয়। Iftopia campaign-এ live post link proof হিসেবে জমা হয় এবং payout-এর আগে counted views যাচাই হয়।`, hi: `${c.name} ${c.location} से ${c.platforms.join(", ")} के दर्शकों के लिए ${c.category} content बनाते हैं। Logo promotion नियमित video के अंदर स्वाभाविक रूप से आता है — ज़बरदस्ती ad break नहीं। Iftopia campaign में live post link proof के रूप में जमा होता है और payout से पहले counted views जाँचे जाते हैं।`, ne: `${c.name} ${c.location} बाट ${c.platforms.join(", ")} का दर्शकका लागि ${c.category} content बनाउँछन्। Logo promotion नियमित video भित्र स्वाभाविक रूपमा आउँछ — जबरजस्ती ad break होइन। Iftopia campaign मा live post link proof का रूपमा बुझाइन्छ र payout अघि counted views जाँचिन्छ।` }[lang] || "")}</p>{/* i317 bio paragraph localised en/bn/hi/ne */}
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live ? "Live promoter profile." : "Demo promoter profile."} <DemoBadge live={live} /></p></section>
          {live && <div style={{marginBottom:22}}><ReportBlock targetType="promoter" targetId={c.username ?? c.id} targetName={c.name}/></div>}{/* i282 a sample cannot be reported or blocked */}
        </div>
        <aside className="panel sticky-card" aria-label="Campaigns">
          <h3 style={{ marginBottom: 6 }}>Promoter on Iftopia</h3>
          <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 0 }}>{({ en: "Rate is in US dollars ($) per million counted views. Campaigns are posted by Iftopia; payout follows proof review.", bn: "Rate US dollar ($)-এ প্রতি million counted views। Campaign Iftopia post করে; proof review-এর পর payout।", hi: "Rate US dollar ($) में प्रति million counted views है। Campaign Iftopia post करता है; proof review के बाद payout।", ne: "Rate US dollar ($) मा प्रति million counted views हो। Campaign Iftopia ले post गर्छ; proof review पछि payout।" }[lang] || "")}</p>
          <div className="rate-box55"><span>Pay</span><b>Per 1M counted views</b><small>Each campaign shows its own rate in US dollars ($).</small></div>
          <Link href={`/campaigns`} className="btn btn-lime" style={{ width: "100%" }}>Browse campaigns</Link>
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center", margin: "10px 0 0" }}>{t("simple49Note")}</p>
          {live ? <Link href={`/${c.username}/media-kit`} className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}>Media kit (printable)</Link>
            : <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center", marginTop: 10 }}>{L282.mediaOff}</p>}
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>Payout methods · bKash · Nagad · Binance</p>
        </aside>
      </div>
    </>
  );
}
