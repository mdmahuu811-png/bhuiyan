"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { use, useEffect, useState } from "react";
import { creators, type Creator } from "@/lib/data";
import { fetchCreator } from "@/lib/store";
import { DemoBadge, ShareButtons } from "@/components/widgets";
import { TrustPanel } from "@/components/money";
import { ReportBlock } from "@/components/proof";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth"; // overnight-local saved promoter uid scope
import { isReservedUsername } from "@/lib/ops18";
import { fmtViews } from "@/lib/data";

export default function CreatorProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params); const { t, lang } = useLang(); const { user: savedUser402 } = useAuth(); const savedKey402 = savedUser402 ? `bhuiyan-saved:${savedUser402.uid}` : "bhuiyan-saved"; // overnight-local saved promoter hearts uid-scoped
  const L276 = { en: { loading: "Loading promoter profile", resH: "Reserved name", resP: "This name belongs to the platform (admin/support/system routes) and is never a promoter profile.", nfH: "Promoter not found", nfP: "This profile may have moved.", browse: "Browse promoter profiles", camp: "Campaigns", help: "Help Centre", home: "Home" },
    bn: { loading: "promoter প্রোফাইল লোড হচ্ছে", resH: "সংরক্ষিত নাম", resP: "এই নাম platform-এর (admin/support/system route), কখনো promoter প্রোফাইল নয়।", nfH: "Promoter পাওয়া যায়নি", nfP: "এই প্রোফাইল সরে যেতে পারে।", browse: "promoter প্রোফাইল দেখুন", camp: "Campaign", help: "সহায়তা কেন্দ্র", home: "হোম" },
    hi: { loading: "promoter प्रोफ़ाइल लोड हो रही है", resH: "आरक्षित नाम", resP: "यह नाम platform का है (admin/support/system route), कभी promoter प्रोफ़ाइल नहीं।", nfH: "Promoter नहीं मिला", nfP: "यह प्रोफ़ाइल हट सकती है।", browse: "promoter प्रोफ़ाइल देखें", camp: "Campaign", help: "सहायता केंद्र", home: "होम" },
    ne: { loading: "promoter प्रोफाइल लोड हुँदैछ", resH: "आरक्षित नाम", resP: "यो नाम platform को हो (admin/support/system route), कहिल्यै promoter प्रोफाइल होइन।", nfH: "Promoter भेटिएन", nfP: "यो प्रोफाइल सरेको हुन सक्छ।", browse: "promoter प्रोफाइल हेर्नुहोस्", camp: "Campaign", help: "सहायता केन्द्र", home: "होम" } }[lang] || { loading: "Loading promoter profile", resH: "Reserved name", resP: "This name belongs to the platform (admin/support/system routes) and is never a promoter profile.", nfH: "Promoter not found", nfP: "This profile may have moved.", browse: "Browse promoter profiles", camp: "Campaigns", help: "Help Centre", home: "Home" };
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
  const [saved, setSaved] = useState(false); const [saveNote398, setSaveNote398] = useState("");
  useEffect(() => { if (!c) return; try{const cur=JSON.parse(localStorage.getItem("bhuiyan-recent")||"[]") as string[];localStorage.setItem("bhuiyan-recent",JSON.stringify([username,...cur.filter(x=>x!==username)].slice(0,8)))}catch{} }, [username, c]); // i276 unknown/reserved never pollutes recent
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(savedKey402) || "[]"); setSaved(Array.isArray(v) && v.includes(username)); } catch { setSaved(false); } }, [username, savedKey402]); // i276 corrupt saved list never crashes profile; overnight-local re-read on account switch
  if (isReservedUsername(username)) return <div className="wrap empty"><div className="big80"><LineIcon name="shield" size={44} /></div><h1>{L276.resH}</h1><p>{L276.resP}</p><Link className="btn btn-purple" href="/creators">{L276.browse}</Link></div>;
  if (!c && !checked) return <div className="wrap" style={{ padding: 60 }} role="status" aria-busy="true" aria-label={L276.loading}><div className="skel" style={{ minHeight: 280 }} aria-hidden="true" /><p style={{ color: "var(--gray)" }}>{L276.loading}…</p></div>; // i276 named loading, never blank shell
  if (!c && loadErr291) return <div className="wrap empty" role="alert"><div className="big80"><LineIcon name="search" size={44} /></div><h1>{L291.errH}</h1><p>{L291.errP}</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><button className="btn btn-purple" onClick={() => { setChecked(false); setAttempt291((a) => a + 1); }}>{L291.retry}</button><Link className="btn btn-ghost" href="/creators">{L276.browse}</Link><Link className="btn btn-ghost" href="/campaigns">{L276.camp}</Link></div></div>;
  if (!c) return <div className="wrap empty"><div className="big80"><LineIcon name="search" size={44} /></div><h1>{L276.nfH}</h1><p>{L276.nfP}</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link className="btn btn-purple" href="/creators">{L276.browse}</Link><Link className="btn btn-ghost" href="/campaigns">{L276.camp}</Link><Link className="btn btn-ghost" href="/help">{L276.help}</Link><Link className="btn btn-ghost" href="/">{L276.home}</Link></div></div>;
  const initials = c.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  function toggleSave() {
    let cur: string[] = []; try { const v = JSON.parse(localStorage.getItem(savedKey402) || "[]"); if (Array.isArray(v)) cur = v.filter((x) => typeof x === "string"); } catch { cur = []; } // i399 corrupt saved never crashes
    const wasSaved402 = cur.includes(username); const next = wasSaved402 ? cur.filter((x) => x !== username) : [...new Set([...cur, username])]; // overnight-local stored truth, not stale state
    try { localStorage.setItem(savedKey402, JSON.stringify(next)); setSaved(!wasSaved402); setSaveNote398(wasSaved402 ? "Removed from saved" : "Saved promoter"); } catch { setSaveNote398("Could not save on this device — storage is unavailable."); } // i398 storage throw was uncaught + toast silent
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
              {c.verified ? (<span className="badge green">Verified</span>) : <span className="badge amber">Verification pending</span>}{/* i282 sample never wears a verification state */}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
            {<><button className="btn btn-white" onClick={toggleSave} aria-pressed={saved}>{saved ? "Saved" : "Save promoter"}</button>
            <ShareButtons title={`${c.name} — logo promotion promoter`} path={`/${c.username}`} />{saveNote398 && <span role="status" style={{fontSize:13,fontWeight:700}}>{saveNote398}</span>}</>}
          </div>
        </div>
      </section>
      <div className="wrap profile-grid">
        <div>
          <div className="tiles">
            {[[c.followers, "Followers"], [fmtViews(c.avgViews), "Avg views"], [c.platforms.join(" · "), "Channels"], [c.category, "Category"]].map(([b, s]) => (
              <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
          </div>
          <section className="panel" style={{ marginBottom: 22 }}><h3>About</h3>
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live && c.bio ? c.bio + " " : ""}{({ en: `${c.name} creates ${c.category.toLowerCase()} content from ${c.location} for audiences on ${c.platforms.join(", ")}. Logo promotion is placed naturally inside regular videos — never as a forced ad break. On Iftopia campaigns the live post link is submitted as proof and counted views are checked before payout is decided.`, bn: `${c.name} ${c.location} থেকে ${c.platforms.join(", ")}-এর দর্শকের জন্য ${c.category} content তৈরি করেন। Logo promotion নিয়মিত video-র ভেতরে স্বাভাবিকভাবে বসে — জোর করে ad break নয়। Iftopia campaign-এ live post link proof হিসেবে জমা হয় এবং payout-এর আগে counted views যাচাই হয়।`, hi: `${c.name} ${c.location} से ${c.platforms.join(", ")} के दर्शकों के लिए ${c.category} content बनाते हैं। Logo promotion नियमित video के अंदर स्वाभाविक रूप से आता है — ज़बरदस्ती ad break नहीं। Iftopia campaign में live post link proof के रूप में जमा होता है और payout से पहले counted views जाँचे जाते हैं।`, ne: `${c.name} ${c.location} बाट ${c.platforms.join(", ")} का दर्शकका लागि ${c.category} content बनाउँछन्। Logo promotion नियमित video भित्र स्वाभाविक रूपमा आउँछ — जबरजस्ती ad break होइन। Iftopia campaign मा live post link proof का रूपमा बुझाइन्छ र payout अघि counted views जाँचिन्छ।` }[lang] || "")}</p>{/* i317 bio paragraph localised en/bn/hi/ne */}
          </section>{live && <div style={{marginBottom:22}}><ReportBlock targetType="promoter" targetId={c.username ?? c.id} targetName={c.name}/></div>}{/* i282 a sample cannot be reported or blocked */}
        </div>
        <aside className="panel sticky-card" aria-label="Campaigns">
          <h3 style={{ marginBottom: 6 }}>Promoter on Iftopia</h3>
          <Link href={`/campaigns`} className="btn btn-lime" style={{ width: "100%" }}>Browse campaigns</Link>
          {<Link href={`/${c.username}/media-kit`} className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}>Media kit (printable)</Link>}</aside>
      </div>
    </>
  );
}

