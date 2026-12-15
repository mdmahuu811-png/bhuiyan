"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { fmtViews, pricePerMillion, campaignMaxCap, campaignRate, slotsRemaining, campaignDeadlineLabel, campaignDeadlineDays, accruedFor } from "@/lib/data";
import { toast } from "@/components/widgets";
import { LANGS, Lang, useLang } from "@/lib/i18n";
import type { Creator, Campaign } from "@/lib/data";
import { isCampaignClosed } from "@/lib/routes";
import { MASCOT_POSE_THUMBS, MASCOT_POSE_WAVING } from "@/lib/mascot";
import { campaignStage } from "@/lib/lifecycle";
import { LineIcon } from "@/components/line-icon";
import { Bell73 } from "@/components/notif73";
import { HelpModal76 } from "@/components/inner76";

const catKey63ui: Record<string,string> = {"Comedy & Entertainment":"catComedy63","Beauty & Fashion":"catBeauty63","Food & Cooking":"catFood63","Tech & Gadgets":"catTech63","Sports & Fitness":"catSports63","Education":"catEdu63","Village & Lifestyle":"catVillage63","Business & Finance":"catBiz63","Music & Dance":"catMusic63"};
export function Logo() {
  const { t } = useLang();
  return (
    <Link href="/" className="logo" aria-label={t("homeLabel")}>
      <img className="logo-mascot" src={MASCOT_POSE_THUMBS} alt="" width={44} height={34} />
      {/* Wordmark v4 (owner-approved for now, 2026-12-14): purple/lime
          gradient B-h-u-i-y-a-n, lime spiral i-dot, lime play circle in a. */}
      <svg className="logo-word" viewBox="0 0 112 38" role="img" aria-label="Bhuiyan" focusable="false">
        <defs>
          <linearGradient id="bhuiyan-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7c3aed" /><stop offset=".55" stopColor="#9333ea" /><stop offset="1" stopColor="#84cc16" />
          </linearGradient>
        </defs>
        <text x="0" y="30" fontSize="29" fontWeight="800" letterSpacing="-1" fill="url(#bhuiyan-grad)" fontFamily="inherit">Bhuıyan</text>
        <path d="M56 4c3 0 5 2 5 4.4 0 3.4-3.6 5-6.4 3.6-2.2-1.1-2.4-4-.6-5.6 1.4-1.3 3.8-.8 4.6.9" fill="none" stroke="#84cc16" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="82" cy="23" r="6.4" fill="#a3e635" />
        <path d="M80 19.6l5 3.4-5 3.4z" fill="#fff" />
      </svg>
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
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("click", close); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", key); };
  }, [open]);
  const cur = LANGS.find((l) => l.code === lang) || LANGS[0];
  return (
    <span className={`lang82${wide ? " lang82-wide" : ""}${open ? " open" : ""}`}>
      <button type="button" className="lang82-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={t("langLabel")} onClick={() => setOpen(!open)}>
        <LineIcon name="globe" size={17} /><span>{cur.label}</span><span className="lang82-chev"><LineIcon name="chevron" size={15} /></span>
      </button>
      {open && (
        <span className="lang82-menu" role="listbox" aria-label={t("langLabel")}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" role="option" aria-selected={lang === l.code}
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
  const { user, demo, setDemo } = useAuth();
  const router = useRouter(); const pathname = usePathname();
  const [open, setOpen] = useState(false); const [helpOpen,setHelpOpen]=useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { const h103 = () => setHelpOpen(true); window.addEventListener("bhuiyan:help103", h103); return () => window.removeEventListener("bhuiyan:help103", h103); }, []); // i103 drawer Help fixed at bottom
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth > 1240) setOpen(false); };
    window.addEventListener("keydown", onKey); window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open]);
  async function logout() {
    if (demo && !user) { setDemo(false); setOpen(false); toast(t("exitDemo")); router.push("/"); return; }
    try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); } catch {}
    setDemo(false); setOpen(false); toast(t("logout")); router.push("/");
  }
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
  const links = [...primary, ...more];
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  useEffect(() => {
    if (!moreOpen) return;
    const onDoc = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".nav-more")) setMoreOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMoreOpen(false); };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [moreOpen]);
  return (
    <header className={`hdr${pathname?.startsWith("/dashboard") ? " hdr-dash82" : ""}`}>
      <div className="wrap hdr-in">
        <Logo />
        <nav className="nav">
          {primary.map(([href, label]) => (
            <Link key={href} href={href} className={pathname === href ? "on" : ""} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          ))}
          <span className="nav-more">
            <button type="button" aria-expanded={moreOpen} aria-haspopup="true" onClick={() => setMoreOpen(!moreOpen)}>{t("more48")} ▾</button>
            {moreOpen && <span className="nav-more-menu">
              {more.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setMoreOpen(false)} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
              ))}
            </span>}
          </span>
        </nav>
        <div className="hdr-actions">
          <LangSelect82 />
          <button type="button" className="btn btn-ghost gethelp78" aria-label={t("getHelp76")} title={t("getHelp76")} onClick={() => setHelpOpen(true)}><LineIcon name="help" size={18} />{t("getHelp76")}</button>
          <HelpModal76 open={helpOpen} onClose={() => setHelpOpen(false)} />
          {(user || demo) ? null : (<>
            <Link href={`/login${nextQ}`} className="btn btn-ghost">{t("login")}</Link>
            <Link href={`/signup${nextQ}`} className="btn btn-purple" style={{ padding: "12px 22px" }}>{t("getStarted")}</Link>
          </>)}
          {(user || demo) && <Bell73 />}
          <button className="burger" aria-label={t("menuLabel")} aria-expanded={open} aria-controls={pathname?.startsWith("/dashboard") && (user || demo) ? "dash-drawer103" : "site-menu"} onClick={() => { if (pathname?.startsWith("/dashboard") && (user || demo)) window.dispatchEvent(new Event("bhuiyan:drawer103")); else setOpen(!open); }}><LineIcon name={open ? "x" : "menu"} size={21} /></button>
        </div>
      </div>
      <nav id="site-menu" aria-label={t("menuLabel")} className={`mobile-nav ${open ? "open" : ""}`}>
        {links.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
        ))}
        {user ? (<>
          <Link href="/dashboard/campaigns">{t("dashboard")} · {user.name}</Link>
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>{t("logout")}</a>
        </>) : demo ? (<>
          <Link href="/dashboard/campaigns">{t("dashboard")} · Demo</Link>
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>{t("exitDemo")}</a>
        </>) : (<>
          <Link href={`/login${nextQ}`}>{t("login")}</Link>
          <Link href={`/signup${nextQ}`} style={{ color: "var(--purple)" }}>{t("getStarted")}</Link>
        </>)}
        <LangSelect82 wide />
      </nav>
    </header>
  );
}

