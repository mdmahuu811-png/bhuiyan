"use client";
// i102 bank legacy never blocks save
// i102 non-string stored field never crashes .trim; non-boolean pref never sticks; exact-three stored numbers only
// Iteration 73: Ajgubi profile pattern, promoter-only — header tile,
// section cards (Basic / Cover / Social / Payout / Notifications),
// Total Reach footer. Own name/code; no brand side.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { fetchMyCreator, saveCreatorProfile, requestVerification, usernameTakenByOther98 } from "@/lib/store";
import { PortfolioEditor } from "@/components/showcase";
import { normalisePortfolio } from "@/lib/showcase";
import { LineIcon } from "@/components/line-icon";
import { PortfolioAddModal76 } from "@/components/inner76";
import { useLang } from "@/lib/i18n";
import { PayoutPicker75, PAY75_TINT } from "@/components/pay75";

const blank = {
  name: "", username: "", category: "Comedy & Entertainment", district: "Dhaka", bio: "",
  tagline: "", dob: "", gender: "", ageRange: "", facebook: "", tiktok: "", youtube: "", instagram: "", x: "",
  facebookFollowers: "", tiktokFollowers: "", youtubeFollowers: "", instagramFollowers: "", xFollowers: "",
  payoutMethod: "bKash", payoutNumber: "", bankName: "", bankBranch: "", bankHolder: "",
};
const CATS = ["Comedy & Entertainment", "Beauty & Fashion", "Food & Cooking", "Tech & Gadgets", "Sports & Fitness", "Education", "Village & Lifestyle", "Business & Finance", "Music & Dance"];
const SOCIALS: [string, string, string, string][] = [
  ["facebook", "Facebook", "f", "#1877F2"], ["youtube", "YouTube", "▶", "#DC2626"],
  ["instagram", "Instagram", "◎", "linear-gradient(45deg,#f59e0b,#ec4899,#8b5cf6)"], ["tiktok", "TikTok", "♪", "#111827"],
];

