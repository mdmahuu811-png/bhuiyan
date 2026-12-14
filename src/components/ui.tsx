"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { fmtViews, pricePerMillion } from "@/lib/data";
import { toast } from "@/components/widgets";
import { LANGS, Lang, useLang } from "@/lib/i18n";
import type { Creator, Campaign } from "@/lib/data";
import { isCampaignClosed } from "@/lib/routes";
import { MASCOT_POSE_THUMBS, MASCOT_POSE_WAVING } from "@/lib/mascot";
import { campaignStage } from "@/lib/lifecycle";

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

export function Header() {
  const { lang, setLang, t } = useLang();
  const { user, demo } = useAuth();
  const router = useRouter(); const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth > 1240) setOpen(false); };
    window.addEventListener("keydown", onKey); window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open]);
  async function logout() {
    try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); } catch {}
    toast(t("logout")); router.push("/");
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
    ["/hire-creator", t("navHire")],
    ["/get-sponsor", t("navSponsor")],
    ["/trust", t("navTrust")],
    ["/calculator", t("calculator") ?? "Calculator"],
    ["/blog", t("blog")],
  ];
  const links = [...primary, ...more];
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  return (
    <header className="hdr">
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
          <select className="lang" aria-label={t("langLabel")} value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}>
            {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          <Link href="/dashboard/iftopia" className="hdr-ifto" aria-label={`${t("mascotChat")}, AI`} onClick={(e)=>{e.preventDefault();window.dispatchEvent(new Event("bhuiyan:ifto-open"));}}><span className="hdr-ifto-logo"><img src={MASCOT_POSE_WAVING} alt="" width={34} height={34} /></span><b>{t("mascotChat")}</b><span className="hdr-ifto-end"><span className="ai-mark67" aria-hidden>✦</span><span className="ai-pill-menu hdr-ifto-ai">AI</span></span></Link>
          {user ? null : (<>
            <Link href={`/login${nextQ}`} className="btn btn-ghost">{t("login")}</Link>
            <Link href={`/signup${nextQ}`} className="btn btn-purple" style={{ padding: "12px 22px" }}>{t("getStarted")}</Link>
          </>)}
          <button className="burger" aria-label={t("menuLabel")} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>{open ? "✕" : "☰"}</button>
          {(user || demo) && <Link href="/dashboard/notifications" className={`hdr-bell${pathname === "/dashboard/notifications" ? " on" : ""}`} aria-current={pathname === "/dashboard/notifications" ? "page" : undefined} aria-label={t("notifications")} title={t("notifications")}><span aria-hidden>🔔</span></Link>}
        </div>
      </div>
      <nav id="site-menu" aria-label={t("menuLabel")} className={`mobile-nav ${open ? "open" : ""}`}>
        {links.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
        ))}
        {user ? (<>
          <Link href="/dashboard">{t("dashboard")} · {user.name}</Link>
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>{t("logout")}</a>
        </>) : (<>
          <Link href={`/login${nextQ}`}>{t("login")}</Link>
          <Link href={`/signup${nextQ}`} style={{ color: "var(--purple)" }}>{t("getStarted")}</Link>
        </>)}
        <select className="lang" aria-label={t("langLabel")} value={lang} style={{ alignSelf: "flex-start" }}
          onChange={(e) => setLang(e.target.value as Lang)}>
          {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </nav>
    </header>
  );
}

export function Footer() {
  const { t } = useLang();
  const cols: [string, [string, string][]][] = [
    [t("footMarket"), [["/creators", t("creators")], ["/campaigns", t("campaigns")], ["/categories", t("categories")], ["/pricing", t("pricing")]]],
    [t("footBrands"), [["/hire-creator", t("navHire")], ["/dashboard/create-campaign", t("campaigns")], ["/calculator", t("calculator")], ["/trust", t("navTrust")]]],
    [t("footCompany"), [["/help", t("help")], ["/blog", t("blog")], ["/terms", t("navTerms")], ["/privacy", t("navPrivacy")]]],
  ];
  const moreLinks: [string, string][] = [["/signup?role=creator", t("chipJoin")], ["/get-sponsor", t("navSponsor")], ["/about", t("about")], ["/contact", t("contact")], ["/report", t("report")], ["/refund-policy", t("refund")], ["/creator-rules", t("creatorRules")]];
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
          <span>Made in Bangladesh 🇧🇩</span>
        </div>
      </div>
    </footer>
  );
}