export function Footer() {
  const { t } = useLang();
  const cols: [string, [string, string][]][] = [
    [t("footMarket"), [["/creators", t("creators")], ["/campaigns", t("campaigns")], ["/categories", t("categories")], ["/pricing", t("pricing")]]],
    [t("footBrands"), [["/campaigns", t("browse69")], ["/calculator", t("calculator")], ["/trust", t("navTrust")], ["/signup", t("join70")]]],
    [t("footCompany"), [["/help", t("help")], ["/blog", t("blog")], ["/terms", t("navTerms")], ["/privacy", t("navPrivacy")]]],
  ];
  const moreLinks: [string, string][] = [["/signup?role=creator", t("chipJoin")], ["/campaigns", t("browse69")], ["/about", t("about")], ["/contact", t("contact")], ["/report", t("report")], ["/refund-policy", t("refund")], ["/creator-rules", t("creatorRules")]];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Logo />
            <p style={{ lineHeight: 1.7, color: "#94a3b8", maxWidth: 320 }}>{t("footTagline")}</p>
            <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.65 }}>{t("footPayments")}</p>
            <button className="footer-cookie" onClick={() => window.dispatchEvent(new Event("bhuiyan-cookie-settings"))}>{t("cookieSettings")}</button>
          </div>
          {cols.map(([title, items]) => (
            <div key={title}>
              <h4>{title}</h4>
              {items.map(([href, label]) => <Link key={label} href={href}>{label}</Link>)}
            </div>
          ))}
        </div>
        <details className="footer-more"><summary>{t("footerMore50")}</summary>
          <p style={{ color: "#94a3b8", fontSize: 13, lineHeight: 1.65 }}>{t("footDomain")}</p><div>{moreLinks.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>
        </details>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Bhuiyan. All rights reserved.</span>
          <span>Made in Bangladesh</span>
        </div>
      </div>
    </footer>
  );
}

