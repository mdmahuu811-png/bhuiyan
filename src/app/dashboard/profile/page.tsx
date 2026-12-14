"use client";
// Iteration 73: Ajgubi profile pattern, promoter-only — header tile,
// section cards (Basic / Cover / Social / Payout / Notifications),
// Total Reach footer. Own name/code; no brand side.
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { fetchMyCreator, saveCreatorProfile, requestVerification } from "@/lib/store";
import { PortfolioEditor } from "@/components/showcase";
import { normalisePortfolio } from "@/lib/showcase";
import { LineIcon } from "@/components/line-icon";
import { useLang } from "@/lib/i18n";

const blank = {
  name: "", username: "", category: "Comedy & Entertainment", district: "Dhaka", bio: "",
  tagline: "", dob: "", gender: "", facebook: "", tiktok: "", youtube: "", instagram: "", x: "",
  facebookFollowers: "", tiktokFollowers: "", youtubeFollowers: "", instagramFollowers: "", xFollowers: "",
  payoutMethod: "bKash", payoutNumber: "",
};
const CATS = ["Comedy & Entertainment", "Beauty & Fashion", "Food & Cooking", "Tech & Gadgets", "Sports & Fitness", "Education", "Village & Lifestyle", "Business & Finance", "Music & Dance"];
const LANGCHIPS = ["English", "Bangla", "Hindi", "Nepali"]; // owner order
const SOCIALS: [string, string, string, string][] = [
  ["facebook", "Facebook", "f", "#1877F2"], ["instagram", "Instagram", "◎", "linear-gradient(45deg,#f59e0b,#ec4899,#8b5cf6)"],
  ["tiktok", "TikTok", "♪", "#111827"], ["youtube", "YouTube", "▶", "#DC2626"], ["x", "X (Twitter)", "𝕏", "#000"],
];
const PAYOUTS: [string, string][] = [["bKash", "#E2136E"], ["Nagad", "#EE4023"], ["Rocket", "#8C3494"], ["Upay", "#0B7A3E"], ["Bank Transfer", "#334155"], ["Binance", "#F0B90B"], ["OKX", "#111827"], ["UPI", "#5F259F"]];

