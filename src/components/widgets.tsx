"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth"; // i368 announcement target enforcement

export function DemoBadge({ live }: { live: boolean }) {
  const { t } = useLang();
  return null; // i335 owner: no demo/instruction labels, demo data stays pre-publish
}
export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  const { t } = useLang();
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>← {t("prev")}</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} aria-current={p === page ? "page" : undefined} className={`pagebtn ${p === page ? "on" : ""}`} onClick={() => onPage(p)}>{p}</button>
      ))}
      <button className="btn btn-ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>{t("next")} →</button>
    </nav>
  );
}
const escrowSteps = [
  ["💰", "Funded", "Campaign posted by Iftopia"],
  ["🎬", "Draft", "Promoter prepares placement"],
  ["▶️", "Live", "Post link submitted as proof"],
  ["👁", "Views verified", "Checked from the live link"],
  ["✅", "Released", "Available in Payment Overview"],
];
export function EscrowPipeline() {
  const { t } = useLang();
  return (
    <section className="panel" aria-label={t("escrowTitle")}>
      <h3>🔒 {t("escrowTitle")}</h3>
      <div className="escrow">
        {escrowSteps.map(([icon, title, sub], i) => (
          <div className="escrow-step" key={title}>
            <div className="escrow-ic">{icon}</div><b>{title}</b><span>{sub}</span>
            {i < escrowSteps.length - 1 && <i className="escrow-arrow" aria-hidden>→</i>}
          </div>
        ))}
      </div><p style={{color:"var(--gray)",fontSize:13,lineHeight:1.6,margin:"14px 0 0"}}>Earnings stay Pending while proof and counted views are reviewed, then become Available. No company deposit is held or refunded on this website.</p>
    </section>
  );
}
export function LogoMockPreview({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const [corner, setCorner] = useState("br");
  const [size, setSize] = useState(18);
  const [seconds, setSeconds] = useState(8);
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setTick((x) => (x + 1) % 16), 500);
    return () => clearInterval(id);
  }, [playing]);
  const visible = !playing || tick / 2 < seconds;
  const pos: React.CSSProperties = {
    width: `${size}%`, position: "absolute",
    ...(corner.includes("t") ? { top: "6%" } : { bottom: "10%" }),
    ...(corner.includes("l") ? { left: "5%" } : { right: "5%" }),
  };
  return (
    <div className="panel">
      <h3>🖼 {t("logoPreview")} <span className="badge amber">DEMO</span></h3>
      <div className="mock-frame" role="img" aria-label="Sample video frame with logo placement preview">
        <div className="mock-scene"><span>🎬</span><small>Sample creator video frame · safe-area guide</small></div>
        <div className="mock-safe" aria-hidden />
        {visible && <div className="mock-logo" style={pos}>YOUR<br />LOGO</div>}
        <div className="mock-bar"><i style={{ width: `${playing ? (tick / 16) * 100 : 0}%` }} /></div>
      </div>
      <div className="mock-controls">
        <label>Corner
          <select className="input" value={corner} onChange={(e) => setCorner(e.target.value)} aria-label="Logo corner">
            <option value="br">Bottom right</option><option value="bl">Bottom left</option>
            <option value="tr">Top right</option><option value="tl">Top left</option>
          </select></label>
        <label>Size {size}%<input type="range" min={10} max={32} value={size} onChange={(e) => setSize(+e.target.value)} aria-label="Logo size percent" /></label>
        <label>On screen {seconds}s<input type="range" min={3} max={15} value={seconds} onChange={(e) => setSeconds(+e.target.value)} aria-label="Seconds on screen" /></label>
        <button className="btn btn-purple" onClick={() => { setTick(0); setPlaying(!playing); }}>{playing ? "⏸ Pause" : "▶ Preview"}</button>
      </div>
      {!compact && <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>See exactly where your logo sits before posting — corner, size and seconds are agreed in the campaign brief, then proven with the live link.</p>}
    </div>
  );
}
export function ProofPanel({ name }: { name: string }) {
  return (
    <section className="panel" style={{ marginBottom: 22 }}>
      <h3>🧾 Logo Proof — how {name.split(" ")[0]} proves delivery</h3>
      <div className="tiles">
        {[["▶️ Live link", "Post URL in order room"], ["📸 Screenshot", "Logo visible in frame"], ["👁 Views check", "Verified from live link"], ["✅ Your approval", "Then payment releases"]].map(([b, s]) => (
          <div className="tile" key={s}><b style={{ fontSize: 17 }}>{b}</b><span>{s}</span></div>
        ))}
      </div>
      <p style={{ color: "var(--gray)", lineHeight: 1.7, margin: 0 }}>Every order carries the same proof chain, so Iftopia and the promoter always look at identical numbers.</p>
    </section>
  );
}
export function CookieConsent() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(!localStorage.getItem("bhuiyan-cookie-choice"));
    const open = () => setShow(true);
    window.addEventListener("bhuiyan-cookie-settings", open);
    return () => window.removeEventListener("bhuiyan-cookie-settings", open);
  }, []);
  useEffect(() => { if (!show) return; const prev = document.body.style.paddingBottom; // i233 cookie never permanently covers CTA
    document.body.style.paddingBottom = "150px"; return () => { document.body.style.paddingBottom = prev; }; }, [show]);
  if (!show) return null;
  const choose = (v: string) => { localStorage.setItem("bhuiyan-cookie-choice", v); setShow(false); };
  return (
    <div className="cookie" role="region" aria-label="Cookie choices">
      <span>{t("cookieText")} {t("cookieNote")} <Link href="/privacy" style={{ fontWeight: 800, textDecoration: "underline" }}>Privacy</Link></span>
      <span style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      <button className="btn btn-ghost"  onClick={() => choose("necessary")}>{t("cookieReject")}</button>
      <button className="btn btn-lime"  onClick={() => choose("accepted")}>{t("cookieOk")}</button>
      <button className="btn btn-ghost" aria-label="Close cookie choices (necessary only)" style={{ minWidth: 44, minHeight: 44 }} onClick={() => choose("necessary")}>✕</button></span>
    </div>
  );
}
export function AnnouncementBanner() {
  // i368 target + expiry enforced in the consumer: "promoters" needs a
  // signed-in account, "verified" needs creators.verified, expiry is
  // an Asia/Dhaka date. The localStorage copy obeys the same rules —
  // it is never shown past expiry or to the wrong audience.
  const { user, role, loading } = useAuth();
  const [a, setA] = useState<{on:boolean;text:string;expiresAt342?:string;target342?:string}|null>(null);
  const [verified368, setVerified368] = useState<boolean | null>(null);
  useEffect(() => { // i402r11 server is the ONLY truth: a stale local
    // copy resurrected a turned-off banner on other devices / when
    // the fetch failed. Local copy is now written FROM server only.
    import("@/lib/store").then(m=>m.fetchAnnouncement()).then(s=>{
      setA(s);
      try { if (s) localStorage.setItem("bhuiyan-announcement", JSON.stringify(s));
        else localStorage.removeItem("bhuiyan-announcement"); } catch {}
    }).catch(()=>{ setA(null); });
  }, []);
  const target368 = a?.target342 || "all";
  useEffect(() => { // i368 one verified probe, only for verified-only banners
    if (target368 !== "verified" || !user?.uid) { setVerified368(null); return; }
    let live368 = true;
    import("@/lib/store").then((m) => m.fetchMyVerified368(user.uid))
      .then((v) => { if (live368) setVerified368(v); }).catch(() => { if (live368) setVerified368(false); });
    return () => { live368 = false; };
  }, [target368, user?.uid]);
  const today368 = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  if (!a?.on || !a.text) return null;
  if (a.expiresAt342 && a.expiresAt342 < today368) return null; // i368 expired (incl. local copy)
  if (target368 === "promoters" && !user) return null; // i368 signed-in only
  if (target368 === "verified" && role !== "admin" && verified368 !== true) return null; // i368 owner still sees own banner
  if (loading && target368 !== "all") return null; // i368 no wrong-audience flash
  return <div role="status" style={{background:"#faf7ff",color:"var(--purple-deep)",textAlign:"center",fontWeight:600,padding:"7px 16px",fontSize:13.5,borderBottom:"1px solid #ede9fe"}}>📣 {a.text}</div>;
}
export function AvailabilityCalendar({ seed = 1 }: { seed?: number }) {
  const { t } = useLang();
  const days = Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);const busy=((i*7+seed*3)%5===0);return{d,busy}});
  return <section className="panel" style={{marginBottom:22}}><h3>📅 {t("availability")}</h3>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(74px,1fr))",gap:8}}>{days.map(({d,busy},i)=>(
   <div key={i} style={{border:"1px solid var(--line)",borderRadius:12,padding:10,textAlign:"center",opacity:busy?.55:1}}>
   <b style={{display:"block"}}>{d.toLocaleDateString("en-GB",{weekday:"short"})}</b><span>{d.getDate()} {d.toLocaleDateString("en-GB",{month:"short"})}</span>
   <small style={{display:"block",fontWeight:800,color:busy?"#b45309":"#15803d"}}>{busy?"Booked":"Open"}</small></div>))}</div>
  <p style={{color:"var(--gray)",fontSize:13}}>Preview calendar — promoter confirms the exact slot in the order room before posting.</p></section>;
}
// Toast system (event-based, no provider plumbing). Iteration 88:
// error kind = red icon/role alert — validation never looks like success.
export function toast(_msg: string, _kind: "ok" | "error" = "ok") { /* i354 owner: ALL toasts removed, UI state shows result inline */ }
export function ToastHost() { return null; // i354 no toasts anywhere
  // eslint-disable-next-line no-unreachable
  const [items, setItems] = useState<{ id: number; msg: string; kind: string }[]>([]);
  useEffect(() => {
    const h = (e: Event) => {
      const id = Date.now() + Math.random();
      const d = (e as CustomEvent).detail;
      const msg = typeof d === "string" ? d : d?.msg || "";
      const kind = typeof d === "string" ? "ok" : d?.kind || "ok";
      setItems((x) => [...x, { id, msg, kind }]);
      setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4200);
    };
    window.addEventListener("bhuiyan-toast", h);
    return () => window.removeEventListener("bhuiyan-toast", h);
  }, []);
  return <div className="toasts" aria-live="polite">{items.map((i) => <div key={i.id} className={"toast" + (i.kind === "error" ? " toast-error88" : "")} role={i.kind === "error" ? "alert" : undefined}><span className={"toast-check" + (i.kind === "error" ? " toast-x88" : "")} aria-hidden>{i.kind === "error"
    ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v9M12 18.5h.01"/></svg>
    : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="m4.5 12.5 5 5L19.5 7"/></svg>}</span>{i.msg}</div>)}</div>;
}
export function ConfirmButton({ label, confirmText, onConfirm, className = "btn btn-lime", style }: {
  label: string; confirmText: string; onConfirm: () => void; className?: string; style?: React.CSSProperties;
}) {
  const [arm, setArm] = useState(false);
  if (!arm) return <button className={className} style={style} onClick={() => setArm(true)}>{label}</button>;
  return (
    <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <button className={className} style={style} onClick={onConfirm}>{confirmText}</button>
      <button className="btn btn-ghost" onClick={() => setArm(false)}>Cancel</button>
    </span>
  );
}

