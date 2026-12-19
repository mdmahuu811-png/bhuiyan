"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, clearDeviceAccountState } from "@/lib/auth";
import { destLabel257, destNotice257 } from "@/lib/dest257"; // i274 guard destination labels
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";
import { isDemoBlockedAction } from "@/lib/control";
import { LineIcon } from "@/components/line-icon";
import { Skeleton76 } from "@/components/inner76";
import { MASCOT_FINAL178, IFTO179_WORDMARK } from "@/lib/mascot-url224"; // i339 center label = top logo wordmark
import { demoOrders } from "@/lib/data"; // i131 badge counts; i332 action-needed only
import { profileKey150 } from "@/lib/wallet150"; // i156 saved profile name
import { MascotVideo300, lowData399 } from "@/components/mascot-video300"; // i356 center = splash mascot live
function CenterMascot356(){ const path356=usePathname(); const [src,setSrc]=useState<string|undefined>(undefined); const [reduce,setReduce]=useState(false); useEffect(()=>{ setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches); if(path356==="/dashboard/iftopia"||lowData399()||window.innerWidth>900) return; let live=true; const t356=setTimeout(()=>{ import("@/lib/mascot-video216").then(m=>{if(live)setSrc(m.IFTO179_VIDEO)}).catch(()=>{}); },1200); return ()=>{live=false;clearTimeout(t356);}; },[path356]); return (reduce||path356==="/dashboard/iftopia") ? <img src={MASCOT_FINAL178} alt="" width={48} height={48} /> : <MascotVideo300 className="tab356-live" src={src} poster={MASCOT_FINAL178} width={48} height={48} />; } // i360 two splash videos at once blanked mobile chat

type Item = [string, string, string];
// Iteration 71: Ajgubi-style monochrome outline icons (no emoji, no box).
const ICON71: Record<string, React.ReactNode> = {
  home: <><path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></>,
  box: <><path d="M21 8.2 12 3 3 8.2v7.6L12 21l9-5.2Z"/><path d="m3.3 8.3 8.7 5 8.7-5"/><path d="M12 13.3V21"/></>,
  receipt: <><path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21Z"/><path d="M9 8h6M9 12h6"/></>,
  clapper: <><rect x="3" y="9" width="18" height="11" rx="2"/><path d="m3.5 9 1.6-5h15L21.5 9"/><path d="m8 4.2-1.8 4.8M13.5 4.2l-1.8 4.8M19 4.2l-1.8 4.8"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.8-4.8"/></>,
  send: <><path d="M21 3 10.2 13.8"/><path d="M21 3 14.5 21l-4.3-7.2L3 9.5Z"/></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></>,
  wallet: <><path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><path d="M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z"/><circle cx="16.5" cy="15" r="1" fill="currentColor" stroke="none"/></>,
  calc: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></>,
  sparkles: <><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8Z"/></>,
  headset: <><path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/><path d="M19 20a3 3 0 0 1-3 2h-2"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></>,
  gear: <><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/><circle cx="12" cy="12" r="3"/></>,
  shield: <><path d="M12 3 5 5.8v5.4c0 4.6 3 7.7 7 9.8 4-2.1 7-5.2 7-9.8V5.8Z"/><path d="m9 11.8 2.2 2.2L15.5 9.7"/></>,
  megaphone: <><path d="m3 11 14-5v12L3 13Z"/><path d="M7 13.5V19a1.5 1.5 0 0 0 3 0v-4.2"/></>,
  briefcase: <><rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/><path d="M3 13h18"/></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
  bag: <><path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></>,
  logout: <><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="m10 8-4 4 4 4M6 12h11"/></>,
};
// i156: one initials rule everywhere (first letters of first two words).
export function initials156(name?: string | null, fallback = "P"): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  return parts.slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();
}
function SideIcon71({ name }: { name: string }) {
  return <svg className="side-icon71" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{ICON71[name] || ICON71.home}</svg>;
}

