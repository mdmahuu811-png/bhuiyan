"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, clearDeviceAccountState } from "@/lib/auth";
import { fmtViews, pricePerMillion, campaignMaxCap, campaignRate, slotsRemaining, campaignDeadlineDays } from "@/lib/data";
import { toast } from "@/components/widgets";
import { LANGS, Lang, useLang } from "@/lib/i18n";
import type { Creator, Campaign } from "@/lib/data";
import { isCampaignClosed } from "@/lib/routes";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { IFTO179_WORDMARK } from "@/lib/mascot-url224"; // i191 rename: splash wordmark is the site name
import { campaignStage } from "@/lib/lifecycle";
import { LineIcon } from "@/components/line-icon";
import { Bell73 } from "@/components/notif73";
import { HelpModal76 } from "@/components/inner76";

const catKey63ui: Record<string,string> = {"Comedy & Entertainment":"catComedy63","Beauty & Fashion":"catBeauty63","Food & Cooking":"catFood63","Tech & Gadgets":"catTech63","Sports & Fitness":"catSports63","Education":"catEdu63","Village & Lifestyle":"catVillage63","Business & Finance":"catBiz63","Music & Dance":"catMusic63"};
export function Logo() {
  const { t } = useLang();
  const { user, demo } = useAuth(); // i354 logged-in logo -> My Profile, never public hero
  return (
    <Link href={user || demo ? "/dashboard/profile" : "/"} className="logo" aria-label={t("homeLabel")}>
      <img className="logo-mascot" src={MASCOT_FINAL178} alt="" width={44} height={34} />
      {/* i191 rename: site name is now Iftopia, exact splash
          wordmark pattern (purple iFTOPIA, lime play on i, lime swoosh). */}
      <img className="logo-word logo-word191" src={IFTO179_WORDMARK} alt="Iftopia" width={870} height={275} />
    </Link>
  );
}