export function CreatorCard({ c }: { c: Creator }) {
  const { t } = useLang();
  const initials = c.name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?"; // i104 double-space name never blanks avatar
  const ppm = pricePerMillion(c);
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]"); setSaved(Array.isArray(v) && v.includes(c.username ?? c.id)); } catch {} }, [c.id, c.username]); // i104 non-array saved never substring-matches
  function toggleSave(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    const key = c.username ?? c.id;
    let cur: string[] = []; try { const v = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]"); if (Array.isArray(v)) cur = v.filter((x) => typeof x === "string"); } catch {} // i104 corrupt saved never crashes toggle
    const next = saved ? cur.filter((x) => x !== key) : [...new Set([...cur, key])];
    try { localStorage.setItem("bhuiyan-saved", JSON.stringify(next)); } catch {} setSaved(!saved);
    toast(saved ? "Removed from saved creators" : "Saved creator");
  }
  return (
    <article className="card creator" style={{ position: "relative" }}>
      <Link href={`/${c.username ?? c.id}`} className="card-stretch" aria-label={`View ${c.name}`} />
      <button className="heart" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? t("unsaveCreator") : t("saveCreator")}><LineIcon name="heart" size={20} filled={saved} /></button>
      <div className="creator-cover"
        style={{ background: "#f5f3ff" }}>
        <div className="avatar" style={{ background: "#6d28d9" }}>{initials}</div>
      </div>
      <div className="creator-body">
        {c.id.startsWith("demo") && <span className="badge gray">{t("sample")} {t("profile63")}</span>}
        <h3><Link href={`/${c.username ?? c.id}`}>{c.name}</Link>{c.verified && (c.id.startsWith("demo") ? <span className="badge gray" title="Sample profile — badge shown as preview only, not a real verification">{t("sampleVerified")}</span> : <span className="verified" title="Verified creator"><LineIcon name="check" size={14} /></span>)}</h3>
        <div className="meta meta72"><span><LineIcon name="tag" size={16} />{t(catKey63ui[c.category] ?? c.category)}</span><span><LineIcon name="pin" size={16} />{c.location}</span></div>
        <div className="plats">{c.platforms.map((p) => <span key={p} className="plat">{p}</span>)}</div>
        <div className="meta meta72" title={t("metricsNote")}>
          <span><LineIcon name="users" size={16} /><b style={{ color: "var(--ink)" }}>{c.followers}</b> {t("followersLbl")}</span>
          <span><LineIcon name="star" size={16} />{Number.isFinite(c.rating) && c.rating ? c.rating.toFixed(1) : t("new63")}{c.id.startsWith("demo") ? ` (${t("sample63")})` : ""} ({c.jobs} {c.jobs === 1 ? t("job63") : t("jobs63")})</span>{c.avgViews ? <span><LineIcon name="play" size={16} /><b style={{ color: "var(--ink)" }}>{fmtViews(c.avgViews)}</b> {t("avgViewsLbl")}</span> : null}
        </div>
        <div className="creator-foot">
          <div className="price rate55">{ppm ? <><b>≈ ${ppm.toLocaleString("en-US")}</b><span> {t("rate55")}</span><div style={{ fontSize: 13, color: "var(--gray)" }}>{t("from55")} ${c.fromPrice.toLocaleString("en-US")}</div></> : <><span>{t("from55")} </span><b>${c.fromPrice.toLocaleString("en-US")}</b></>}</div>
          <Link href={`/${c.username ?? c.id}`} className="btn btn-purple" style={{ padding: "9px 18px", fontSize: 14 }}>{t("viewHire")}</Link>
        </div>
      </div>
    </article>
  );
}