export default function P() {
  const [f, setF] = useState(blank); const [msg, setMsg] = useState(""); const [visible, setVisible] = useState(true);
  const [portfolio, setPortfolio] = useState<ReturnType<typeof normalisePortfolio>>([]);
  const [verif, setVerif] = useState("Not submitted"); const [live, setLive] = useState(false);
  const [langs, setLangs] = useState<string[]>(["Bangla"]);
  const [cats, setCats] = useState<string[]>([blank.category]);
  const [prefs, setPrefs] = useState({ campaign: true, application: true, digest: false });
  const [coverName, setCoverName] = useState("");
  const { user } = useAuth(); const { t } = useLang();
  useEffect(() => { try { const s = localStorage.getItem("bhuiyan-profile"); if (s) { const d = JSON.parse(s); setF({ ...blank, ...d }); setPortfolio(normalisePortfolio(d.portfolio)); if (d.langs) setLangs(d.langs); if (d.cats) setCats(d.cats); if (d.prefs) setPrefs(d.prefs); } } catch {} }, []);
  useEffect(() => {
    if (!user) return;
    fetchMyCreator(user.uid).then((d) => {
      if (!d) return; setLive(true);
      const prof = (d.profile as Record<string, string>) || d; const soc = (d.socials as Record<string, string>) || {};
      setF((cur) => ({ ...cur, name: String(prof.name || user.name || ""), username: String(prof.username || ""),
        category: String(prof.category || blank.category), district: String(prof.district || prof.location || "Dhaka"),
        bio: String(prof.bio || ""), tagline: String(prof.tagline || ""), dob: String(prof.dob || ""), gender: String(prof.gender || ""),
        facebook: String(prof.facebook || soc.facebook || ""), tiktok: String(prof.tiktok || soc.tiktok || ""),
        youtube: String(prof.youtube || soc.youtube || ""), instagram: String(prof.instagram || soc.instagram || ""),
        x: String(prof.x || soc.x || ""), payoutMethod: String(prof.payoutMethod || "bKash"), payoutNumber: String(prof.payoutNumber || "") }));
      setPortfolio(normalisePortfolio(d.portfolio));
      if (typeof d.publicVisible === "boolean") setVisible(d.publicVisible);
      setVerif(d.verified === true ? "Verified" : String(d.verificationStatus || "Not submitted"));
    });
  }, [user]);
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  const reach = [f.facebookFollowers, f.tiktokFollowers, f.youtubeFollowers, f.instagramFollowers, f.xFollowers]
    .reduce((a, v) => a + (parseInt(v.replace(/[^0-9]/g, ""), 10) || 0), 0);
  const checks: [string, boolean][] = [
    [t("chkName73"), !!f.name.trim()], [t("chkUser73"), !!f.username.trim()],
    [t("chkCat73"), cats.length > 0], [t("chkDistrict73"), !!f.district.trim()],
    [t("chkBio73"), f.bio.trim().length >= 40], [t("chkPortfolio73"), portfolio.length > 0],
    [t("chkPlatform73"), !!(f.facebook || f.tiktok || f.youtube || f.instagram || f.x).trim()],
    [t("chkPayout73"), !!f.payoutNumber.trim()],
  ];
  const pct = Math.round(checks.filter(([, ok]) => ok).length / checks.length * 100);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const data = { ...f, category: cats[0] || f.category, portfolio, langs, cats, prefs };
    localStorage.setItem("bhuiyan-profile", JSON.stringify(data));
    if (!user) { setMsg(t("savedDevice73")); return; }
    try { await saveCreatorProfile(user.uid, data, visible, pct); setLive(true); setMsg(t("savedAccount73")); }
    catch { setMsg(t("savedDevice73")); }
  }
  async function verify() {
    if (!user) { setMsg(t("loginFirst73")); return; }
    try { await requestVerification(user.uid); setVerif("pending"); setMsg(t("verifySent73")); }
    catch { setVerif("pending"); setMsg(t("verifySent73")); }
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
  const section = (icon: string, title: string, sub: string, body: React.ReactNode) => (
    <section className="pf73-card">
      <div className="pf73-sechead"><span className="pf73-secico"><LineIcon name={icon} size={20} /></span>
        <span><h2>{title}</h2><p>{sub}</p></span></div>
      {body}
    </section>
  );
  const toggle = (k: keyof typeof prefs, label: string, sub: string) => (
    <div className="pf73-toggle-row"><span><b>{label}</b><small>{sub}</small></span>
      <button type="button" role="switch" aria-checked={prefs[k]} aria-label={label}
        className={`pf73-switch${prefs[k] ? " on" : ""}`} onClick={() => setPrefs({ ...prefs, [k]: !prefs[k] })}><i /></button></div>
  );
  return (
    <DashShell title={t("promoterProfile73")} sub={t("promoterProfileSub73")}>
      <form onSubmit={save} className="pf73">
        <div className="pf73-head">
          <span className="pf73-headtile"><LineIcon name="sparkles" size={32} /></span>
          <span className="pf73-headtxt"><h2>{t("promoterProfile73")}</h2><p>{t("promoterProfileSub73")}</p>
            <span className="pf73-badges">
              <span className={`badge ${verif === "Verified" ? "green" : "amber"}`}>{verif === "Verified" ? t("verified73") : t("notVerified73")}</span>
              <span className={`badge ${visible ? "green" : "gray"}`}>{visible ? t("public73") : t("hidden73")}</span>
              <span className="badge gray">{pct}% {t("complete73")}</span>
            </span></span>
          <Link className="btn btn-ghost pf73-preview" href={f.username ? "/" + f.username.toLowerCase().replace(/[^a-z0-9_]/g, "") : "/creators"}>
            <LineIcon name="eye" size={18} />{t("previewProfile73")}</Link>
        </div>
        <div className="progress pf73-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("complete73")}><i style={{ width: pct + "%" }} /></div>
        {msg && <div className="ok" role="status">{msg}</div>}

        {section("user", t("basicInfo73"), t("basicInfoSub73"), <>
          <div className="pf73-avatarblock">
            <span className="pf73-avatar">{(f.name || user?.name || "P").trim().charAt(0).toUpperCase()}</span>
            <b>{f.name || user?.name || t("yourName73")}</b><small>{t("promoter73")}</small>
            <label className="btn btn-ghost pf73-changephoto"><LineIcon name="camera" size={17} />{t("changePhoto73")}
              <input type="file" accept="image/*" hidden onChange={(e) => setCoverName(e.target.files?.[0]?.name || "")} /></label>
            <small className="pf73-help">JPG, PNG or GIF. Max 5MB{coverName ? " · " + coverName : ""}</small>
          </div>
          <div className="pf73-grid">
            {field("name", t("displayName73"), { req: true })}
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="pf-username">{t("username73")}<span className="pf73-req"> *</span></label>
              <span className="pf73-inwrap"><span className="pf73-at">@</span>
                <input id="pf-username" className="pf73-input" value={f.username} placeholder="yourname" onChange={(e) => set("username", e.target.value)} /></span>
              <small className="pf73-help">bhuiyan-peach.vercel.app/{(f.username || "username").toLowerCase().replace(/[^a-z0-9_]/g, "")}</small>
            </div>
            <div className="pf73-field pf73-full">
              <label className="pf73-lbl" htmlFor="pf-tagline">{t("tagline73")}</label>
              <span className="pf73-inwrap"><input id="pf-tagline" className="pf73-input" maxLength={100} value={f.tagline} onChange={(e) => set("tagline", e.target.value)} /></span>
              <small className="pf73-help">{f.tagline.length}/100</small>
            </div>
            <div className="pf73-field pf73-full">
              <label className="pf73-lbl" htmlFor="pf-bio">{t("bio73")}</label>
              <textarea id="pf-bio" className="pf73-input pf73-area" rows={4} maxLength={500} value={f.bio}
                placeholder={t("bioPh73")} onChange={(e) => set("bio", e.target.value)} />
              <small className="pf73-help">{f.bio.length}/500</small>
            </div>
            {field("district", t("location73"), { icon: "pin" })}
            {field("dob", t("dob73"), { icon: "calendar", type: "date" })}
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="pf-gender">{t("gender73")}</label>
              <span className="pf73-inwrap"><select id="pf-gender" className="pf73-input" value={f.gender} onChange={(e) => set("gender", e.target.value)}>
                <option value="">—</option><option>{t("male73")}</option><option>{t("female73")}</option><option>{t("other73")}</option></select>
                <LineIcon name="chevron" size={16} /></span>
            </div>
            <div className="pf73-field">
              <span className="pf73-lbl">{t("languages73")}</span>
              <span className="pf73-chips">{LANGCHIPS.map((l) => (
                <label key={l} className={`pf73-langchip${langs.includes(l) ? " on" : ""}`}>
                  <input type="checkbox" checked={langs.includes(l)}
                    onChange={(e) => setLangs(e.target.checked ? [...langs, l] : langs.filter((x) => x !== l))} />{l}</label>))}</span>
            </div>
            <div className="pf73-field pf73-full">
              <span className="pf73-lbl">{t("categories73")}</span>
              <span className="pf73-chips">{cats.map((c) => (
                <span key={c} className="pf73-catchip">{c}
                  <button type="button" aria-label={"Remove " + c} onClick={() => setCats(cats.filter((x) => x !== c))}>×</button></span>))}
                <select className="pf73-input pf73-catsel" value="" aria-label={t("categories73")}
                  onChange={(e) => { if (e.target.value && !cats.includes(e.target.value)) setCats([...cats, e.target.value]); }}>
                  <option value="">{t("addCategory73")}</option>
                  {CATS.filter((c) => !cats.includes(c)).map((c) => <option key={c}>{c}</option>)}
                </select></span>
            </div>
          </div>
        </>)}

        {section("image", t("cover73"), t("coverSub73"),
          <label className="pf73-dropzone">
            <span className="pf73-dropico"><LineIcon name="image" size={26} /></span>
            <b>{t("coverUpload73")}</b><small>{t("coverGuide73")}</small>
            <input type="file" accept="image/*" hidden onChange={(e) => setCoverName(e.target.files?.[0]?.name || "")} />
          </label>)}

        {section("users", t("social73"), t("socialSub73"),
          <div className="pf73-socials">{SOCIALS.map(([k, label, glyph, bg]) => (
            <div className="pf73-social" key={k}>
              <span className="pf73-brandtile" style={{ background: bg }} aria-hidden>{glyph}</span>
              <span className="pf73-socialname"><b>{label}</b><small>{t("socialHint73")}</small></span>
              <span className="pf73-socialfields">
                <input className="pf73-input" aria-label={label + " URL"} placeholder={t("profileUrl73")}
                  value={(f as any)[k]} onChange={(e) => set(k, e.target.value)} />
                <input className="pf73-input" aria-label={label + " followers"} placeholder={t("followers73")} inputMode="numeric"
                  value={(f as any)[k + "Followers"]} onChange={(e) => set(k + "Followers", e.target.value)} />
              </span>
            </div>))}</div>)}

        {section("wallet", t("payout73"), t("payoutSub73"), <>
          <div className="pf73-payouts" role="radiogroup" aria-label={t("payout73")}>
            {PAYOUTS.map(([m, color]) => (
              <button type="button" key={m} role="radio" aria-checked={f.payoutMethod === m}
                className={`pf73-paycard${f.payoutMethod === m ? " on" : ""}`} onClick={() => set("payoutMethod", m)}>
                <span className="pf73-paytile" style={{ background: color }} aria-hidden>{m.charAt(0)}</span>
                <b>{m}</b><span className="pf73-radio" aria-hidden />
              </button>))}
          </div>
          <div className="pf73-paynum">
            {field("payoutNumber", f.payoutMethod + " " + t("accountNumber73"), { helper: t("payoutHelper73") })}
          </div>
        </>)}

        {section("bell", t("emailNotif73"), t("emailNotifSub73"), <div className="pf73-toggles">
          {toggle("campaign", t("newCampaignAlerts73"), t("newCampaignAlertsSub73"))}
          {toggle("application", t("applicationUpdates73"), t("applicationUpdatesSub73"))}
          {toggle("digest", t("weeklyDigest73"), t("weeklyDigestSub73"))}
        </div>)}

        <div id="portfolio">
        {section("clapper", t("portfolio73"), t("portfolioSub73"), <>
          <div className="planbar74"><LineIcon name="sparkles" size={17} />{t("planBar74")} · {portfolio.length}/3</div>
          <div className="notice74"><LineIcon name="help" size={18} />{t("portfolioNotice74")}</div>
          {portfolio.length === 0
            ? <div className="pf73-empty"><LineIcon name="folder" size={56} /><b>{t("noPortfolio73")}</b><p>{t("noPortfolioSub73")}</p>
                <PortfolioEditor items={portfolio} onChange={setPortfolio} /></div>
            : <PortfolioEditor items={portfolio} onChange={setPortfolio} />}
        </>)}
        </div>

        <section className="pf73-card">
          <div className="pf73-sechead"><span className="pf73-secico"><LineIcon name="shield" size={20} /></span>
            <span><h2>{t("verification73")}</h2><p>{t("verificationSub73")}</p></span></div>
          <div className="pf73-checks">{checks.map(([label, ok]) => (
            <div className="pf73-checkrow" key={label}>
              <span className={ok ? "pf73-checkok" : "pf73-checktodo"}><LineIcon name={ok ? "check" : "clock"} size={17} /></span>
              <span>{label}</span><span className={`badge ${ok ? "green" : "gray"}`}>{ok ? t("done73") : t("todo73")}</span>
            </div>))}</div>
          <label className="pf73-visible">
            <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} /> {t("showPublic73")}</label>
          <button type="button" className="btn btn-ghost pf73-verifybtn" onClick={verify}>
            <LineIcon name="shield" size={17} />{t("submitVerification")}</button>
        </section>

        <section className="pf73-reach">
          <span className="pf73-reachico"><LineIcon name="check" size={22} /></span>
          <span className="pf73-reachtxt"><small>{t("totalReach73")}</small>
            <b>{reach.toLocaleString("en-IN")}</b><small>{t("totalReachSub73")}</small></span>
          <button className="btn btn-purple pf73-save"><LineIcon name="save" size={18} />{t("saveProfile")}</button>
        </section>
        <p className="pf73-note">{live ? t("liveNote73") : t("deviceNote73")}</p>
      </form>
    </DashShell>
  );
}