// Iteration 82 owner: language back to compact dropdown (previous
// system), small + balanced — white hairline, chevron, full names
// English/Bangla/Hindi/Nepali, selected lime + check (Ajgubi).
export function LangSelect82({ wide = false }: { wide?: boolean }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".lang82")) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); document.querySelector<HTMLButtonElement>(".lang82.open .lang82-btn")?.focus(); } }; // i265 Escape returns focus to the language button, never lost to body
    document.addEventListener("click", close); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", key); };
  }, [open]);
  const cur = LANGS.find((l) => l.code === lang) || LANGS[0];
  return (
    <span className={`lang82${wide ? " lang82-wide" : ""}${open ? " open" : ""}`}>
      <button type="button" className="lang82-btn" aria-haspopup="listbox" aria-expanded={open} aria-controls="lang82-menu265" aria-label={t("langLabel")} onClick={() => setOpen(!open)}>
        <LineIcon name="globe" size={17} /><span>{cur.label}</span><span className="lang82-chev"><LineIcon name="chevron" size={15} /></span>
      </button>
      {open && (
        <span className="lang82-menu" id="lang82-menu265" role="listbox" aria-label={t("langLabel")}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" role="option" lang={l.code === "bn" ? "bn-BD" : l.code === "hi" ? "hi-IN" : l.code === "ne" ? "ne-NP" : "en"} aria-selected={lang === l.code}
              className={`lang82-opt${lang === l.code ? " sel" : ""}`}
              onClick={() => { setLang(l.code); setOpen(false); }}>
              <span>{l.label}</span>{lang === l.code && <LineIcon name="check" size={16} />}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

export function Header() {
  const { lang, setLang, t } = useLang();
  const { user, demo, setDemo, loading: authLoading311 } = useAuth();
  const router = useRouter(); const pathname = usePathname();
  const [open, setOpen] = useState(false); const [helpOpen,setHelpOpen]=useState(false); const [note398,setNote398]=useState("");
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { const h103 = () => setHelpOpen(true); window.addEventListener("bhuiyan:help103", h103); return () => window.removeEventListener("bhuiyan:help103", h103); }, []); // i103 drawer Help fixed at bottom
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth > 1240) setOpen(false); };
    const onDoc211 = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".hdr")) setOpen(false); }; // i211 overlay nav closes outside
    window.addEventListener("keydown", onKey); window.addEventListener("resize", onResize); document.addEventListener("mousedown", onDoc211);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); document.removeEventListener("mousedown", onDoc211); };
  }, [open]);
  async function logout() {
    if (demo && !user) { setDemo(false); setOpen(false); toast(t("exitDemo")); router.push("/"); return; }
    try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); }
    catch { setNote398(t("loadErr98")); setOpen(true); return; } // i398 inline in menu, toast no-op
    clearDeviceAccountState(user?.uid); // i311 central device clear
    setDemo(false); setOpen(false); toast(t("logout")); router.push("/");
  }
  const auth121 = pathname === "/login" || pathname === "/signup"; // i121 auth header: no help/bell icons
  const nextQ = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
  // Iteration 48 calm nav: five primary destinations up front, the rest
  // one tap away under More — nothing removed, mobile menu lists all ten.
  const primary: [string, string][] = [
    ["/creators", t("creators")],
    ["/campaigns", t("campaigns")],
    ["/categories", t("categories")],
    ["/pricing", t("pricing")],
    ["/help", t("help")],
  ];
  const more: [string, string][] = [
    ["/campaigns", t("browse69")],
    ["/trust", t("navTrust")],
    ["/calculator", t("calculator") ?? "Calculator"],
    ["/blog", t("blog")],
  ];
  const links = [...primary, ...more].filter(([href], i, all) => all.findIndex(([h]) => h === href) === i); // i211 mobile nav duplicate Campaigns removed
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  useEffect(() => {
    if (!moreOpen) return;
    const onDoc = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".nav-more")) setMoreOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMoreOpen(false); };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [moreOpen]);
  if (auth121) return null; // i128 auth no site header, Ajgubi clean card
  return (
    <header className={`hdr${pathname?.startsWith("/dashboard") ? " hdr-dash82" : ""}`}>
      <div className="wrap hdr-in">
        <Logo />
        {!pathname?.startsWith("/dashboard") && <nav className="nav" aria-label="Primary">
          {primary.map(([href, label]) => (
            <Link key={href} href={href} className={pathname === href ? "on" : ""} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          ))}
          <span className="nav-more">
            <button type="button" aria-expanded={moreOpen} aria-haspopup="true" onClick={() => setMoreOpen(!moreOpen)}>{t("more48")} ▾</button>
            {moreOpen && <span className="nav-more-menu" role="menu">
              {more.map(([href, label]) => (
                <Link key={href} href={href} role="menuitem" onClick={() => setMoreOpen(false)} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
              ))}
            </span>}
          </span>
        </nav>} {/* i137 dashboard header: no public nav */}
        <div className="hdr-actions">
          {/* i187 language moved to Settings rounded box, header English removed */}
          {!auth121 && <button type="button" className="btn btn-ghost gethelp78 hdr146-light" aria-label={t("getHelp76")} title={t("getHelp76")} onClick={() => setHelpOpen(true)}><LineIcon name="help" size={18} />{t("getHelp76")}</button>}
          <HelpModal76 open={helpOpen} onClose={() => setHelpOpen(false)} />
          {auth121 || (user || demo) ? null : authLoading311 ? (
            <span className="btn btn-ghost" aria-hidden="true" style={{ visibility: "hidden" }}>{t("login")}</span> /* i311 no auth flash while resolving */
          ) : (<>
            <Link href={`/login${nextQ}`} className="btn btn-ghost">{t("login")}</Link>
            <Link href={`/signup${nextQ}`} className="btn btn-purple" style={{ padding: "12px 22px" }}>{t("getStarted")}</Link>
          </>)}
          {!auth121 && (user || demo) && <>{!pathname?.startsWith("/dashboard") && <><Link href="/dashboard/campaigns" className="btn btn-purple hdr128-dash">{t("dashboard")}</Link><Link href="/dashboard/profile" className="hdr128-avatar" aria-label={t("promoterProfile73")}>{(user?.name || "D").split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 1).join("")}</Link></>}<Bell73 /></>} {/* i129 dashboard header no Dashboard/avatar extra */}
          <button className="burger" aria-label={t("menuLabel")} aria-expanded={open} aria-controls={pathname?.startsWith("/dashboard") && (user || demo) ? "dash-drawer103" : "site-menu"} onClick={() => { if (pathname?.startsWith("/dashboard") && (user || demo) && (window.innerWidth <= 900 || window.matchMedia("(pointer:coarse) and (max-height:500px)").matches)) window.dispatchEvent(new Event("bhuiyan:drawer103")); else setOpen(!open); }}><LineIcon name={open ? "x" : "menu"} size={21} /></button>
        </div>
      </div>
      {open && <nav id="site-menu" aria-label={t("menuLabel")} className="mobile-nav ifto211-nav open ifto216-nav">
        {links.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
        ))}
        {user ? (<>
          <Link href="/dashboard/campaigns">{t("dashboard")} · {user.name}</Link>
          <button type="button" onClick={() => logout()}>{t("logout")}</button>{note398 && <span role="alert" style={{fontSize:13,fontWeight:700,padding:"8px 4px"}}>{note398}</span>}
        </>) : demo ? (<>
          <Link href="/dashboard/campaigns">{t("dashboard")} · Demo</Link>
          <button type="button" onClick={() => logout()}>{t("exitDemo")}</button>
        </>) : (<>
          <Link href={`/login${nextQ}`}>{t("login")}</Link>
          <Link href={`/signup${nextQ}`} style={{ color: "var(--purple)" }}>{t("getStarted")}</Link>
        </>)}
      </nav>}
    </header>
  );
}