export default function P() {
  const [f, setF] = useState(blank); const [msg, setMsg] = useState(""); const [visible, setVisible] = useState(false); const [dirty, setDirty] = useState(false); const dirty105 = useRef(false); useEffect(() => { dirty105.current = dirty; }, [dirty]);
  const [portfolio, setPortfolio] = useState<ReturnType<typeof normalisePortfolio>>([]);
  const [addWorkOpen, setAddWorkOpen] = useState(false);
  const [verif, setVerif] = useState("Not submitted"); const [live, setLive] = useState(false);
  const [langs, setLangs] = useState<string[]>(["Bangla"]);
  const [cats, setCats] = useState<string[]>([blank.category]);
  const [prefs, setPrefs] = useState({ campaign: true, application: true, payment: true, digest: true });
  const [coverName, setCoverName] = useState(""); const [busy101, setBusy101] = useState(false); // i101 double-submit guard
  const [payNums100, setPayNums100] = useState<Record<string, string>>({}); // i100: number belongs to its method
  const [avatarUrl, setAvatarUrl] = useState(""); const [coverUrl, setCoverUrl] = useState("");
  // Change Photo / cover: read from device, shrink, preview now, save
  // with the profile (data URL — no storage bucket on free plan).
  function pickImage(file: File | undefined, max: number, apply: (url: string) => void) {
    if (!file) return;
    if (!["image/jpeg","image/png","image/gif"].includes(file.type)) { setMsg(t("photoType89")); return; }
    if (file.size > 5 * 1024 * 1024) { setMsg(t("photoSize89")); return; }
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      if (!img.width || !img.height) { URL.revokeObjectURL(url); setMsg(t("photoBad89")); return; } // i103 zero-size image never makes 0px canvas
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      cv.getContext("2d")?.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); apply(cv.toDataURL("image/jpeg", 0.82)); setDirty(true);
    };
    img.onerror = () => { URL.revokeObjectURL(url); setMsg(t("photoBad89")); };
    img.src = url;
  }
  const { user } = useAuth(); const { t } = useLang();
  // Overview checklist deep links: ?focus=basic|bio|social|payout|verify
  useEffect(() => {
    const f83 = new URLSearchParams(window.location.search).get("focus");
    if (!f83) return;
    const target = f83 === "bio" ? document.getElementById("pf-bio")
      : document.getElementById("focus-" + f83) || document.querySelector(".pf73-card");
    const id = setTimeout(() => { target?.scrollIntoView({ behavior: "smooth", block: "start" }); if (f83 === "bio") (target as HTMLElement)?.focus?.(); }, 350);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); }; window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h); }, [dirty]);
  useEffect(() => { try { const s = localStorage.getItem("bhuiyan-profile"); if (s) { const d = JSON.parse(s); const clean102 = Object.fromEntries(Object.entries(d && typeof d === "object" ? d : {}).filter(([k, v]) => k in blank && typeof v === "string")); setF({ ...blank, ...clean102 }); setPortfolio(normalisePortfolio(d.portfolio)); if (Array.isArray(d.langs)) setLangs(d.langs.filter((x: unknown) => typeof x === "string")); if (Array.isArray(d.cats) && d.cats.some((x: unknown) => typeof x === "string")) setCats(d.cats.filter((x: unknown) => typeof x === "string")); if (d.prefs && typeof d.prefs === "object") setPrefs((p) => { const o = { ...p }; for (const k of Object.keys(o) as (keyof typeof o)[]) if (typeof d.prefs[k] === "boolean") o[k] = d.prefs[k]; return o; }); if (d.payoutNumbers100 && typeof d.payoutNumbers100 === 'object') setPayNums100(Object.fromEntries(Object.entries(d.payoutNumbers100).filter(([k, v]) => ["bKash","Nagad","Binance"].includes(k) && typeof v === "string")) as Record<string, string>); const img103 = (v: unknown) => typeof v === "string" && /^(data:image\/|https:\/\/)/.test(v) ? v : ""; // i103 stored javascript:/blob: image never renders
      setAvatarUrl(img103(d.avatarUrl)); setCoverUrl(img103(d.coverUrl)); } } catch {} }, []);
  useEffect(() => {
    if (!user) return;
    let alive106 = true; // i106 stale profile fetch never overwrites newer account
    fetchMyCreator(user.uid).then((d) => {
      if (!alive106 || !d) return; setLive(true); if (dirty105.current) return; // i105 slow fetch never overwrites edits already typed
      const prof = (d.profile as Record<string, string>) || d; const soc = (d.socials as Record<string, string>) || {};
      setF((cur) => ({ ...cur, name: String(prof.name || user.name || ""), username: String(prof.username || ""),
        category: String(prof.category || blank.category), district: String(prof.district || prof.location || "Dhaka"),
        bio: String(prof.bio || ""), tagline: String(prof.tagline || ""), dob: String(prof.dob || ""), gender: String(prof.gender || ""),
        facebook: String(prof.facebook || soc.facebook || ""), tiktok: String(prof.tiktok || soc.tiktok || ""),
        youtube: String(prof.youtube || soc.youtube || ""), instagram: String(prof.instagram || soc.instagram || ""),
        x: String(prof.x || soc.x || ""), payoutMethod: ["bKash","Nagad","Binance"].includes(String(prof.payoutMethod)) ? String(prof.payoutMethod) : "bKash", payoutNumber: /* i105 legacy payout method normalizes to exact-three */ String(prof.payoutNumber || ""),
        bankName: String(prof.bankName || ""), bankBranch: String(prof.bankBranch || ""), bankHolder: String(prof.bankHolder || "") }));
      setPortfolio(normalisePortfolio(d.portfolio));
      if (typeof d.publicVisible === "boolean") setVisible(d.publicVisible);
      const img103b = (v: unknown) => typeof v === "string" && /^(data:image\/|https:\/\/)/.test(v) ? v : ""; if (img103b(d.avatarUrl)) setAvatarUrl(img103b(d.avatarUrl)); if (img103b(d.coverUrl)) setCoverUrl(img103b(d.coverUrl));
      setVerif(d.verified === true ? "Verified" : String(d.verificationStatus || "Not submitted"));
    });
    return () => { alive106 = false; };
  }, [user]);
  const set = (k: string, v: string) => {
    if (k === "payoutMethod") { setPayNums100((m) => ({ ...m, [payMethod]: f.payoutNumber })); setF({ ...f, payoutMethod: v, payoutNumber: payNums100[v] || "" }); return; }
    if (k === "payoutNumber") setPayNums100((m) => ({ ...m, [payMethod]: v }));
    setF({ ...f, [k]: v });
  };
  const payMethod = ["bKash","Nagad","Binance"].includes(f.payoutMethod) ? f.payoutMethod : "bKash";
  // Iteration 98: "1.2M" followers = 1,200,000 (was parsed as 12).
  const parseFollowers98 = (v: string) => { const m = v.trim().replace(/,/g, "").match(/^(\d+(?:\.\d+)?)\s*([KMB])?$/i); // i100: "1.2.3M" no longer parses as 1.2M
    return m ? Math.min(1e12, Math.round(parseFloat(m[1]) * (m[2]?.toUpperCase() === "B" ? 1e9 : m[2]?.toUpperCase() === "M" ? 1e6 : m[2] ? 1e3 : 1))) : 0; }; // i106 huge followers never Infinity
  const reach = [f.facebookFollowers, f.tiktokFollowers, f.youtubeFollowers, f.instagramFollowers]
    .reduce((a, v) => Math.min(1e12, a + parseFollowers98(v)), 0); // i104 reach never overflows display
  const payoutValid98 = ["bKash", "Nagad"].includes(payMethod) ? /^01[3-9]\d{8}$/.test(f.payoutNumber.replace(/[\s-]/g, "")) : /^\S{6,}$/.test(f.payoutNumber.trim()); // i102 Binance id has no spaces // i101 exact-three
  const payoutOk89 = payoutValid98;
  const social104: [string, RegExp][] = [[f.facebook, /^https:\/\/(www\.|m\.)?(facebook\.com|fb\.com)\//i], [f.tiktok, /^https:\/\/(www\.)?tiktok\.com\//i], [f.youtube, /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i], [f.instagram, /^https:\/\/(www\.)?instagram\.com\//i]];
  const socialValid98 = social104.some(([v, re]) => re.test(v.trim())); // i104 wrong-platform link never passes checklist
  // One completeness definition (6 checks) — same fields Overview reads.
  const checks: [string, boolean][] = [
    [t("chkName89"), !!(f.name.trim() && /^[a-z0-9_]{3,30}$/.test(f.username.trim().toLowerCase()))],
    [t("chkCat73"), !!(f.category && f.district.trim())], [t("chkBio73"), f.bio.trim().length >= 40],
    [t("chkPortfolio73"), portfolio.length > 0],
    [t("chkPlatform73"), socialValid98],
    [t("chkPayout73"), payoutOk89],
  ];
  const RESERVED96 = ["admin","bhuiyan","settings","profile","dashboard","login","signup","campaigns","earnings","orders","applications","iftopia","support","help","api","rahimuddin","fatemaakter","tanvirhasan","sharminsultana","arifulislam","nusratjahan","kamalhossain","priyadas","mehedirabbi"];
  const uname96 = f.username.trim().toLowerCase();
  const userState96 = !uname96 ? "empty" : !/^[a-z0-9_]{3,30}$/.test(uname96) ? "bad" : RESERVED96.includes(uname96) ? "taken" : "ok";
  const [userCheck98, setUserCheck98] = useState<"idle" | "checking" | "free" | "taken" | "unknown">("idle");
  useEffect(() => {
    if (userState96 !== "ok") { setUserCheck98("idle"); return; }
    if (!user) { setUserCheck98("unknown"); return; }
    setUserCheck98("checking");
    let alive99 = true; const id = setTimeout(() => { usernameTakenByOther98(uname96, user.uid)
      .then((taken) => { if (alive99) setUserCheck98(taken === null ? "unknown" : taken ? "taken" : "free"); }); }, 400); // i99 race guard
    return () => { alive99 = false; clearTimeout(id); };
  }, [uname96, userState96, user]);
  const pct = Math.round(checks.filter(([, ok]) => ok).length / checks.length * 100);
  useEffect(()=>{try{localStorage.setItem("bhuiyan-profile-pct",String(pct));window.dispatchEvent(new Event("bhuiyan:profile-pct"));}catch{}},[pct]); // i141 unify sidebar %
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (busy101) return; setBusy101(true); try { await saveInner101(); } finally { setBusy101(false); } }
  async function saveInner101() {
    if (userCheck98 === "checking") { setMsg(t("checking98")); return; } // i100: never save mid-check
    if (userState96 === "bad" || userState96 === "taken" || userCheck98 === "taken") { setMsg(t(userState96 === "bad" ? "usernameBad90" : "usernameTaken90")); document.getElementById("pf-username")?.focus(); return; }
    const badSocial98 = [f.facebook, f.tiktok, f.youtube, f.instagram].some((v) => v.trim() && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(v.trim()));
    if (badSocial98) { setMsg(t("socialBad98")); document.getElementById("focus-social")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (f.payoutNumber.trim() && !payoutValid98) { setMsg(t("payoutBad90")); document.getElementById("focus-payout")?.scrollIntoView({ behavior: "smooth" }); return; }
    const data = { ...f, payoutNumbers100: { ...payNums100, [payMethod]: f.payoutNumber }, category: cats[0] || f.category, portfolio, langs, cats, prefs, avatarUrl, coverUrl };
    try { localStorage.setItem("bhuiyan-profile", JSON.stringify(data)); }
    catch { setMsg(t("saveFail98")); if (!user) return; }
    if (!user) { setDirty(false); setMsg(t("savedDevice73")); return; }
    try { await saveCreatorProfile(user.uid, data, verif === "Verified" && visible, pct); setLive(true); setDirty(false); setMsg(t("savedAccount73")); } // i99 dirty clears only after real save
    catch { setMsg(t("savedDevice73")); }
  }
  async function verify() { if (busy101) return; setBusy101(true); try { await verifyInner101(); } finally { setBusy101(false); } }
  async function verifyInner101() {
    if (pct < 100) { setMsg(t("verifyGate89").replace("{pct}", String(pct))); document.getElementById("focus-verify")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (!user) { setMsg(t("loginFirst73")); return; }
    try { await requestVerification(user.uid); setVerif("pending"); setMsg(t("verifySent73")); }
    catch { setMsg(t("verifyFail98")); } // i98: failure never shown as sent
  }
  const field = (k: string, label: string, opts: { ph?: string; icon?: string; req?: boolean; type?: string; helper?: string } = {}) => (
    <div className="pf73-field">
      <label className="pf73-lbl" htmlFor={"pf-" + k}>{label}{opts.req && <span className="pf73-req"> *</span>}</label>
      <span className="pf73-inwrap">{opts.icon && <LineIcon name={opts.icon} size={18} />}
        <input id={"pf-" + k} className="pf73-input" type={opts.type || "text"} value={(f as any)[k]} placeholder={opts.ph || ""}
          onChange={(e) => set(k, e.target.value)} /></span>
      {opts.helper && <small className="pf73-help">{opts.helper}</small>}
    </div>
  );
  const section = (icon: string, title: string, sub: string, body: React.ReactNode, id?: string) => (
    <section className="pf73-card" id={id}>
      <div className="pf73-sechead"><span className="pf73-secico"><LineIcon name={icon} size={20} /></span>
        <span><h2>{title}</h2><p>{sub}</p></span></div>
      {body}
    </section>
  );
  // Iteration 97: duplicate notification switches removed — Settings is the one source.
  return (
    <DashShell title="">
      <form onSubmit={save} className="pf73 pf89" onChange={() => setDirty(true)}>
        <div className="pf73-head">
          <span className="pf73-headtile"><LineIcon name="sparkles" size={32} /></span>
          <span className="pf73-headtxt"><h2>{t("promoterProfile73")}</h2><p>{t("promoterProfileSub73")}</p>
            <span className="pf73-badges">
              <span className={`badge ${verif === "Verified" ? "green" : "amber"}`}>{verif === "Verified" ? t("verified73") : t("notVerified73")}</span>
              <span className={`badge ${verif === "Verified" && visible ? "green" : "gray"}`}>{verif === "Verified" && visible ? t("public73") : t("hidden73")}</span>
              <span className="badge gray">{pct}% {t("complete73")}</span>
            </span></span>
          <Link className="btn btn-ghost pf73-preview" href={userState96 === "ok" ? "/" + uname96 : "#pf-username"} title={verif === "Verified" && visible ? undefined : t("previewHint99")}>
            <LineIcon name="eye" size={18} />{t("previewProfile73")}</Link>
        </div>
        <div className="progress pf73-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("complete73")}><i style={{ width: pct + "%" }} /></div>
        <div className="pf127-stats" style={{ display: "flex", flexDirection: "row", gap: 8, width: "100%", boxSizing: "border-box" }} aria-label={t("promoterProfile73")}>
          <span><b>{Math.min(100,Math.max(0,Number.isFinite(pct)?pct:0))}%</b><small>{t("complete73")}</small></span>
          <span><b>{reach.toLocaleString("en-US")}</b><small>{t("totalReach73")}</small></span>
          <span><b>{portfolio.length}/3</b><small>{t("portfolio77")}</small></span>
        </div>
        {/* i121 audit: checklist pill row absent; checklist stays in Verification card */}
        {/* i135 LinkedIn cover/avatar + Fiverr proof + Upwork success + Instagram stats, Ajgubi 1120 box */}
        <section className="pf135-card" aria-label={t("extra135")}>
          <div className="pf135-cover" style={coverUrl?{backgroundImage:`url(${coverUrl})`}:undefined} />
          <div className="pf135-head">
            <span className="pf135-avatar">{avatarUrl?<img src={avatarUrl} alt="" />:((f.name||user?.name||"P").trim().charAt(0)||"P").toUpperCase()}</span>
            <span className="pf135-id"><b>{f.name||user?.name||t("yourName73")} {verif==="Verified"&&<i className="pf135-verified">✓</i>}</b>
            <small>{t("promoter73")} · Facebook · TikTok · YouTube{uname96?` · @${uname96}`:""} · {f.district}</small></span>
            <Link className="btn btn-ghost pf135-preview" href={userState96==="ok"?"/"+uname96:"#pf-username"}>{t("previewProfile73")}</Link>
          </div>
          <div className="pf135-stats">
            <span><b>{reach.toLocaleString("en-US")}</b><small>{t("totalReach73")}</small></span>
            <span><b>{portfolio.length}/3</b><small>{t("portfolio77")}</small></span>
            <span><b>{pct}%</b><small>{t("complete73")}</small></span>
            <span><b>{verif==="Verified"?"✓":"—"}</b><small>{t("verification73")}</small></span>
          </div>
          <div className="deep140-profile"><span>★ Rating · trust</span><span>{cats.join(" · ")||f.category}</span><span>{langs.join(" · ")||"English · Bangla · Hindi · Nepali"}</span><span>{pct}% complete</span></div>
          <div className="pf135-checks">{checks.map(([label,ok],i)=><button type="button" key={label} className={ok?"ok135":""} onClick={()=>document.getElementById(["pf-name","pf-category","pf-bio","portfolio","focus-social","focus-payout"][i])?.scrollIntoView({behavior:"smooth"})}>{ok?"✓":"○"} {label}</button>)}</div>
          <div className="pf135-platforms">
            <button type="button" onClick={()=>document.getElementById("focus-social")?.scrollIntoView({behavior:"smooth"})}><b>Facebook</b><small>{f.facebookFollowers||"—"}</small></button>
            <button type="button" onClick={()=>document.getElementById("focus-social")?.scrollIntoView({behavior:"smooth"})}><b>TikTok</b><small>{f.tiktokFollowers||"—"}</small></button>
            <button type="button" onClick={()=>document.getElementById("focus-social")?.scrollIntoView({behavior:"smooth"})}><b>YouTube</b><small>{f.youtubeFollowers||"—"}</small></button>
          </div>
        </section>
        {msg && <div className="ok" role="status">{msg}</div>}

        {section("user", t("basicInfo73"), t("basicSub75"), <>
          <div className="pf73-avatarblock">
            <span className="pf73-avatar">{avatarUrl
              ? <img src={avatarUrl} alt={f.name || user?.name || "Profile photo"} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
              : ((f.name || user?.name || "").trim().charAt(0) || "P").toUpperCase()}{/* i118 blank-name avatar never empty */}</span>
            <b>{f.name || user?.name || t("yourName73")}</b><small>{t("promoter73")}</small>
            <label className="btn btn-ghost pf73-changephoto"><LineIcon name="camera" size={17} />{t("changePhoto73")}
              <input type="file" accept="image/jpeg,image/png,image/gif" hidden aria-label={t("changePhoto73")} onChange={(e) => pickImage(e.target.files?.[0], 256, setAvatarUrl)} /></label>
            <small className="pf73-help">JPG, PNG or GIF. Max 5MB</small>
            {avatarUrl && <button type="button" className="btn btn-ghost pf98-remove" onClick={() => { setAvatarUrl(""); setDirty(true); }}>{t("remove98")}</button>}
          </div>
          <div className="pf73-grid" style={{ marginBottom: 24 }}>
            {field("name", t("displayName73"), { ph: t("yourName73") })}
            <span className="pf96-uname">{field("username", t("username73"), { ph: "your_name", helper: t("usernameHelp89") })}
              {uname96 && <small className={userState96 === "ok" && userCheck98 !== "taken" ? "st90-ok" : "st90-err"} role="status">{
                userState96 !== "ok" ? t(userState96 === "taken" ? "usernameTaken90" : "usernameBad90")
                : userCheck98 === "checking" ? t("checking98") : userCheck98 === "taken" ? t("usernameTaken90")
                : userCheck98 === "unknown" ? t("userUnknown98") : t("usernameFree90")}</small>}</span>
            {field("district", t("location73"), { ph: "Dhaka" })}
          </div>
          <div className="pf73-field" style={{ marginBottom: 24 }}>
            <label className="pf73-lbl" htmlFor="pf-bio">{t("bio73")}</label>
            <textarea id="pf-bio" className="pf73-input pf73-area" rows={4} maxLength={500} value={f.bio}
              placeholder={t("bioPh75")} onChange={(e) => set("bio", e.target.value)} /><small className="pf73-help">{f.bio.length}/500</small>
          </div>
          <div className="pf75-grid3">
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="pf-category">{t("contentCat75")}</label>
              <span className="pf73-inwrap"><select id="pf-category" className="pf73-input" value={f.category}
                onChange={(e) => { set("category", e.target.value); setCats([e.target.value]); }}>
                <option value="">{t("selectCat75")}</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
                <LineIcon name="chevron" size={16} /></span>
            </div>
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="pf-age">{t("ageRange75")}</label>
              <span className="pf73-inwrap"><select id="pf-age" className="pf73-input" value={f.ageRange} onChange={(e) => set("ageRange", e.target.value)}>
                <option value="">—</option><option>18–24</option><option>25–34</option><option>35–44</option><option>45+</option></select>
                <LineIcon name="chevron" size={16} /></span>
              <small className="pf73-help">{t("ageHelp89")}</small>
            </div>
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="pf-gender">{t("gender73")}</label>
              <span className="pf73-inwrap"><select id="pf-gender" className="pf73-input" value={f.gender} onChange={(e) => set("gender", e.target.value)}>
                <option value="">—</option><option>{t("male73")}</option><option>{t("female73")}</option><option>{t("other73")}</option></select>
                <LineIcon name="chevron" size={16} /></span>
            </div>
          </div>
          <div className="pf73-field" style={{ marginTop: 24 }}>
            <span className="pf73-lbl">{t("cover73")}</span>
            <label className="pf73-dropzone">
              <span className="pf73-dropico"><LineIcon name="image" size={26} /></span>
              {coverUrl
                ? <img src={coverUrl} alt="Cover" style={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 12 }} />
                : <><b>{t("coverUpload73")}</b><small>{t("coverGuide73")}</small></>}
              <input type="file" accept="image/jpeg,image/png,image/gif" hidden aria-label={t("cover73")} onChange={(e) => { setCoverName(e.target.files?.[0]?.name || ""); pickImage(e.target.files?.[0], 1200, setCoverUrl); }} />
            </label>
            {coverName && <small className="pf73-help">{coverName}</small>}
            {coverUrl && <button type="button" className="btn btn-ghost pf98-remove" onClick={() => { setCoverUrl(""); setCoverName(""); setDirty(true); }}>{t("remove98")}</button>}
          </div>
        </>)}

        <div id="focus-social">{section("users", t("social73"), t("socialSub73"),
          <div className="pf73-socials pf117-socials pf118-socials">{SOCIALS.map(([k, label, glyph, bg]) => (
            <div className="pf73-social" key={k}>
              <span className="pf73-brandtile" style={{ background: bg }} aria-hidden>{glyph}</span>
              <span className="pf73-socialname"><b>{label}</b><small>{t("socialHint73")}</small></span>
              <span className="pf73-socialfields">
                <input className="pf73-input pf137-plat" style={{width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box"}} aria-label={label + " URL"} placeholder={t("profileUrl73")}
                  value={(f as any)[k]} onChange={(e) => set(k, e.target.value)} />
                <input className="pf73-input pf137-plat" style={{width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box"}} aria-label={label + " followers"} placeholder={t("followers73")} inputMode="text"
                  value={(f as any)[k + "Followers"]} onChange={(e) => set(k + "Followers", e.target.value)} />{(f as any)[k + "Followers"] && !parseFollowers98((f as any)[k + "Followers"]) && <small className="st90-err" role="alert">{t("followersBad101")}</small>}
              </span>
            </div>))}</div>)}

        </div>
        <div id="focus-payout">{section("wallet", t("myWallet131"), t("walletSub131"), <p className="pf73-help" style={{margin:0}}>{t("walletNote131")} <Link href="/dashboard/wallet">{t("myWallet131")} →</Link></p>)}

        </div>
        {section("bell", t("emailNotif73"), t("emailNotifSub73"), <p className="pf73-help" style={{margin:0}}>{t("notifNote89")} <Link href="/dashboard/settings">{t("openSettings89")} →</Link></p>)}

        <div id="portfolio">
        {section("clapper", t("portfolio77"), t("portfolioSub73"), <>
          <div className="planbar74"><LineIcon name="sparkles" size={17} />{t("planBar74")} · {portfolio.length}/3</div>
          <div className="notice74"><LineIcon name="help" size={18} />{t("portfolioNotice74")}</div>
          <p style={{ margin: "0 0 14px" }}>
            <button type="button" className="btn btn-purple btn74" onClick={() => setAddWorkOpen(true)}>
              <LineIcon name="upload" size={17} />{t("addWork76")}</button></p>
          {portfolio.length === 0
            ? <div className="pf73-empty"><LineIcon name="folder" size={56} /><b>{t("noPortfolio73")}</b><p>{t("noPortfolioSub73")}</p></div>
            : <PortfolioEditor items={portfolio} onChange={(items) => { setPortfolio(items); setDirty(true); }} />}
          <PortfolioAddModal76 open={addWorkOpen} onClose={() => setAddWorkOpen(false)}
            onAdd={(item) => { setPortfolio((prev) => [...prev, item].slice(0, 3)); setDirty(true); }} />
        </>)}
        </div>

        <section className="pf73-card" id="focus-verify">
          <div className="pf73-sechead"><span className="pf73-secico"><LineIcon name="shield" size={20} /></span>
            <span><h2>{t("verification73")}</h2><p>{t("verificationSub73")}</p></span></div>
          <div className="pf73-checks">{checks.map(([label, ok]) => (
            <div className="pf73-checkrow" key={label}>
              <span className={ok ? "pf73-checkok" : "pf73-checktodo"}><LineIcon name={ok ? "check" : "clock"} size={17} /></span>
              <span>{label}</span><span className={`badge pf97-check ${ok ? "green" : "gray"}`}>{ok ? t("done73") : t("todo73")}</span>
            </div>))}</div>
          <label className="pf73-visible">
            <input type="checkbox" checked={verif === "Verified" && visible} disabled={verif !== "Verified"}
              onChange={(e) => { setVisible(e.target.checked); setDirty(true); }} /> {t("showPublic73")}
            {verif !== "Verified" && <small className="pf73-help">{t("publicLock89")}</small>}</label>
          <button type="button" className="btn btn-ghost pf73-verifybtn" onClick={verify} disabled={busy101 || pct < 100 || verif === "pending" || verif === "Verified"}
            title={pct < 100 ? t("verifyGate89").replace("{pct}", String(pct)) : undefined}>
            <LineIcon name="shield" size={17} />{t("submitVerification")}</button>
        </section>

        <section className="pf73-reach pf118-savebar">
          <span className="pf73-reachico"><LineIcon name="check" size={22} /></span>
          <span className="pf73-reachtxt"><small>{t("totalReach73")}</small>
            <b>{reach.toLocaleString("en-US")}</b><small>{t("totalReachSub73")}</small></span>
          {dirty && <span className="badge amber" role="status">{t("unsaved89")}</span>}<button className="btn btn-purple pf73-save" disabled={busy101}><LineIcon name="save" size={18} />{t("saveProfile")}</button>
        </section>
        <p className="pf73-note">{live ? t("liveNote73") : t("deviceNote73")}</p>
      </form>
    </DashShell>
  );
}
