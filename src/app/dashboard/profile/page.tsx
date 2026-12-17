"use client";
// Iteration 150 Round-2 adversarial profile: uid-scoped local profile,
// no-wipe save, loading guard, next-step strip, stricter link validation
// (blur/save), followers 10K/1.5M, square white-bg photo, real
// verification states + request. i149 kept: pf149-chip primary149
// linkState149 bioGuard149 followers149 pf149-savebar pf148-head.
// only shown fields can block save. Owner-removed stays removed.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DashShell, initials156 } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { fetchMyCreator150, saveCreatorProfile, requestVerification, syncPayoutWallet177 } from "@/lib/store";
import { profileKey150, pctKey150, loadWallet150, persistWallet150, ready150, normDigits150, parseFollowers150 } from "@/lib/wallet150";
import { PAY75 } from "@/components/pay75";
import { LineIcon } from "@/components/line-icon";
import { useLang } from "@/lib/i18n";

const CATS = ["Comedy & Entertainment", "Beauty & Fashion", "Food & Cooking", "Tech & Gadgets", "Sports & Fitness", "Education", "Village & Lifestyle", "Business & Finance", "Music & Dance"];
const LANGCHIPS: [string, string][] = [["en", "English"], ["bn", "বাংলা"], ["hi", "हिन्दी"], ["ne", "नेपाली"]]; // locked order, native script
// i158 real original brand logos (public/logos/*.svg), no glyph tiles.
const SOCIALS: [string, string, string, string][] = [
  ["facebook", "Facebook", "/logos/facebook.svg", "#1877F2"], ["tiktok", "TikTok", "/logos/tiktok.svg", "#111827"], ["youtube", "YouTube", "/logos/youtube.svg", "#FF0000"],
];
type Chan = { url: string; followers: string; followersUpdatedAt?: string };
type Form149 = { name: string; bio: string; cats: string[]; langs: string[]; primary: string; avatarUrl: string;
  channels: Record<string, Chan> };
const blank149 = (): Form149 => ({ name: "", bio: "", cats: [], langs: [], primary: "", avatarUrl: "",
  channels: { facebook: { url: "", followers: "" }, tiktok: { url: "", followers: "" }, youtube: { url: "", followers: "" } } });