export function Footer() {
  const { t } = useLang();
  const pathname116 = usePathname();
  // i116 whole-page: Ajgubi dashboard has no large footer; public keeps it
  if (pathname116?.startsWith("/dashboard") || pathname116 === "/login" || pathname116 === "/signup") return null; // i128 auth no footer
  const cols: [string, [string, string][]][] = [
    [t("footMarket"), [["/creators", t("creators")], ["/campaigns", t("campaigns")], ["/categories", t("categories")], ["/pricing", t("pricing")]]],
    [t("footCompany"), [["/about", t("about")], ["/blog", t("blog")], ["/contact", t("contact")], ["/help", t("help")], ["/referral", t("referral")]]],
    [t("footBrands"), [["/terms", t("navTerms")], ["/privacy", t("navPrivacy")], ["/refund-policy", t("refund")], ["/promoter-rules", t("creatorRules")]]],
  ];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid footer121-grid footer123-grid footer126-grid">
          <div>
            <Logo />
            <p style={{ lineHeight: 1.7, color: "#94a3b8", maxWidth: 320 }}>{t("footTagline")}</p>
            {/* i392 dead Cookie settings control removed; cookie banner stays removed */}
            <div style={{ marginTop: 14 }}><LangSelect82 wide /></div> {/* i234 public language in footer, header selector stays removed */}
          </div>
          {cols.map(([title, items]) => (
            <div key={title}>
              <h4>{title}</h4>
              {items.map(([href, label]) => <Link key={label} href={href}>{label}</Link>)}
            </div>
          ))}
        </div>
        {/* i126 footer columns Ajgubi order: Marketplace / Company / Legal, brand first */}
        <div className="footer-bottom">
          <span>{`© ${new Date().getFullYear()} Iftopia. ${t("copyright240")}`}</span>
          <span>{t("madeIn240")}</span>
        </div>
      </div>
    </footer>
  );
}