export function DashShell({ title, sub, actions, headCls, children }: { title: string; sub?: string; actions?: React.ReactNode; headCls?: string; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  const { user, role, loading, demo, setDemo } = useAuth();
  const { t, lang } = useLang();
  const [full274, setFull274] = useState(path); const [note398, setNote398] = useState(""); // i274 deep-link query (tab, payout, edit) survives the guard
  useEffect(() => { setFull274(window.location.pathname + window.location.search); }, [path]);
    useEffect(() => {
    if (!loading && !user && !demo) router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`); // i274 next keeps query, not path only
  }, [loading, user, demo, path, router]);
  // Sandbox gate: in demo preview, block write actions that imply a
  // real session. Navigation and device-only previews stay available.
  useEffect(() => {
    if (!demo || user) return;
    const handler = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest("button");
      if (btn && isDemoBlockedAction(btn.textContent || "")) {
        e.preventDefault(); e.stopPropagation(); setNote398(t("sandboxBlocked")); window.scrollTo({top:0,behavior:"smooth"}); // i398 demo block was silent toast
      }
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, [demo, user, t]);
  async function logout() {
    if (demo && !user) { setDemo(false); toast(t("exitDemo")); router.push("/"); return; }
    try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); }
    catch { setNote398(t("loadErr98")); return; } // i398 inline, toast no-op
    clearDeviceAccountState(user?.uid); // i311 central device clear
    setDemo(false); toast(t("logout")); router.push("/");
  }
  // i103 owner video: mobile left drawer (Ajgubi pattern), burger in
  // the top bar opens it; backdrop tap / X / Escape / route closes.
  const [drawer103, setDrawer103] = useState(false);
  // i143 ROOT FIX: pct hooks must run before loading/login early returns;
  // hooks after a conditional return crash every dashboard page when
  // auth loading flips (Rendered more hooks than previous render).
  const [pct141,setPct141]=useState(0);
  // i158: sidebar % computed from the SAME saved profile + auth-name
  // fallback Profile page uses, so menu and page can never disagree
  // (was: absent pct key = 0% while page showed 20% for the name).
  useEffect(()=>{const read141=()=>{try{const d=JSON.parse(localStorage.getItem(profileKey150(user?.uid||null))||"null")||{};
    const nm=(typeof d.name==="string"&&d.name.trim())||(user?.name&&user.name!==user.email&&user.name!=="Member"?user.name:"");
    const cats=Array.isArray(d.categories)?d.categories:Array.isArray(d.cats)?d.cats:[];
    const chans=d.channels||{};const chanOk=["facebook","tiktok","youtube"].some(k=>{const u=String(chans[k]?.url||d[k]||"");return /(facebook\.com|fb\.com|tiktok\.com|youtube\.com|youtu\.be)\//.test(u);});
    const langs=Array.isArray(d.contentLanguages)?d.contentLanguages:[];
    const checks=[!!nm,cats.length>0,String(d.bio||"").trim().length>=40,chanOk,langs.length>0];
    setPct141(Math.round(checks.filter(Boolean).length/checks.length*100));}catch{}};read141();window.addEventListener("bhuiyan:profile-pct",read141);window.addEventListener("focus",read141);return()=>{window.removeEventListener("bhuiyan:profile-pct",read141);window.removeEventListener("focus",read141);};},[user?.uid,user?.name,user?.email]);
  // i156: sidebar/drawer show the SAVED profile name, auth name is fallback.
  const [savedName156,setSavedName156]=useState("");
  useEffect(()=>{const read156=()=>{try{const p=JSON.parse(localStorage.getItem(profileKey150(user?.uid||null))||"null");setSavedName156(typeof p?.name==="string"?p.name.trim():"");}catch{setSavedName156("");}};read156();window.addEventListener("focus",read156);window.addEventListener("storage",read156);window.addEventListener("bhuiyan:profile-pct",read156);return()=>{window.removeEventListener("focus",read156);window.removeEventListener("storage",read156);window.removeEventListener("bhuiyan:profile-pct",read156);};},[user?.uid]);
  useEffect(() => { setDrawer103(false); }, [path]);
  useEffect(() => {
    const open103 = () => setDrawer103(true);
    window.addEventListener("bhuiyan:drawer103", open103);
    return () => window.removeEventListener("bhuiyan:drawer103", open103);
  }, []);
  const drawerX105 = useRef<HTMLButtonElement>(null); const lastFocus105 = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!drawer103) return;
    lastFocus105.current = document.activeElement as HTMLElement | null;
    const ft105 = setTimeout(() => drawerX105.current?.focus(), 60); // i105 drawer focus lands on close, returns on close
    return () => { clearTimeout(ft105); lastFocus105.current?.focus?.(); };
  }, [drawer103]);
  useEffect(() => {
    if (!drawer103) return;
    const prev103 = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // drawer103 scroll lock, no page drift behind
const key103 = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer103(false);
      if (e.key === "Tab") { const els106 = Array.from(document.querySelectorAll<HTMLElement>("#dash-drawer103 a[href], #dash-drawer103 button:not([disabled])")); if (!els106.length) return; const first106 = els106[0], last106 = els106[els106.length - 1]; // i106 drawer Tab focus trap
        if (e.shiftKey && document.activeElement === first106) { e.preventDefault(); last106.focus(); }
        else if (!e.shiftKey && document.activeElement === last106) { e.preventDefault(); first106.focus(); } } };
    window.addEventListener("keydown", key103);
    return () => { document.body.style.overflow = prev103; window.removeEventListener("keydown", key103); };
  }, [drawer103]);
  const L274 = { en: { loading: "Loading", gate: "This part of Iftopia is for signed-in promoters. Log in or create a free promoter account and you will come straight back here." }, bn: { loading: "লোড হচ্ছে", gate: "Iftopia-র এই অংশ sign-in করা promoter-দের জন্য। লগইন করুন বা ফ্রি promoter অ্যাকাউন্ট তৈরি করুন — সরাসরি এখানেই ফিরে আসবেন।" }, hi: { loading: "लोड हो रहा है", gate: "Iftopia का यह भाग sign-in किए promoters के लिए है। लॉग इन करें या मुफ़्त promoter खाता बनाएँ — सीधे यहीं वापस आएँगे।" }, ne: { loading: "लोड हुँदैछ", gate: "Iftopia को यो भाग sign-in गरेका promoters का लागि हो। लग इन गर्नुहोस् वा निःशुल्क promoter खाता बनाउनुहोस् — सिधै यहीँ फर्किनुहुनेछ।" } }[lang] || { loading: "Loading", gate: "This part of Iftopia is for signed-in promoters. Log in or create a free promoter account and you will come straight back here." };
  if (loading) return <div className="wrap" style={{ padding: 60 }} role="status" aria-busy="true" aria-label={`${L274.loading} ${destLabel257(full274, lang)}`}><Skeleton76 rows={3} /><p style={{ color: "var(--gray)" }}>{L274.loading} {destLabel257(full274, lang)}…</p></div>; // i274 skeleton named by destination, announced once
  if (!user && !demo) return (
    <div className="wrap empty"><div className="big big72"><LineIcon name="shield" size={34} /></div><h1>{destNotice257(full274, lang, "login")}</h1>
      <p>{L274.gate}</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link className="btn btn-purple" href={`/login?next=${encodeURIComponent(full274)}`}>{t("login")}</Link>
        <Link className="btn btn-ghost" href={`/signup?next=${encodeURIComponent(full274)}`}>{t("getStarted")}</Link>
      </div></div>
  );
  // Iteration 77 (owner final): Ajgubi separate sections/items.
  // Overview top; WORK / GROWTH / ACCOUNT groups. No HIRE, no
  // Messages, no Custom Requests (owner removed both 20:37).
  type SideItem=[string,string,string,string[]];
  // i131 owner lock: WORK / MONEY / ACCOUNT; Profile via user card.
  const badgeKey314: Record<string,string> = { tabMyWork332: "myWork332" }; // i332 merged badge
  // i328: profile/settings/notifications/support/admin show no tab active; burger drawer carries them (More relocated, no dead end)
  const badge131: Record<string,string> = demo && !user ? {
    // i332 badge counts action-needed only (proof due / revision / dispute), never pending applications
    myWork332: String(demoOrders.filter((o)=>["In progress","Revision requested","Disputed","Dispute"].includes(o.status)).length),
    payment333: "$88",
  } : {}; // i141 badge never demo counts for real user
  // i334 owner: no WORK/MONEY/ACCOUNT headings, one flat list
  const groups: [string|null, SideItem[]][] = [
    [null, [
      ["search","browseCampaigns","/dashboard/campaigns",["/dashboard/campaigns","/campaigns","/dashboard/saved"]],
      ["briefcase","myWork332","/dashboard/my-work",["/dashboard/my-work","/dashboard/applications","/dashboard/orders"]],
      ["wallet","payment333","/dashboard/payment",["/dashboard/payment","/dashboard/earnings","/dashboard/wallet"]],
      ["sparkles","ifto82","/dashboard/iftopia",["/dashboard/iftopia"]],
      ["gear","settings","/dashboard/settings",["/dashboard/settings"]],
      ...(role==="admin" ? [["shield","adminVerification","/dashboard/admin",["/dashboard/admin"]] as SideItem] : []),
    ]],
  ];
  const isOn = (href: string, match: string[]) =>
    href === "/dashboard" ? path === "/dashboard" : match.some((m) => path === m || path.startsWith(m + "/"));
  return (
    <div className="dash">
      <aside className="side" aria-label="Dashboard">
        <Link href="/dashboard/profile" className="side-user side-user131" aria-label={t("viewProfile131")}><span className="side-avatar">{initials156(savedName156 || user?.name, "D")}<i aria-hidden /></span><span className="side-user133-txt"><b>{savedName156 || user?.name || "Demo"}</b><small>{role === "admin" ? "Admin" : "Promoter"}</small><span className="side-prog133" role="progressbar" aria-valuenow={pct141} aria-valuemin={0} aria-valuemax={100} aria-label={`Profile ${pct141}%`}><i style={{ width: pct141 + "%" }} /></span></span><span className="side-pct133">{pct141}%</span><span className="side-chev131" aria-hidden>›</span></Link>
        <nav className="side-nav77">
        {groups.map(([g, items]) => (
          <div key={g || "top"} className="side-group77">
            {g && <h5>{t(g)}</h5>}
            {items.map(([icon, label, href, match]) => (
              label === "ifto82"
                ? <Link key={label} href="/dashboard/iftopia" className={isOn(href, match) ? "on" : ""} aria-current={isOn(href, match) ? "page" : undefined}><img className="side-ifto82" src={MASCOT_FINAL178} alt="" width={32} height={32} />{t(label)}<span className="ai-pill56 side-ifto82-ai" aria-hidden>AI</span></Link>
                : <Link key={label} href={href} className={isOn(href, match) ? "on" : ""} aria-current={isOn(href, match) ? "page" : undefined}><SideIcon71 name={icon} />{t(label)}{badge131[label] && badge131[label]!=="0" ? <span className="side-badge131">{badge131[label]}</span> : null}</Link>
            ))}
          </div>
        ))}
        </nav>
        <div className="side-signout"><button type="button" onClick={() => logout()}><SideIcon71 name="logout" />{demo && !user ? t("exitDemo") : t("logout")}</button></div>{/* i317 real button, no dead # link */}
      </aside>
      {drawer103 && <div className="drawer103-back" onClick={() => setDrawer103(false)} aria-hidden="true" />}
      <aside id="dash-drawer103" role="dialog" aria-modal="true" className={`drawer103 drawer116${drawer103 ? " open" : ""}`} aria-label={t("drawer105")} aria-hidden={!drawer103} {...(!drawer103 ? { inert: true } : {})}>{/* i116: stray // text removed, was visible in drawer; i104 inert kept */}
        <div className="drawer103-top">
          <Link href="/dashboard/profile" onClick={()=>setDrawer103(false)} className="side-user drawer103-user side-user131" aria-label={t("viewProfile131")}><span className="side-avatar">{initials156(savedName156 || user?.name, "D")}<i aria-hidden /></span><span className="side-user133-txt"><b>{savedName156 || user?.name || "Demo"}</b><small>{role === "admin" ? "Admin" : "Promoter"}</small><span className="side-prog133" role="progressbar" aria-valuenow={pct141} aria-valuemin={0} aria-valuemax={100} aria-label={`Profile ${pct141}%`}><i style={{ width: pct141 + "%" }} /></span></span><span className="side-pct133">{pct141}%</span><span className="side-chev131" aria-hidden>›</span></Link>
          <button ref={drawerX105} type="button" className="drawer103-x" aria-label={t("close103")} onClick={() => setDrawer103(false)}>✕</button>
        </div>
        <nav className="side-nav77 drawer103-nav">
        {groups.map(([g, items]) => (
          <div key={g || "top"} className="side-group77">
            {g && <h5>{t(g)}</h5>}
            {items.map(([icon, label, href, match]) => (
              label === "ifto82"
                ? <Link key={label} href="/dashboard/iftopia" className={isOn(href, match) ? "on" : ""} onClick={() => setDrawer103(false)} aria-current={isOn(href, match) ? "page" : undefined}><img className="side-ifto82" src={MASCOT_FINAL178} alt="" width={32} height={32} />{t(label)}<span className="ai-pill56 side-ifto82-ai" aria-hidden>AI</span></Link>
                : <Link key={label} href={href} className={isOn(href, match) ? "on" : ""} aria-current={isOn(href, match) ? "page" : undefined} onClick={() => setDrawer103(false)}><SideIcon71 name={icon} />{t(label)}{badge131[label] && badge131[label]!=="0" ? <span className="side-badge131">{badge131[label]}</span> : null}</Link>
            ))}
          </div>
        ))}
        </nav>
        <div className="drawer103-foot">
          <button type="button" onClick={() => { setDrawer103(false); window.dispatchEvent(new Event("bhuiyan:help103")); }}><SideIcon71 name="headset" />{t("getHelp76")}</button>
          <button type="button" onClick={() => { setDrawer103(false); logout(); }}><SideIcon71 name="logout" />{demo && !user ? t("exitDemo") : t("logout")}</button>
        </div>
      </aside>
      <nav className="tab307 tab328" aria-label="App">
        {/* i339 owner taskbar: Browse / MyWork / Iftopia (center
            raised mascot circle, wordmark label only, no "AI") /
            Payment / Settings. Profile/notifications/support/admin
            stay reachable via topbar burger drawer + sidebar. */}
        {([["search","tabBrowse314","/dashboard/campaigns",["/dashboard/campaigns","/campaigns"]],["briefcase","tabMyWork332","/dashboard/my-work",["/dashboard/my-work","/dashboard/applications","/dashboard/orders"]]] as [string,string,string,string[]][]).map(([icon,label,href,match])=>{ const on314=isOn(href,match); const n314=badge131[badgeKey314[label]||label]; return (
          <Link key={label} href={href} className={on314?"on":""} aria-current={on314?"page":undefined} aria-label={n314&&n314!=="0"?`${t(label)} (${n314})`:undefined}
            onClick={(e)=>{ try{navigator.vibrate?.(10)}catch{} if(on314){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});} }}>
            <span className="tab328-ico"><SideIcon71 name={icon}/></span><span>{t(label)}</span>{n314&&n314!=="0"?<i className="tab314-badge" aria-hidden>{n314}</i>:null}</Link>); })}
        <Link href="/dashboard/iftopia" className={`tab328-ai${isOn("/dashboard/iftopia",["/dashboard/iftopia"])?" on":""}`} aria-current={isOn("/dashboard/iftopia",["/dashboard/iftopia"])?"page":undefined} aria-label={t("ifto82")}
          onClick={(e)=>{ try{navigator.vibrate?.(10)}catch{} if(isOn("/dashboard/iftopia",["/dashboard/iftopia"])){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});} }}>
          <span className="tab328-center"><CenterMascot356 /></span><span className="tab328-ailabel"><img className="tab339-wordmark" src={IFTO179_WORDMARK} alt="" aria-hidden width={870} height={275} /></span></Link>
        {([["wallet","tabPayment333","/dashboard/payment",["/dashboard/payment","/dashboard/earnings","/dashboard/wallet"]],["gear","settings","/dashboard/settings",["/dashboard/settings"]]] as [string,string,string,string[]][]).map(([icon,label,href,match])=>{ const on314=isOn(href,match); const n314=badge131[badgeKey314[label]||label]; return (
          <Link key={label} href={href} className={on314?"on":""} aria-current={on314?"page":undefined} aria-label={n314&&n314!=="0"?`${t(label)} (${n314})`:undefined}
            onClick={(e)=>{ try{navigator.vibrate?.(10)}catch{} if(on314){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});} }}>
            <span className="tab328-ico"><SideIcon71 name={icon}/></span><span>{t(label)}</span>{n314&&n314!=="0"?<i className="tab314-badge" aria-hidden>{n314}</i>:null}</Link>); })}
      </nav>
      <div className="dash-main"><div data-path={path} className={/\/dashboard\/(settings)/.test(path) ? "dash-in77 dash-narrow77" : "dash-in77"}>
        <div className={headCls} style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
          <span style={{ minWidth: 0 }}>
            {title && <h1 style={{ margin: "0 0 6px", fontSize: 34 }}>{title}</h1>}
            {sub && <p style={{ color: "var(--gray)", margin: "0 0 26px", lineHeight: 1.6, fontSize: 17 }}>{sub}</p>}
          </span>
          {actions && <span className="head74-actions">{actions}</span>}
        </div>
        {note398 && <p className="err" role="alert" style={{margin:"0 0 14px"}}>{note398} <Link href="/login" style={{fontWeight:800}}>Log in</Link></p>}
        {children}
      </div></div>
    </div>
  );
}
export const statusIcon401 = (s: string) => { const v = String(s || "").toLowerCase(); // i401 status never color-only: icon+word
  return /paid|approved|completed|complete|selected|accepted|funded|shortlist|ready|default|active|live|open/.test(v) ? "✓ "
    : /reject|declin|fail|cancel|expired|closed|full|disput/.test(v) ? "✕ "
    : /pending|review|waiting|processing|funding|applied|proof|revision|progress|checking/.test(v) ? "◷ " : "○ "; };
export const badgeCls = (s: string) => { // i103 strict: unpaid/incomplete/not selected never green
  const v = String(s || "").toLowerCase().replace(/[_-]+/g, " ").trim();
  return ["completed","complete","paid","approved","shortlisted","shortlist","funded","selected","accepted"].includes(v) ? "badge green"
    : ["in progress","under review","in review","pending","pending payment","funding","applied","proof submitted","revision requested"].includes(v) ? "badge amber" : "badge gray";
};