export function ShareButtons({ title, path }: { title: string; path: string }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false); const [link398, setLink398] = useState("");
  const url = typeof window !== "undefined" ? window.location.origin + path : "https://goiftopia.vercel.app" + path;
  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied(true); setLink398(""); setTimeout(() => setCopied(false), 2500); } // i398 copied label resets
    catch { setLink398(url); } // i398 inline link, native prompt auto-dismisses in webviews + toast no-op
  }
  async function nativeShare() {
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if ((e as {name?:string})?.name === "AbortError") return; } } // i398 cancel share must not copy
    copy();
  }
  const enc = encodeURIComponent(url); const encT = encodeURIComponent(title);
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }} aria-label={t("share")}>
      <button className="btn btn-ghost" style={{ padding: "9px 16px", fontSize: 14 }} onClick={nativeShare}>↗ {t("share")}</button>
      <button className="btn btn-ghost" style={{ padding: "9px 16px", fontSize: 14 }} onClick={copy}>{copied ? "✅ " + t("copied") : "🔗 " + t("copyLink")}</button>
      <a className="btn btn-ghost" style={{ padding: "9px 16px", fontSize: 14 }} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encT}%20${enc}`}>WhatsApp</a>
      <a className="btn btn-ghost" style={{ padding: "9px 16px", fontSize: 14 }} target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${enc}`}>Facebook</a>
      <a className="btn btn-ghost" style={{ padding: "9px 16px", fontSize: 14 }} target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${enc}&text=${encT}`}>Telegram</a>{link398 && <input className="input" readOnly value={link398} aria-label={t("copyLink")} onFocus={(e)=>e.currentTarget.select()} style={{flex:"1 1 200px",minWidth:0}} />}
    </div>
  );
}
// QR for print/share. Rendered by a public QR image service from the public
// profile URL only (no private data); copy-link above works fully offline.
export function QrCode({ path, label }: { path: string; label: string }) {
  const url = "https://goiftopia.vercel.app" + path;
  return (
    <figure style={{ margin: 0, textAlign: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&color=3b1470&data=${encodeURIComponent(url)}`}
        alt={`QR code linking to ${label}`} width={180} height={180} loading="lazy"
        style={{ borderRadius: 14, border: "1px solid var(--line)", background: "#fff" }} />
      <figcaption style={{ color: "var(--gray)", fontSize: 13, marginTop: 8 }}>📷 Scan to open {label}</figcaption>
    </figure>
  );
}