export function CreatorCard({ c }: { c: Creator }) {
  const { t, lang } = useLang(); const demo243 = c.id.startsWith("demo-"); // i243 demo never verified/saveable trust
  const initials = c.name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?"; // i104 double-space name never blanks avatar
  const ppm = pricePerMillion(c);
  const [saved, setSaved] = useState(false); const [saveErr401, setSaveErr401] = useState(false);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]"); setSaved(Array.isArray(v) && v.includes(c.username ?? c.id)); } catch {} }, [c.id, c.username]); // i104 non-array saved never substring-matches
  function toggleSave(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    const key = c.username ?? c.id;
    let cur: string[] = []; try { const v = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]"); if (Array.isArray(v)) cur = v.filter((x) => typeof x === "string"); } catch {} // i104 corrupt saved never crashes toggle
    const next = saved ? cur.filter((x) => x !== key) : [...new Set([...cur, key])];
    try { localStorage.setItem("bhuiyan-saved", JSON.stringify(next)); setSaved(!saved); setSaveErr401(false); } catch { setSaveErr401(true); } // i401 heart truthful + visible fail
  }
  return (
    <article className="card creator" style={{ position: "relative" }}>
      <Link href={`/${c.username ?? c.id}`} className="card-stretch" aria-label={`View ${c.name}`} />
      {saveErr401 && <span className="err" role="alert" style={{ position: "absolute", top: 52, right: 12, zIndex: 2, fontSize: 12 }}>{t("loadErr98")}</span>}{!demo243 && <button className="heart" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? t("unsaveCreator") : t("saveCreator")}><LineIcon name="heart" size={20} filled={saved} /></button>}
      <div className="creator-cover"
        style={{ background: "#f5f3ff" }}>
        <div className="avatar" style={{ background: "#6d28d9" }}>{initials}</div>
      </div>
      <div className="creator-body">
        <h3><Link href={`/${c.username ?? c.id}`}>{c.name}</Link>{!demo243 && c.verified && <span className="verified"><LineIcon name="check" size={14} /></span>}</h3>
        <div className="meta meta72"><span><LineIcon name="tag" size={16} />{t(catKey63ui[c.category] ?? c.category)}</span><span><LineIcon name="pin" size={16} />{c.location}</span></div>
        <div className="plats">{c.platforms.map((p) => <span key={p} className="plat">{p}</span>)}</div>
        <div className="meta meta72" title={t("metricsNote")}>
          {c.followers && c.followers !== "—" && <span><LineIcon name="users" size={16} /><b style={{ color: "var(--ink)" }}>{c.followers}</b> {t("followersLbl")}</span>}
{c.avgViews ? <span><LineIcon name="play" size={16} /><b style={{ color: "var(--ink)" }}>{fmtViews(c.avgViews)}</b> {t("avgViewsLbl")}</span> : null}
        </div>
        {/* i284 footer wraps in flow — View profile can never overlap the earns text */}
        <div className="creator-foot" style={{ flexWrap: "wrap", gap: 12 }}>
          <Link href={`/${c.username ?? c.id}`} className="btn btn-purple" style={{ padding: "9px 18px", fontSize: 14, flex: "none", minHeight: 44 }}>{t("viewHire")}</Link>
        </div>
      </div>
    </article>
  );
}

const fmt107 = (n: number) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0).toLocaleString("en-US"); // i107