function normLink149(raw: string): string {
  let s = (raw || "").trim().replace(/\s/g, "");
  if (!s) return "";
  if (/^http:\/\//i.test(s)) s = "https://" + s.slice(7);
  else if (!/^https:\/\//i.test(s)) s = "https://" + s.replace(/^\/+/, "");
  try {
    const u = new URL(s); u.hostname = u.hostname.toLowerCase();
    ["utm_source", "utm_medium", "utm_campaign", "fbclid", "si", "feature"].forEach((k) => u.searchParams.delete(k));
    return u.toString().replace(/\/$/, "");
  } catch { return s; }
}
function linkState149(platform: string, raw: string): "empty" | "ok" | "wrong" | "post" | "bad" {
  const s = normLink149(raw); if (!s) return "empty";
  let u: URL; try { u = new URL(s); } catch { return "bad"; }
  const host = u.hostname.replace(/^(www\.|m\.|web\.)/, "");
  const owner = host === "facebook.com" || host === "fb.com" ? "facebook"
    : host === "tiktok.com" || host === "vm.tiktok.com" || host === "vt.tiktok.com" ? "tiktok"
    : host === "youtube.com" || host === "youtu.be" ? "youtube" : "";
  if (!owner) return "bad";
  if (owner !== platform) return "wrong";
  let path = u.pathname; try { path = decodeURIComponent(u.pathname); } catch { /* i232 malformed % never crashes */ }
  if (platform === "facebook") {
    if (/^\/(watch|reels|reel|share|stories|story|login|help|groups|events|marketplace|gaming|photo|videos|video)(\/|$)/.test(path)) return "post";
    if (path === "/profile.php") return u.searchParams.get("id") ? "ok" : "bad";
    return path.length > 1 ? "ok" : "bad";
  }
  if (platform === "tiktok") {
    if (host === "vm.tiktok.com" || host === "vt.tiktok.com") return "post"; // short post links
    if (/^\/@[^/]+\/video\//.test(path) || /^\/t\//.test(path)) return "post";
    return /^\/@[^/]+$/.test(path.replace(/\/$/, "")) ? "ok" : "post";
  }
  if (host === "youtu.be" || /^\/(watch|shorts|live)(\/|$)/.test(path)) return "post";
  return /^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)/.test(path) ? "ok" : "bad";
}
function handle150(platform: string, raw: string): string {
  try {
    const u = new URL(normLink149(raw));
    let seg: string[]; try { seg = decodeURIComponent(u.pathname).split("/").filter(Boolean); } catch { seg = u.pathname.split("/").filter(Boolean); } // i232
    if (platform === "facebook" && u.pathname === "/profile.php") return "id " + (u.searchParams.get("id") || "");
    if (!seg.length) return "";
    return seg[0].startsWith("@") ? seg[0] : "@" + seg[seg[0] === "channel" || seg[0] === "c" || seg[0] === "user" ? 1 : 0];
  } catch { return ""; }
}
const fmtFol160=(v:string)=>{const n=parseFollowers150(v);if(n==null||Number.isNaN(n))return "";return n>=1e6?(n/1e6).toFixed(n%1e6?1:0)+"M":n>=1e3?(n/1e3).toFixed(n%1e3?1:0)+"K":String(n);};
const bioGuard149 = (bio: string) => {
  let s = normDigits150(bio).replace(/[\u200b-\u200d\ufeff]/g, "");
  const digitsOnly = s.replace(/[^\d+]/g, "");
  const squashed = s.toLowerCase().replace(/[^a-z]/g, ""); // b k a s h / b.k.a.s.h evasions
  return /[\w.+-]+@[\w-]+\.[\w.]+/.test(s)
    || /(?:\+?880|0)1[3-9][\s.\-]?\d{4}[\s.\-]?\d{4}/.test(s)
    || /(?:\+?880|0)1[3-9]\d{8}/.test(digitsOnly)
    || /https?:\/\/|www\.|\b\w+\s*(?:\.|dot)\s*(com|net|org|io|me|link)\b/i.test(s)
    || /(bkash|nagad|binance|whatsapp|telegram|imo)/.test(squashed) && /\d|@/.test(s);
};
const nameGuard150 = (name: string) => bioGuard149(name) || /\d{5,}/.test(normDigits150(name));

export default function P() {
  const { user, loading } = useAuth(); const { t, lang } = useLang(); // i152
  const L315 = { en: { suspended: "⛔ Your account is suspended. Your profile is hidden and you cannot apply to new campaigns. Contact support if you think this is a mistake.", unameTaken: "Your username is already registered to another account, so the profile could not be saved. Please contact support." },
    bn: { suspended: "⛔ আপনার account suspended। Profile hidden আছে এবং নতুন campaign-এ apply করতে পারবেন না। ভুল মনে হলে support-এ যোগাযোগ করুন।", unameTaken: "আপনার username অন্য account-এ registered, তাই profile save হয়নি। Support-এ যোগাযোগ করুন।" },
    hi: { suspended: "⛔ आपका account suspended है। Profile hidden है और नए campaign में apply नहीं कर सकते। ग़लती लगे तो support से संपर्क करें।", unameTaken: "आपका username दूसरे account पर registered है, इसलिए profile save नहीं हुआ। Support से संपर्क करें।" },
    ne: { suspended: "⛔ तपाईंको account suspended छ। Profile hidden छ र नयाँ campaign मा apply गर्न सक्नुहुन्न। गल्ती लागे support मा सम्पर्क गर्नुहोस्।", unameTaken: "तपाईंको username अर्को account मा registered छ, त्यसैले profile save भएन। Support मा सम्पर्क गर्नुहोस्।" } }[lang]; // i315
  const uid = user?.uid || null;
  const [f, setF] = useState<Form149>(blank149);
  const [snap, setSnap] = useState<string>(JSON.stringify(blank149()));
  const [verif, setVerif] = useState("Not submitted"); const [visible, setVisible] = useState<boolean | null>(null);
  const [suspended315, setSuspended315] = useState(false); // i315 users.suspended banner
  const [loaded150, setLoaded150] = useState(false); const [loadFail150, setLoadFail150] = useState(false);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [savedAt, setSavedAt] = useState(""); const [chipHint, setChipHint] = useState<{ g: string; m: string }>({ g: "", m: "" });
  const [touched150, setTouched150] = useState<Record<string, boolean>>({});
  const [imgErr150, setImgErr150] = useState(false);
  const [verifBusy150, setVerifBusy150] = useState(false); const [copied159, setCopied159] = useState(false);
  const [walletReady150, setWalletReady150] = useState<boolean | null>(null);
  const [everSaved151, setEverSaved151] = useState(false);
  // i200  Edit Profile opens ONE combined edit tab (Identity+About/My Channels together, not separate pages); confirm returns to profile showing saved data.
  // i309 owner: Edit Profile is a SEPARATE dashboard page (/dashboard/profile/edit),
  // never a scroll-down section on the profile page. ?edit=1 legacy redirects there.
  const [edit200, setEdit200] = useState(false);
  const setEditUrl200 = (on:boolean) => { window.location.href = on ? "/dashboard/profile/edit" : "/dashboard/profile"; };
  useEffect(() => { const isEdit309 = window.location.pathname.replace(/\/$/,"").endsWith("/profile/edit");
    if (!isEdit309 && new URLSearchParams(window.location.search).get("edit")==="1") { window.location.replace("/dashboard/profile/edit"); return; }
    setEdit200(isEdit309); if (isEdit309) window.scrollTo(0,0); }, []); const [loadRetry151, setLoadRetry151] = useState(0);
  useEffect(() => { // i151 wallet row never stale after My Wallet in another tab
    const refresh = () => { const w = loadWallet150(uid); setWalletReady150(PAY75.some((m) => ready150(m, w))); };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [uid]);
  // i182 fresh device: Profile wallet row syncs from the account too.
  useEffect(() => {
    if (loading || !uid) return;
    let alive = true;
    syncPayoutWallet177(uid, loadWallet150(uid)).then((merged) => {
      if (!alive) return; persistWallet150(uid, merged);
      setWalletReady150(PAY75.some((m) => ready150(m, merged)));
    }).catch(() => { /* device copy already shown; Wallet visit retries */ });
    return () => { alive = false; };
  }, [uid, loading]);
  const dirty = useMemo(() => JSON.stringify(f) !== snap, [f, snap]);
  const dirty105 = useRef(false); useEffect(() => { dirty105.current = dirty; }, [dirty]);
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h); }, [dirty]);

  function applyLoaded(next: Form149) { setF(next); setSnap(JSON.stringify(next)); }
  // Local profile: uid-scoped; legacy unscoped only ever when signed out.
  useEffect(() => {
    if (loading) return;
    setLoaded150(false); setLoadFail150(false); setTouched150({}); setImgErr150(false);
    const w = loadWallet150(uid);
    setWalletReady150(PAY75.some((m) => ready150(m, w)));
    let local: Form149 | null = null;
    try {
      let raw = localStorage.getItem(profileKey150(uid));
      if (raw === null && !uid) raw = localStorage.getItem("bhuiyan-profile"); // signed-out migration only
      const d = JSON.parse(raw || "null");
      if (d && typeof d === "object") {
        const next = blank149();
        next.name = typeof d.name === "string" ? d.name : ""; next.bio = typeof d.bio === "string" ? d.bio.slice(0, 300) : "";
        if (Array.isArray(d.categories)) next.cats = d.categories.filter((c: unknown) => CATS.includes(c as string)).slice(0, 3);
        else if (Array.isArray(d.cats)) next.cats = d.cats.filter((c: unknown) => CATS.includes(c as string)).slice(0, 3);
        else if (typeof d.category === "string" && CATS.includes(d.category) && d.categoryChosen149) next.cats = [d.category];
        if (Array.isArray(d.contentLanguages)) next.langs = d.contentLanguages.filter((c: unknown) => ["en", "bn", "hi", "ne"].includes(c as string)).slice(0, 4);
        for (const [k] of SOCIALS) {
          const ch = d.channels?.[k];
          next.channels[k] = { url: typeof ch?.url === "string" ? ch.url : (typeof d[k] === "string" ? d[k] : ""),
            followers: ch?.followers != null ? String(ch.followers) : "", followersUpdatedAt: ch?.followersUpdatedAt };
        }
        next.primary = typeof d.primaryPlatform === "string" ? d.primaryPlatform : "";
        if (typeof d.avatarUrl === "string" && /^(data:image\/|https:\/\/)/.test(d.avatarUrl)) next.avatarUrl = d.avatarUrl;
        local = next;
      }
    } catch { /* blank profile */ }
    setEverSaved151(!!local); // i151 new user is not told "all saved"
    const base = local || blank149();
    let avatarRemoved152 = false;
    try { const rawD = JSON.parse(localStorage.getItem(profileKey150(uid)) || "null");
      avatarRemoved152 = !!rawD && rawD.avatarUrl === ""; } catch { /* unknown */ }
    if (!base.name && user?.name && user.name !== user.email && user.name !== "Member") base.name = user.name; // i152 email/"Member" is not a display name
    if (!base.avatarUrl && !avatarRemoved152 && user?.photoURL) base.avatarUrl = user.photoURL; // i152 removed photo stays removed
    applyLoaded(base);
    if (!user) { setLoaded150(true); return; }
    let alive106 = true;
    fetchMyCreator150(user.uid).then(({ data: d, ok }) => {
      if (!alive106) return;
      setLoaded150(true);
      if (!ok) { setLoadFail150(true); return; } // visible stays unknown, never default-written
      if (!d) { setVisible(false); return; }
      setEverSaved151(true);
      setVerif(d.verified === true ? "Verified" : String(d.verificationStatus || "Not submitted"));
      setSuspended315(d.suspended315 === true); // i315
      setVisible(typeof d.publicVisible === "boolean" ? d.publicVisible : false);
      if (dirty105.current) return;
      setF((cur) => {
        const next: Form149 = { ...cur, channels: { ...cur.channels } };
        const prof = (d.profile as Record<string, unknown>) || {};
        if (!next.name) next.name = String(d.name || prof.name || (user.name !== user.email && user.name !== "Member" ? user.name : "") || "");
        if (!next.bio && typeof (d.bio || prof.bio) === "string") next.bio = String(d.bio || prof.bio).slice(0, 300);
        const cats = (d.categories as string[]) || (prof.categories as string[]);
        if (!next.cats.length && Array.isArray(cats)) next.cats = cats.filter((c) => CATS.includes(c)).slice(0, 3);
        const langs = (d.contentLanguages as string[]) || (prof.contentLanguages as string[]);
        if (!next.langs.length && Array.isArray(langs)) next.langs = langs.filter((c) => ["en", "bn", "hi", "ne"].includes(c)).slice(0, 4);
        const chans = (d.channels as Record<string, { url?: string; followers?: number; followersUpdatedAt?: string }>) || {};
        const soc = (d.socials as Record<string, string>) || {};
        for (const [k] of SOCIALS) if (!next.channels[k].url)
          next.channels[k] = { url: chans[k]?.url || soc[k] || "",
            followers: chans[k]?.followers != null ? String(chans[k].followers) : next.channels[k].followers,
            followersUpdatedAt: chans[k]?.followersUpdatedAt || next.channels[k].followersUpdatedAt };
        if (!next.primary && typeof d.primaryPlatform === "string") next.primary = d.primaryPlatform;
        if (!next.avatarUrl && d.avatarUrl === "") next.avatarUrl = ""; // i152 server removal is intentional
        else if (!next.avatarUrl && typeof d.avatarUrl === "string" && /^(data:image\/|https:\/\/)/.test(d.avatarUrl)) next.avatarUrl = d.avatarUrl;
        setSnap(JSON.stringify(next));
        return next;
      });
    });
    return () => { alive106 = false; };
  }, [uid, loading, loadRetry151]); // eslint-disable-line react-hooks/exhaustive-deps

  const validChans = SOCIALS.map(([k]) => k).filter((k) => linkState149(k, f.channels[k].url) === "ok");
  const primary = validChans.includes(f.primary) ? f.primary : (validChans[0] || "");
  // Primary auto-choice persists into the form (and so into save).
  useEffect(() => {
    if (primary && f.primary !== primary) setF((c) => ({ ...c, primary }));
  }, [primary, f.primary]);
  const checksOf = (x: Form149) => [!!x.name.trim(), x.cats.length > 0, x.bio.trim().length >= 40,
    SOCIALS.some(([k]) => linkState149(k, x.channels[k].url) === "ok"), x.langs.length > 0];
  const checks = checksOf(f);
  const pct = Math.round(checks.filter(Boolean).length / checks.length * 100);
  // Sidebar % from SAVED state only, uid-scoped key bhuiyan-profile-pct:{uid}.
  const savedPct150 = useMemo(() => {
    try { const c = checksOf(JSON.parse(snap) as Form149); return Math.round(c.filter(Boolean).length / c.length * 100); }
    catch { return 0; }
  }, [snap]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (loading) return; try { localStorage.setItem(pctKey150(uid), String(savedPct150));
    window.dispatchEvent(new Event("bhuiyan:profile-pct")); } catch {} }, [savedPct150, uid, loading]);
  const nextStep150 = !checks[0] ? "nextName150" : !checks[1] ? "nextCat150" : !checks[2] ? "nextBio150"
    : !checks[3] ? "nextChan150" : !checks[4] ? "nextLang150" : "";

  function pickImage(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) { setErr(t("photoType89")); return; }
    // No 5MB pre-reject: resize first, whatever the original size.
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      if (!img.width || !img.height) { URL.revokeObjectURL(url); setErr(t("photoBad89")); return; }
      const side = Math.min(img.width, img.height); // square centre-crop
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      if (ctx) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 256, 256); // white bg for transparency
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256); }
      URL.revokeObjectURL(url); setImgErr150(false);
      setF((cur) => ({ ...cur, avatarUrl: cv.toDataURL("image/jpeg", 0.85) }));
    };
    img.onerror = () => { URL.revokeObjectURL(url); setErr(t("photoBad89")); };
    img.src = url;
  }
  const toggleChip = (g: string, list: string[], v: string, apply: (next: string[]) => void) => {
    const cap152 = g === "langs" ? 4 : 3; // i152 all 4 locked languages selectable
    if (list.includes(v)) { apply(list.filter((x) => x !== v)); setChipHint({ g: "", m: "" }); }
    else if (list.length >= cap152) setChipHint({ g, m: t("upTo3_149") });
    else { apply([...list, v]); setChipHint({ g: "", m: "" }); }
  };
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (busy || !loaded150 || loadFail150) return; // i151 no save before load / after load failure
    setErr(""); setMsg("");
    if (nameGuard150(f.name)) { setErr(t("nameBad150")); document.getElementById("pf-name")?.focus(); return; }
    const seen = new Set<string>();
    for (const [k] of SOCIALS) {
      const st = linkState149(k, f.channels[k].url);
      if (st === "wrong" || st === "post" || st === "bad") {
        setTouched150((s) => ({ ...s, [k]: true }));
        setErr(t(st === "wrong" ? "wrongPlatform149" : st === "post" ? "postNotChannel149" : "badLink149"));
        document.getElementById("pf-chan-" + k)?.focus(); return;
      }
      const n = normLink149(f.channels[k].url);
      if (n && seen.has(n)) { setErr(t("duplicateLink149")); return; }
      if (n) seen.add(n);
      if (st === "ok" && f.channels[k].followers.trim()) {
        const fol = parseFollowers150(f.channels[k].followers);
        if (fol === null || Number.isNaN(fol)) { setErr(t("followersBad150")); document.getElementById("pf-fol-" + k)?.focus(); return; }
      }
    }
    if (bioGuard149(f.bio)) { setErr(t("bioGuard149")); document.getElementById("pf-bio")?.focus(); return; }
    setBusy(true);
    const snapForm = JSON.parse(snap) as Form149;
    const channels: Record<string, { url: string; followers: number | null; followersUpdatedAt?: string }> = {};
    for (const [k] of SOCIALS) {
      const ok = linkState149(k, f.channels[k].url) === "ok";
      const fol = ok ? parseFollowers150(f.channels[k].followers) : null; // orphan followers cleared
      const prevFol = parseFollowers150(snapForm.channels[k]?.followers || "");
      channels[k] = { url: ok ? normLink149(f.channels[k].url) : "",
        followers: fol != null && !Number.isNaN(fol) ? fol : null,
        followersUpdatedAt: fol != null && !Number.isNaN(fol)
          ? (fol === prevFol && f.channels[k].followersUpdatedAt ? f.channels[k].followersUpdatedAt : new Date().toISOString())
          : undefined };
    }
    const clean: Form149 = { ...f, name: f.name.trim(), primary,
      channels: Object.fromEntries(SOCIALS.map(([k]) => [k, { url: channels[k].url,
        followers: channels[k].followers != null ? String(channels[k].followers) : "", followersUpdatedAt: channels[k].followersUpdatedAt }])) };
    const data = { name: clean.name, bio: clean.bio, category: clean.cats[0] || "", categoryChosen149: clean.cats.length > 0,
      categories: clean.cats, cats: clean.cats, contentLanguages: clean.langs,
      langs: clean.langs.map((c) => LANGCHIPS.find(([x]) => x === c)?.[1] || c),
      primaryPlatform: primary, channels, facebook: channels.facebook.url, tiktok: channels.tiktok.url,
      youtube: channels.youtube.url, avatarUrl: clean.avatarUrl };
    const cacheLocal152 = () => { try {
      const prev = JSON.parse(localStorage.getItem(profileKey150(uid)) || "{}");
      localStorage.setItem(profileKey150(uid), JSON.stringify({ ...prev, ...data }));
      window.dispatchEvent(new Event("bhuiyan:profile-pct")); // i156 sidebar name/pct refresh same tab
    } catch { /* server copy is the truth for signed-in users */ } };
    const time152 = () => new Date().toLocaleTimeString(lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-GB", { hour: "numeric", minute: "2-digit" });
    if (!user) { cacheLocal152(); setEverSaved151(true); setF(clean); setSnap(JSON.stringify(clean)); setSavedAt(time152()); setMsg(t("savedDevice73")); setEditUrl200(false); setBusy(false); return; }
    try {
      // No-wipe: username/district/instagram/tagline/portfolio NOT passed.
      await saveCreatorProfile(user.uid, { name: clean.name, category: clean.cats[0] || "",
        bio: clean.bio, facebook: channels.facebook.url, tiktok: channels.tiktok.url, youtube: channels.youtube.url,
        categories: clean.cats, contentLanguages: clean.langs,
        primaryPlatform: primary, channels, avatarUrl: clean.avatarUrl } as never,
        visible, pct); // i152 profile save never silently flips public visibility
      cacheLocal152(); // i152 cache only after server success — failed save never looks saved
      setEverSaved151(true); setF(clean); setSnap(JSON.stringify(clean));
      setSavedAt(time152()); setMsg(t("savedAccount73")); setEditUrl200(false);
    } catch (e) { setErr((e as Error)?.message === "username-taken315" ? L315.unameTaken : t("saveFail98")); } // i315 friendly taken error
    finally { setBusy(false); }
  }
  const section = (icon: string, title: string, sub: string, body: React.ReactNode) => (
    <section className="pf73-card">
      <div className="pf73-sechead"><span className="pf73-secico"><LineIcon name={icon} size={20} /></span>
        <span><h2>{title}</h2>{sub && <p>{sub}</p>}</span></div>{body}
    </section>
  );
  const verifState150 = verif === "Verified" ? "verified" : /reject|declin/i.test(verif) ? "rejected"
    : /pending|review/i.test(verif) ? "pending" : "none";
  const verifLabel = loadFail150 ? t("verifUnknown152") : verifState150 === "verified" ? t("verified73") : verifState150 === "pending" ? t("inReview149")
    : verifState150 === "rejected" ? t("verifRejected150") : t("notVerified73"); // i152 unknown is not "not verified"
  if (loading || !loaded150) return (
    <DashShell title=""><div className="pf73 pf89 pf146-simple" aria-busy="true">
      <div className="wallet149-skel" /><div className="wallet149-skel" /><div className="wallet149-skel" />
      <p role="status">{t("loading150")}</p></div></DashShell>);
  return (
    <DashShell title="">
      <form onSubmit={save} className="pf73 pf89 pf146-simple">
        {/* i159 Binance identity: photo + username + Iftopia ID + verified, balanced one row. Collabstr creator: niche/channel below. */}
        {/* i160 natural profile: own vibe, no Fiverr/Binance/Google copy. Real data only. */}
        {/* i306 owner-done exact pattern: identity card + Connected channels.
            Locks adapted: Facebook/TikTok/YouTube only, real followers only,
            no custom URL/district/preview, Edit combined tab unchanged. */}
        {!edit200 && <div className="pf306-id">
          <span className="pf306-ava-wrap">
            <span className="pf306-avatar">{f.avatarUrl && !imgErr150
              ? <img src={f.avatarUrl} alt={f.name || t("profilePhoto152")} width={148} height={148} loading="lazy" decoding="async" onError={() => setImgErr150(true)} />
              : initials156(f.name || user?.name)}</span>
            <label className="pf306-cam" title={t("changePhoto73")} aria-label={t("changePhoto73")}><LineIcon name="edit206" size={17} />
              <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" hidden aria-label={t("changePhoto73")}
                onChange={(e) => { pickImage(e.target.files?.[0]); e.target.value = ""; }} /></label>
          </span>
          <span className="pf306-main">
            <b className="pf306-name">{f.name.trim() || user?.name || t("promoterProfile73")}
              {verifState150 === "verified" && <span className="pf306-verified" title={verifLabel} aria-label={verifLabel}>✓</span>}
              {verifState150 !== "verified" && <span className="pf306-verifbadge">{verifLabel}</span>}</b>
            {uid && <span className="pf306-idrow"><i>{t("bhuiyanId159")}: IF-{uid.slice(0, 8).toUpperCase()}</i>
              <button type="button" className="pf306-copy" onClick={async () => { try { await navigator.clipboard.writeText("IF-" + uid.slice(0, 8).toUpperCase()); setCopied159(true); } catch {} }}>
                <LineIcon name="copy206" size={16} />{copied159 ? t("copied159") : t("copy159")}</button>
              <small>· {t("promoter159")}</small></span>}
            {f.bio.trim() && <p className="pf306-bio">{f.bio.trim()}</p>}
            {(f.cats.length > 0 || f.langs.length > 0) && <span className="pf306-tags">
              {f.cats.map((c) => <i key={c}>{t("cat149_" + CATS.indexOf(c))}</i>)}
              {f.langs.map((c) => <i key={c}>{LANGCHIPS.find(([x]) => x === c)?.[1]}</i>)}
            </span>}
          </span>
          <span className="pf306-side">
            <button type="button" className="pf306-edit" onClick={() => setEditUrl200(true)}>
              <LineIcon name="edit206" size={17} />{t("editProfile160")}</button>
            <span className="pf306-strength">
              <span className="pf306-ring" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
                aria-label={t("profileStrength306") + " " + pct + "%"}>
                <svg viewBox="0 0 96 96" aria-hidden><circle cx="48" cy="48" r="42" className="pf306-track" />
                  <circle cx="48" cy="48" r="42" className="pf306-arc" strokeDasharray={`${pct * 2.639} 263.9`} /></svg>
                <b>{pct}%</b></span>
              <span className="pf306-strength-txt"><b>{t("profileStrength306")}</b>
                <small>{pct === 100 ? t("readyBrowse150") : nextStep150 ? t(nextStep150) : t("almostThere306")}</small>
                {pct < 100 && <button type="button" className="pf306-complete" onClick={() => setEditUrl200(true)}>
                  {t("completeProfile306")} <LineIcon name="chevR" size={15} /></button>}</span>
            </span>
          </span>
        </div>}
        {!edit200 && pct < 100 && <div className="gaps330" role="status">
          <span className="gaps330-bar" aria-hidden="true"><i style={{ width: pct + "%" }} /></span>
          <b>{checks.filter(Boolean).length}/5 · {t("profileStrength306")}</b>
          <button type="button" onClick={() => setEditUrl200(true)}>{nextStep150 ? t(nextStep150) : t("completeProfile306")} →</button>
        </div>}
        {!edit200 && <section className="pf306-chans" aria-label={t("connectedChannels306")}>
          <div className="pf306-chans-head"><h2>{t("connectedChannels306")}</h2>
            <button type="button" className="pf306-manage" onClick={() => setEditUrl200(true)}>
              {t("manageAll306")} <LineIcon name="chevR" size={16} /></button></div>
          {SOCIALS.map(([k, label, glyph]) => {
            const ok = linkState149(k, f.channels[k].url) === "ok";
            const fol = fmtFol160(f.channels[k].followers);
            const inner = <>
              <span className="pf306-chan-ico"><img src={glyph} alt="" width={34} height={34} loading="lazy" decoding="async" /></span>
              <span className="pf306-chan-main"><b>{label}{primary === k ? ` · ${t("primary149")}` : ""}</b>
                <small>{ok ? handle150(k, f.channels[k].url) : t("addChannel160")}</small>
                {ok && <small className="pf306-chan-url">● {normLink149(f.channels[k].url).replace("https://", "")}</small>}</span>
              <span className="pf306-fol"><b>{ok && fol ? fol : "—"}</b><small>{t("followers160")}</small></span>
              <span className={`pf306-status${ok ? " on" : ""}`}>● {ok ? t("connected306") : t("notAdded149")}</span>
              <LineIcon name="chevR" size={19} /></>;
            return ok
              ? <a key={k} className="pf306-chan" href={normLink149(f.channels[k].url)} target="_blank" rel="noopener noreferrer">{inner}</a>
              : <button type="button" key={k} className="pf306-chan" onClick={() => setEditUrl200(true)}>{inner}</button>;
          })}
        </section>}
        {suspended315 && <div className="st90-errbox" role="alert">{L315.suspended}{" "}
          <Link href="/dashboard/support" style={{ fontWeight: 800 }}>Support →</Link></div>}
        {loadFail150 && <div className="st90-errbox" role="alert">{t("loadFail150")}{" "}
          <button type="button" className="st90-link" onClick={() => setLoadRetry151(loadRetry151 + 1)}>{t("retryLoad150")}</button></div>}
        {msg && <div className="ok" role="status">{msg}</div>}
        {err && <div className="st90-errbox" role="alert">{err}</div>}
        {/* i156: preview card deleted (duplicate avatar/name/%); one slim
            progress row, live pct once, next step right. Hidden at 100% clean. */}
        {!edit200 && pct === 100 && !dirty &&
          <p className="pf150-next" role="status">{t("readyBrowse150")} <Link href="/dashboard/campaigns">{t("browse149")} →</Link></p>}

        {edit200 && <div className="pf200-edit" role="region" aria-label={t("editProfile160")}>
        <div className="pf200-edithead"><button type="button" className="st90-link" onClick={() => setEditUrl200(false)}>← {t("back200")}</button><b>{t("editProfile160")}</b></div>
        <div id="pf-edit160" className="pf160-anchor">{section("user", t("basic149"), "", <>
          <div>
            <div className="id159-photoact">
              <label className="btn btn-ghost pf73-changephoto"><LineIcon name="camera" size={17} />{t("changePhoto73")}
                <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" hidden aria-label={t("changePhoto73")}
                  onChange={(e) => { pickImage(e.target.files?.[0]); e.target.value = ""; }} /></label>
              <small className="pf73-help">{t("photoHint150")}</small>
              {f.avatarUrl && <button type="button" className="btn btn-ghost pf98-remove"
                onClick={() => setF((c) => ({ ...c, avatarUrl: "" }))}>{t("remove149")}</button>}
            </div>
            <div>
              <div className="pf73-field">
                <label className="pf73-lbl" htmlFor="pf-name">{t("displayName149")}</label>
                <input id="pf-name" className="pf73-input" maxLength={60} value={f.name} placeholder={t("yourName73")}
                  onChange={(e) => setF((c) => ({ ...c, name: e.target.value }))} /><small className="pf73-help">{t("nameHint153")}</small>
              </div>
              <div className="pf73-field" style={{ marginTop: 18 }}>
                <span className="pf73-lbl">{t("categories156")}</span><small className="pf73-help" style={{display:"block"}}>{t("catHint153")}</small>
                <div className="pf149-chips">{CATS.map((c, i) => (
                  <button type="button" key={c} aria-pressed={f.cats.includes(c)}
                    className={`pf149-chip${f.cats.includes(c) ? " on" : ""}`}
                    onClick={() => toggleChip("cats", f.cats, c, (next) => setF((cur) => ({ ...cur, cats: next })))}>{t("cat149_" + i)}</button>))}
                </div>
                {chipHint.g === "cats" && <small className="pf73-help" role="status">{chipHint.m}</small>}
              </div>
            </div>
          </div>
        </>)}

        </div>
        {section("chat", t("about149"), "", <>
          <div className="pf73-field">
            <label className="pf73-lbl" htmlFor="pf-bio">{t("bio149")}</label>
            <textarea id="pf-bio" className="pf73-input pf73-area" rows={3} maxLength={300} value={f.bio}
              placeholder={t("bioPh75")} onChange={(e) => setF((c) => ({ ...c, bio: e.target.value }))} />
            <small className="pf73-help">{f.bio.length}/300 · {t("bioHint150")}</small>
          </div>
          <div className="pf73-field" style={{ marginTop: 14 }}>
            <span className="pf73-lbl">{t("contentLang149")}</span>
            <div className="pf149-chips">{LANGCHIPS.map(([code, label]) => (
              <button type="button" key={code} aria-pressed={f.langs.includes(code)}
                className={`pf149-chip${f.langs.includes(code) ? " on" : ""}`}
                onClick={() => toggleChip("langs", f.langs, code, (next) => setF((cur) => ({ ...cur, langs: next })))}>{label}</button>))}
            </div>
            {chipHint.g === "langs" && <small className="pf73-help" role="status">{chipHint.m}</small>}
          </div>
        </>)}

        <div id="pf-channels160" className="pf160-anchor">{section("users", t("channels149"), t("channelsSub149"),
          <div>{SOCIALS.map(([k, label, glyph, bg]) => {
            const st = linkState149(k, f.channels[k].url);
            const fol = parseFollowers150(f.channels[k].followers);
            return (
            <div className="pf149-chan" key={k}>
              <div className="pf149-chanrow">
                <span className="pf73-brandtile pf158-logo" aria-hidden><img src={glyph} alt="" width={28} height={28} loading="lazy" decoding="async" /></span>
                <span style={{ minWidth: 96 }}><b>{label}</b><br />
                  <span className={`badge ${st === "ok" ? "pf150-added" : "gray"}`}>{st === "ok" ? t("added149") : t("notAdded149")}</span></span>
                <input id={"pf-chan-" + k} className="pf73-input pf137-plat" aria-label={label + " " + t("profileUrl73")} placeholder={t("profileUrl73")}
                  value={f.channels[k].url} aria-invalid={touched150[k] && st !== "empty" && st !== "ok"}
                  onChange={(e) => setF((c) => ({ ...c, channels: { ...c.channels, [k]: { ...c.channels[k], url: e.target.value } } }))}
                  onBlur={(e) => { setTouched150((s) => ({ ...s, [k]: true }));
                    setF((c) => ({ ...c, channels: { ...c.channels, [k]: { ...c.channels[k], url: normLink149(e.target.value) } } })); }} />
                {st === "ok" && <a className="pf149-open" href={normLink149(f.channels[k].url)} target="_blank" rel="noopener noreferrer"
                  aria-label={t("openLink149")} title={t("openLink149")}><LineIcon name="share" size={17} /></a>}
                {st === "ok" && <button type="button" aria-pressed={primary === k}
                  className={`pf149-primary${primary === k ? " on" : ""}`}
                  onClick={() => setF((c) => ({ ...c, primary: k }))}>{t("primary149")}</button>}
              </div>
              {touched150[k] && st !== "empty" && st !== "ok" && <small className="wallet149-err" role="alert">
                {t(st === "wrong" ? "wrongPlatform149" : st === "post" ? "postNotChannel149" : "badLink149")}</small>}
              {st === "ok" && handle150(k, f.channels[k].url) &&
                <small className="pf73-help" role="status">✓ {t("handleOk150").replace("{h}", handle150(k, f.channels[k].url))}</small>}
              {st === "ok" && <div className="pf149-follow">
                <label className="pf73-lbl" htmlFor={"pf-fol-" + k}>{t("followers149")}</label>
                <input id={"pf-fol-" + k} className="pf73-input" inputMode="text" placeholder="10000 / 10K / 1.5M"
                  value={f.channels[k].followers}
                  onChange={(e) => setF((c) => ({ ...c, channels: { ...c.channels, [k]: { ...c.channels[k], followers: e.target.value } } }))} />
                <small className="pf73-help">{t("followersHint149")}</small>
                {fol != null && !Number.isNaN(fol) && fol > 100_000_000 &&
                  <small className="wallet149-err" style={{ color: "var(--purple-deep)" }} role="status">{t("followersHuge150")}</small>}
                {f.channels[k].followers.trim() && (fol === null || Number.isNaN(fol)) &&
                  <small className="wallet149-err" role="alert">{t("followersBad150")}</small>}
              </div>}
            </div>); })}</div>)}

        </div>
        </div>}
        {!edit200 && <section className="pf73-card">
          <div className="pf149-quietrow">
            <LineIcon name="shield" size={20} />
            <span style={{ flex: 1 }}><b>{t("creatorVerif152")}</b>
              <Link href="/dashboard/settings" style={{ display: "block" }}><small>{t("emailRow149")} →</small></Link></span>
            {user && (verifState150 === "none" || verifState150 === "rejected") && (!f.name.trim() || !validChans.length) &&
              <small role="status">{t("verifNeed152")}</small>}
            {user && (verifState150 === "none" || verifState150 === "rejected") && f.name.trim() && validChans.length > 0 &&
              <button type="button" className="btn btn-ghost btn74" disabled={verifBusy150}
                onClick={async () => { if (verifBusy150) return; setVerifBusy150(true); setErr("");
                  try { await requestVerification(user.uid); setVerif("pending"); setMsg(t("verifSent150")); }
                  catch { setErr(t("verifFail150")); } finally { setVerifBusy150(false); } }}>
                {verifState150 === "rejected" ? t("reRequestVerif150") : t("requestVerif150")}</button>}
          </div>
          <Link className="pf149-quietrow" href="/dashboard/wallet">
            <LineIcon name="wallet" size={20} />
            <span style={{ flex: 1 }}><b>{t("myWallet131")}</b>
              <small>{walletReady150 === null ? t("loading150") : walletReady150 ? t("walletReady150") : t("walletNotReady150")}</small></span>
            <LineIcon name="chevR" size={18} /></Link>
        </section>}

        {edit200 && <section className={`pf149-savebar${dirty || busy ? " pf156-dirty" : ""}`}>
          <span role="status">{busy ? t("saving149") : dirty ? `● ${t("unsaved149")}` : savedAt ? `✓ ${t("savedAt149")} ${savedAt}` : everSaved151 ? `✓ ${t("allSaved149")}` : t("notSavedYet151")}</span>
          <span style={{ display: "flex", gap: 10 }}>
            {dirty && <button type="button" className="btn btn-ghost btn74"
              onClick={() => { setF(JSON.parse(snap)); setErr(""); setTouched150({}); setChipHint({ g: "", m: "" }); setImgErr150(false); }}>{t("discard149")}</button>}
            <button className="btn btn-purple pf73-save" disabled={busy || !dirty || !loaded150 || loadFail150}>
              <LineIcon name="save" size={18} />{busy ? t("saving149") : t("confirm200")}</button>
          </span>
        </section>}
      </form>
    </DashShell>
  );
}