export function CampaignCard({ c, saved, onSave, applied }: { c: Campaign; saved?: boolean; onSave?: () => void; applied?: boolean }) {
  const { t } = useLang();
  const [elig, setElig] = useState(false);
  // Iteration 98: eligibility reads the real saved profile, not a generic note.
  const [elig98, setElig98] = useState<{ social: boolean; payout: boolean } | null>(null);
  const openElig98 = () => {
    if (!elig) { try { const d = JSON.parse(localStorage.getItem("bhuiyan-profile") || "{}");
      const social = [d.facebook, d.tiktok, d.youtube, d.instagram].some((v) => typeof v === "string" && v.trim().startsWith("https://"));
      const payout = ["bKash","Nagad","Binance"].includes(d.payoutMethod) && !!String(d.payoutNumber || "").trim(); // i101 exact-three
      setElig98({ social, payout }); } catch { setElig98({ social: false, payout: false }); } }
    setElig(!elig);
  };
  const [est97, setEst97] = useState(false); const [estViews97, setEstViews97] = useState("");
  const pct = Math.min(100, Math.round(((c.selected ?? 0) / Math.max(1, c.creatorsNeeded)) * 100));
  const closed = isCampaignClosed(c);
  const maxPer = campaignMaxCap(c);
  const slots = slotsRemaining(c);
  return (
    <article className="card camp camp55 camp84" style={{ position: "relative" }}>
      <div className="camp84-top">
        <span className="camp84-tile" aria-hidden="true"><LineIcon name="megaphone" size={20} /></span>
        <span className="chip">{t(catKey63ui[c.category] ?? c.category)}</span>
        {c.id.startsWith("demo") && <span className="badge gray">{t("sample")} {t("campaign63")}</span>}
        {!closed && slots > 0 && campaignDeadlineDays(c) >= 0 && campaignDeadlineDays(c) <= 7 && <span className="badge amber camp84-badge">{t("closingSoon97")}</span>}
        <span className={closed || slots === 0 ? "badge gray camp84-badge" : "badge green camp84-badge"}>{closed ? t("campaignClosed") : slots === 0 ? t("full84") : t("active84")}</span>
      </div>
      <h3><Link href={`/campaigns/${c.id}`}>{c.id === "demo-c1" ? t("camp1t63") : c.id === "demo-c2" ? t("camp2t63") : c.id === "demo-c3" ? t("camp3t63") : c.title}</Link></h3>
      <p className="brand72"><LineIcon name="building" size={17} />{c.brand}{c.platform ? ` · ${c.platform}` : ""}</p>
      <p className="camp84-desc">{c.id === "demo-c1" ? t("camp1d63") : c.id === "demo-c2" ? t("camp2d63") : c.id === "demo-c3" ? t("camp3d63") : c.desc}</p>
      <div className="camp-stats camp84-stats">
        <div><b>${campaignRate(c).toLocaleString("en-US")} {t("perMillion")}</b><span>{t("rate85")}</span></div>
        <div><b>${maxPer.toLocaleString("en-US")}</b><span>{t("maxPer84")}</span></div>
        <div><b>${c.budget.toLocaleString("en-US")}</b><span>{t("budget63")}</span></div>
        <div><b>{slots}</b><span>{t("slotsRemaining94")}</span></div>
      </div>
      <div className="camp84-meta">
        <span><LineIcon name="clock" size={18} />{t("ends94")} {campaignDeadlineLabel(c)} ({campaignDeadlineDays(c) >= 0 ? `${campaignDeadlineDays(c)} ${t("daysLeft94")}` : t("overdue87")})</span>
        <span><LineIcon name="users" size={18} />{c.applied} {t("applicationsReceived94")} · {c.selected ?? 0} {t("selected94")} · {slots} {t("slotsRemaining94")}</span>
        <span>{c.funded ? (c.id.startsWith("demo") ? t("sampleFunded") : t("advanceHeld")) : (c.id.startsWith("demo") ? t("sampleFunding") : t("fundingProgress"))}</span>
      </div>
      <div className="progress"><i style={{ width: `${pct}%` }} /></div>
      <button type="button" className="camp84-eligbtn" aria-expanded={elig} onClick={openElig98}>
        <LineIcon name="shield" size={17} />{t("checkEligibility")}<span aria-hidden="true">{elig ? "−" : "+"}</span>
      </button>
      <button type="button" className="camp84-eligbtn" aria-expanded={est97} onClick={() => setEst97(!est97)}>
        <LineIcon name="wallet" size={17} />{t("estimate97")}<span aria-hidden="true">{est97 ? "−" : "+"}</span>
      </button>
      {est97 && <div className="camp84-elig camp97-est">
        <span className="camp98-presets">{[500000, 1000000, 2000000].map((v) => (
          <button type="button" key={v} className={+estViews97 === v ? "on" : ""} onClick={() => setEstViews97(String(v))}>{v / 1000000}M</button>))}</span>
        <label>{t("estViews97")}
          <input type="number" min={0} step={1} inputMode="numeric" value={estViews97} placeholder="1000000"
            onChange={(e) => setEstViews97(e.target.value.replace(/[^0-9]/g, ""))} aria-label={t("estViews97")} /></label>
        <p>{t("estResult97")
          .replace("{amt}", "$" + accruedFor(Math.max(0, +estViews97 || 0), campaignRate(c), maxPer).toFixed(2))
          .replace("{views}", Math.max(0, +estViews97 || 0).toLocaleString("en-US"))
          .replace("{cap}", "$" + maxPer.toLocaleString("en-US"))}</p>
      </div>}
      {elig && <div className="camp84-elig">
        <p>{t("elig84")}</p>
        {elig98 && <>
          <p className={elig98.social ? "elig98-ok" : "elig98-no"}>{elig98.social ? "✓" : "○"} {t(elig98.social ? "eligSocialOk98" : "eligSocialNo98")}</p>
          <p className={elig98.payout ? "elig98-ok" : "elig98-no"}>{elig98.payout ? "✓" : "○"} {t(elig98.payout ? "eligPayOk98" : "eligPayNo98")}</p>
        </>}
        {!elig98?.social && <Link href="/dashboard/profile?focus=social">{t("eligSocial84")} →</Link>}
        {!elig98?.payout && <Link href="/dashboard/profile?focus=payout">{t("eligPayout84")} →</Link>}
        <small>{t("slotNote")}</small>
      </div>}
      {c.id.startsWith("demo") && <p style={{ fontSize: 12, color: "var(--gray)", margin: "8px 0 0", lineHeight: 1.55 }}>{t("sampleValues")}</p>}
      <div className="camp-cta72 camp84-cta">
        <Link href={`/campaigns/${c.id}`} className="btn btn-details72"><LineIcon name="eye" size={18} />{t("details50")}</Link>
        {applied
          ? <button type="button" className="btn camp84-applied" disabled><LineIcon name="check" size={18} />{t("applied84")}</button>
          : closed || slots === 0
            ? <button type="button" className="btn camp84-applied" disabled>{closed ? t("campaignClosed") : t("full84")}</button>
            : <Link href={`/campaigns/${c.id}`} className="btn btn-apply72"><LineIcon name="send" size={18} />{t("apply")}</Link>}
        {onSave && <button type="button" className="btn btn-ghost camp84-save" aria-pressed={!!saved} aria-label={saved ? t("savedCamp74") : t("saveCamp74")} onClick={onSave}><LineIcon name="heart" size={18} filled={!!saved} /></button>}
      </div>
    </article>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ maxWidth: 860, margin: "0 auto" }}>
      {items.map((f, i) => (
        <div key={f.q} className="faq-item">
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            {f.q}<span>{open === i ? "−" : "+"}</span>
          </button>
          {open === i && <div className="ans">{f.a}</div>}
        </div>
      ))}
    </div>
  );
}

export function PageHero({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="page-hero">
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