// i112 Ajgubi card top row: platform icon squares (35px) per campaign
// platforms instead of one megaphone; simple brand glyphs/colors, own code.
const PLAT112: Record<string, { bg: string; fg: string; d: string }> = {
  Facebook: { bg: "#e8f1fe", fg: "#1877f2", d: "M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.6-.1-1.4-.2-2.2-.2-2.2 0-3.7 1.3-3.7 3.8V11H8v3h2.5v7Z" },
  TikTok: { bg: "#f1f1f4", fg: "#111111", d: "M16.6 3c.4 2 1.7 3.4 3.9 3.6v3c-1.5 0-2.9-.5-3.9-1.3v6.2c0 3.4-2.4 5.5-5.4 5.5A5.2 5.2 0 0 1 6 14.8c0-3 2.4-5.2 5.6-5.1v3.1c-1.3-.3-2.6.5-2.6 2 0 1.2 1 2.1 2.2 2.1 1.4 0 2.3-1 2.3-2.7V3Z" },
  YouTube: { bg: "#fdecec", fg: "#e62117", d: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12Z" },
  Instagram: { bg: "#fdeef6", fg: "#c13584", d: "M12 8.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8Zm0-2.1a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6Zm6.9-.3a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0ZM12 4.2c2.5 0 2.8 0 3.8.1a5 5 0 0 1 1.7.3 2.9 2.9 0 0 1 1.7 1.7c.2.5.3 1 .3 1.7.1 1 .1 1.3.1 3.8s0 2.8-.1 3.8a5 5 0 0 1-.3 1.7 2.9 2.9 0 0 1-1.7 1.7 5 5 0 0 1-1.7.3c-1 .1-1.3.1-3.8.1s-2.8 0-3.8-.1a5 5 0 0 1-1.7-.3 2.9 2.9 0 0 1-1.7-1.7 5 5 0 0 1-.3-1.7c-.1-1-.1-1.3-.1-3.8s0-2.8.1-3.8a5 5 0 0 1 .3-1.7 2.9 2.9 0 0 1 1.7-1.7 5 5 0 0 1 1.7-.3c1-.1 1.3-.1 3.8-.1Z" },
};
function PlatTiles112({ platform }: { platform?: string }) {
  const names = [...new Set(String(platform || "").split(/[·,/|]/).map((x) => x.trim()).filter((x) => PLAT112[x]))]; // i112 dedupe + unknown platforms never render broken tiles
  if (!names.length) return <span className="camp84-tile" aria-hidden="true"><LineIcon name="megaphone" size={20} /></span>;
  return <span className="camp112-plats" role="img" aria-label={names.join(", ")}>{names.map((n) => (
    <span key={n} className="plat112" style={{ background: PLAT112[n].bg }} title={n} aria-hidden="true">
      <svg width="19" height="19" viewBox="0 0 24 24" fill={PLAT112[n].fg} focusable="false"><path d={PLAT112[n].d} /></svg>
    </span>))}</span>;
}

export function CampaignCard({ c, saved, onSave, applied }: { c: Campaign; saved?: boolean; onSave?: () => void; applied?: boolean }) {
  const { t } = useLang();
  // i106 simple Ajgubi card: tile+category+status, title, brand,
  // desc, rate/max/budget/slots, deadline, Details + Apply + heart.
  // Eligibility/estimator live on the Details page, not on the card.
  const closed = isCampaignClosed(c);
  const sample217 = c.id.startsWith("demo-") || c.id.startsWith("sample-"); // i217/i340 sample never Active/Apply
  const maxPer = campaignMaxCap(c);
  const slotsRaw109 = slotsRemaining(c);
  const slots = Number.isFinite(slotsRaw109) ? Math.max(0, Math.trunc(slotsRaw109)) : 0; // i109 NaN slots never renders / never looks open
  const dRaw109 = campaignDeadlineDays(c);
  const dLeft109 = Number.isFinite(dRaw109) && dRaw109 < 999 ? Math.trunc(dRaw109) : -1; // i109 999 sentinel = unknown, never "999d left"
  const endDate109 = c.deadlineDate ? new Date(c.deadlineDate) : new Date(Date.now() + Math.max(0, dLeft109) * 86400000);
  const endShort109 = dLeft109 >= 0 && !isNaN(endDate109.getTime()) ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" }).format(endDate109) : ""; // i109 invalid date never renders
  // i402 owner-approved Sample 3: full brand logo fills card background,
  // white text on top, overlay for readability, gradient fallback.
  const logoRaw402 = String(c.assetPack?.logoLink || "").trim();
  const logo402 = /^https:\/\/[^\s"'<>\\]+$/.test(logoRaw402) || /^\/logos\/[A-Za-z0-9._-]+$/.test(logoRaw402) ? logoRaw402 : "";
  const hue402 = [...String(c.category || c.brand || c.id)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
  return (
    <article className="card camp camp55 camp84 camp106 camp107 camp108 camp109 camp110 camp111 camp112 camp113 camp114 camp115 camp124 camp125 camp126 camp402 camp402a" style={{ position: "relative" }}>
      {/* i402 Variant A owner reference: purple logo hero zone on top,
          clean white rate/Apply zone below, previous card size kept. */}
      <div className="camp402a-hero" style={{ background: `linear-gradient(120deg,#2a1065 0%,#6217ee 62%,hsl(${hue402} 45% 26%) 135%)` }}>
        {logo402 && <img className="camp402a-logo" src={logo402} alt="" aria-hidden="true" loading="lazy" />}
        <div className="camp402a-shade" aria-hidden="true" />
        <div className="camp402-shine" aria-hidden="true" />
        <div className="camp402a-top">
          <PlatTiles112 platform={c.platform} />
          <span className="camp402a-topright">
            {!sample217 && !closed && slots > 0 && <span className="camp402a-spots"><i />{slots} {t("slots109")}</span>}
            {onSave && <button type="button" className="save397 camp402a-heart" aria-pressed={!!saved} aria-label={saved ? t("unsaveCreator") : t("saveCreator")} onClick={onSave}>{saved ? "♥" : "♡"}</button>}
          </span>
        </div>
        {c.category && <span className="camp402-cat camp402a-cat">{catKey63ui[c.category] ? t(catKey63ui[c.category]) : c.category}</span>}
        <h3><Link href={`/campaigns/${encodeURIComponent(c.id)}`}>{c.id === "demo-c1" ? t("camp1t63") : c.id === "demo-c2" ? t("camp2t63") : c.id === "demo-c3" ? t("camp3t63") : c.title}</Link></h3>
        <p className="camp84-desc camp124-desc camp299-desc camp402a-desc">{c.id === "demo-c1" ? t("camp1d63") : c.id === "demo-c2" ? t("camp2d63") : c.id === "demo-c3" ? t("camp3d63") : c.desc}</p>
      </div>
      <div className="camp402a-body">
        <div className="camp402a-rate-row">
          <span className="camp402a-rate"><b>${fmt107(campaignRate(c))}</b><small> {t("perMillion")}</small></span>
          {!sample217 && <span className="camp402a-meta">{t("max109")} <b>${fmt107(maxPer)}</b></span>}
          {!sample217 && <span className="camp402a-meta"><LineIcon name="clock" size={14} />{endShort109 ? `${t("ends94")} ${endShort109}` : t("overdue87")}</span>}
          {!sample217 && !closed && slots > 0 && slots <= 3 && <span className="camp402-urgent">🔥 {slots} {t("slots109")}</span>}
          <span className={closed || slots === 0 ? "badge gray camp84-badge camp402a-badge" : "badge green camp84-badge camp402a-badge"}>{closed ? t("campaignClosed") : slots === 0 ? t("full84") : t("active84")}</span>
        </div>
        {!sample217 && c.creatorsNeeded > 0 && <div className="camp402-progress camp402a-progress" aria-hidden="true"><span style={{ width: `${Math.min(100, Math.max(0, ((c.selected ?? 0) / c.creatorsNeeded) * 100))}%` }} /></div>}
        <div className="camp-cta72 camp84-cta camp402a-cta">
          <Link href={`/campaigns/${encodeURIComponent(c.id)}`} className="btn btn-details72"><LineIcon name="eye" size={15} />{t("details108")}</Link>
          {sample217
            ? <button type="button" className="btn camp84-applied" disabled aria-label={t("apply")}>{t("apply")}</button>
            : applied
            ? <button type="button" className="btn camp84-applied" disabled>{t("applied84")}</button>
            : closed || slots === 0
              ? <button type="button" className="btn camp84-applied" disabled>{closed ? t("campaignClosed") : t("full84")}</button>
              : <Link href={`/campaigns/${encodeURIComponent(c.id)}/apply`} className="btn btn-apply72"><LineIcon name="check" size={15} />{t("apply")} →</Link>}
        </div>
        {(c.brand || c.category) && <p className="camp402a-foot">{c.brand && <b>{c.brand}</b>}{c.brand && c.category && <span aria-hidden="true"> · </span>}{c.category && <span>{catKey63ui[c.category] ? t(catKey63ui[c.category]) : c.category}</span>}{!sample217 && dLeft109 >= 0 && <span className="camp402a-days">{dLeft109}{t("dLeft109")}</span>}</p>}
      </div>
    </article>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  const base211 = useId().replace(/:/g, ""); // i211 FAQ button/region linked for screen readers
  return (
    <div className="ifto211-faq" style={{ maxWidth: 860, margin: "0 auto" }}>
      {items.map((f, i) => (
        <div key={f.q} className="faq-item">
          <h3 style={{ margin: 0, fontSize: "inherit" }}><button type="button" id={`${base211}-q${i}`} aria-controls={`${base211}-a${i}`} onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            {f.q}<span aria-hidden="true">{open === i ? "−" : "+"}</span>
          </button></h3>{/* i317 accordion button inside heading for screen-reader navigation */}
          {open === i && <div className="ans" id={`${base211}-a${i}`} role="region" aria-labelledby={`${base211}-q${i}`}>{f.a}</div>}
        </div>
      ))}
    </div>
  );
}

export function PageHero({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="page-hero" data-avoid-mascot220>{/* i228 intro text never under floating mascot, narrow view */}
      <div className="wrap"><h1>{title}</h1><p>{sub}</p></div>
    </section>
  );
}

// Translated text for server pages (headings/CTAs follow the language switcher).
export function T({ k }: { k: string }) { const { t } = useLang(); return <>{t(k)}</>; }
export function HeroT({ titleKey, subKey }: { titleKey: string; subKey: string }) {
  const { t } = useLang(); return <PageHero title={t(titleKey)} sub={t(subKey)} />;
}

// Iteration 62: no downside/bottom bar (owner Ajgubi pattern).
export function AppBottomNav() { return null; }