export function CreatorCard({ c }: { c: Creator }) {
  const { t } = useLang();
  const initials = c.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  const ppm = pricePerMillion(c);
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { setSaved((JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[]).includes(c.username ?? c.id)); } catch {} }, [c.id, c.username]);
  function toggleSave(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    const key = c.username ?? c.id;
    const cur = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[];
    const next = saved ? cur.filter((x) => x !== key) : [...cur, key];
    localStorage.setItem("bhuiyan-saved", JSON.stringify(next)); setSaved(!saved);
    toast(saved ? "Removed from saved creators" : "Saved creator ❤️");
  }
  return (
    <article className="card creator" style={{ position: "relative" }}>
      <Link href={`/${c.username ?? c.id}`} className="card-stretch" aria-label={`View ${c.name}`} />
      <button className="heart" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? t("unsaveCreator") : t("saveCreator")}>{saved ? "❤️" : "🤍"}</button>
      <div className="creator-cover"
        style={{ background: `linear-gradient(135deg,hsl(${c.hue},80%,42%),hsl(${(c.hue + 50) % 360},85%,58%))` }}>
        <div className="avatar" style={{ background: `hsl(${c.hue},70%,32%)` }}>{initials}</div>
      </div>
      <div className="creator-body">
        {c.id.startsWith("demo") && <span className="badge amber">◐ {t("sample")} {t("profile63")}</span>}
        <h3><Link href={`/${c.username ?? c.id}`}>{c.name}</Link>{c.verified && (c.id.startsWith("demo") ? <span className="badge gray" title="Sample profile — badge shown as preview only, not a real verification">◐ {t("sampleVerified")}</span> : <span className="verified" title="Verified creator">✔</span>)}</h3>
        <div className="meta"><span>🏷 {t(catKey63ui[c.category] ?? c.category)}</span><span>📍 {c.location}</span></div>
        <div className="plats">{c.platforms.map((p) => <span key={p} className="plat">{p}</span>)}</div>
        <div className="meta" title={t("metricsNote")}>
          <span>👥 <b style={{ color: "var(--ink)" }}>{c.followers}</b> {t("followersLbl")}</span>
          <span>⭐ {c.rating ? c.rating.toFixed(1) : t("new63")}{c.id.startsWith("demo") ? ` (${t("sample63")})` : ""} ({c.jobs} {c.jobs === 1 ? t("job63") : t("jobs63")})</span>{c.avgViews ? <span>▶ <b style={{ color: "var(--ink)" }}>{fmtViews(c.avgViews)}</b> {t("avgViewsLbl")}</span> : null}
        </div>
        <div className="creator-foot">
          <div className="price rate55">{ppm ? <><b>≈ ৳{ppm.toLocaleString("en-IN")}</b><span> {t("rate55")}</span><div style={{ fontSize: 13, color: "var(--gray)" }}>{t("from55")} ৳{c.fromPrice.toLocaleString("en-IN")}</div></> : <><span>{t("from55")} </span><b>৳{c.fromPrice.toLocaleString("en-IN")}</b></>}</div>
          <Link href={`/${c.username ?? c.id}`} className="btn btn-purple" style={{ padding: "9px 18px", fontSize: 14 }}>{t("viewHire")}</Link>
        </div>
      </div>
    </article>
  );
}

export function CampaignCard({ c }: { c: Campaign }) {
  const { t } = useLang();
  const pct = Math.min(100, Math.round((c.applied / Math.max(1, c.creatorsNeeded)) * 100));
  const closed = isCampaignClosed(c);
  return (
    <article className="card camp camp55" style={{ position: "relative" }}>
      <Link href={`/campaigns/${c.id}`} className="card-stretch" aria-label={`View campaign ${c.title}`} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className="chip">{t(catKey63ui[c.category] ?? c.category)}</span>{c.id.startsWith("demo") && <span className="badge amber">◐ {t("sample")} {t("campaign63")}</span>}
        {c.funded
          ? (c.id.startsWith("demo")
            ? <span className="chip" style={{ background: "#fffbeb", color: "#b45309" }}>◐ {t("sampleFunded")}</span>
            : <span className="chip" style={{ background: "#f0fdf4", color: "#15803d" }}>✔ {t("advanceHeld")}</span>)
          : <span className="chip" style={{ background: "#fffbeb", color: "#b45309" }}>{c.id.startsWith("demo") ? `◐ ${t("sampleFunding")}` : t("fundingProgress")}</span>}
        <span className="chip" style={{ background: "#f1f5f9", color: "#475569" }}>⏳ {c.deadline === "7 days left" ? t("daysLeft763") : c.deadline === "12 days left" ? t("daysLeft1263") : c.deadline === "20 days left" ? t("daysLeft2063") : c.deadline}</span>{closed && <span className="badge gray">⌛ {t("campaignClosed")}</span>}
        <span className="chip" style={{ background: "#fdf4ff", color: "#a21caf" }}>🎯 {t("checkEligibility")}</span>
        {campaignStage(c)==="closing" && <span className="badge amber">⏰ {t("stage_closing")}</span>}
      </div>
      <h3>{c.id === "demo-c1" ? t("camp1t63") : c.id === "demo-c2" ? t("camp2t63") : c.id === "demo-c3" ? t("camp3t63") : c.title}</h3>
      <p style={{ margin: "0 0 8px", fontWeight: 700, color: "var(--ink)" }}>🏢 {c.brand}{c.platform ? ` · ${c.platform}` : ""}</p>
      <p>{c.id === "demo-c1" ? t("camp1d63") : c.id === "demo-c2" ? t("camp2d63") : c.id === "demo-c3" ? t("camp3d63") : c.desc}</p>
      <div className="camp-stats">
        <div><b>৳{c.budget.toLocaleString("en-IN")}</b><span>{t("budget63")}</span></div>
        <div><b>{c.creatorsNeeded}</b><span>{c.creatorsNeeded === 1 ? t("creatorNeeded63") : t("creatorsNeeded63")}</span></div>
        <div><b>৳{Math.round(c.budget / Math.max(1, c.creatorsNeeded)).toLocaleString("en-IN")}</b><span title="Budget per creator (before any agreed split)">{t("perCreator55")}</span></div>
        <div><b>{Math.max(0, c.creatorsNeeded - c.applied)}</b><span>{t("slots55")} · {c.applied} {t("applied63")}</span></div>
      </div>
      <div className="progress"><i style={{ width: `${pct}%` }} /></div>
      {c.id.startsWith("demo") && <p style={{ fontSize: 12, color: "var(--gray)", margin: "8px 0 0", lineHeight: 1.55 }}>◐ {t("sampleValues")}</p>}
      <Link href={`/campaigns/${c.id}`} className="btn btn-lime" style={{ width: "100%" }}>{closed ? t("campaignClosed") : t("viewApply")}</Link>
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
