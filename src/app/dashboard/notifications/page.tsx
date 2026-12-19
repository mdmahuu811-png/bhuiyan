"use client";
import { safeInternalHref311 } from "@/lib/data"; // i311
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { demoNotifications, creators as demoCreators, campaigns as demoCampaigns } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import {
  fetchNotifications238, markNotificationRead, markAllNotificationsRead,
  fetchSavedSearches, deleteSavedSearch, matchSavedSearch, fetchCreators, fetchCampaigns,
  type NotifDoc, type SavedSearch,
} from "@/lib/store";
import { DemoBadge } from "@/components/widgets"; // i394 inline status, toast is no-op
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { LineIcon } from "@/components/line-icon";

const demoNotifs: NotifDoc[] = demoNotifications.map((n, i) => ({ id: "demo-n" + i, icon: n.icon, text: n.text, href: "/dashboard", read: false, when: n.when }));


const sig402 = (s: SavedSearch) => JSON.stringify([s.kind, s.q, s.cats, s.plats, s.locs, s.maxBudget, s.minFollowers, s.minViews]);
// i402 one malformed device entry never drops the whole saved list:
// non-object rows are skipped, arrays/numbers are sanitised per row.
const parseDevice402 = (key: string): SavedSearch[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    const strs402 = (v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    const num402 = (v: unknown) => { const n = Number(v || 0); return Number.isFinite(n) && n > 0 ? n : 0; };
    return raw.flatMap((d, i) => d && typeof d === "object" && !Array.isArray(d)
      ? [{ id: "device-" + i, kind: String((d as Record<string, unknown>).kind || "creators"),
          q: String((d as Record<string, unknown>).q || ""),
          cats: strs402((d as Record<string, unknown>).cats), plats: strs402((d as Record<string, unknown>).plats),
          locs: strs402((d as Record<string, unknown>).locs),
          maxBudget: num402((d as Record<string, unknown>).maxBudget),
          minFollowers: num402((d as Record<string, unknown>).minFollowers),
          minViews: num402((d as Record<string, unknown>).minViews) }]
      : []);
  } catch { return []; }
};

export default function P() {
  const { user, demo } = useAuth(); const { t, lang } = useLang();
  const L275 = { en:{sub:"Orders, verification, payouts and saved-search matches.",unread:"unread",loading:"Loading your notifications…",empty:"No notifications yet — order, verification and payout updates will appear here.",push:"Push delivery is not switched on yet — check this page and the bell for updates."}, bn:{sub:"অর্ডার, যাচাই, payout আর saved-search match।",unread:"unread",loading:"আপনার নোটিফিকেশন লোড হচ্ছে…",empty:"এখনো কোনো নোটিফিকেশন নেই — অর্ডার, যাচাই আর payout update এখানে আসবে।",push:"Push delivery এখনো চালু হয়নি — update-এর জন্য এই page আর bell দেখুন।"}, hi:{sub:"ऑर्डर, सत्यापन, payout और saved-search match।",unread:"unread",loading:"आपकी सूचनाएँ लोड हो रही हैं…",empty:"अभी कोई सूचना नहीं — ऑर्डर, सत्यापन और payout update यहाँ आएँगे।",push:"Push delivery अभी चालू नहीं है — update के लिए यह page और bell देखें।"}, ne:{sub:"अर्डर, प्रमाणीकरण, payout र saved-search match।",unread:"unread",loading:"तपाईंका सूचना लोड हुँदैछ…",empty:"अहिलेसम्म कुनै सूचना छैन — अर्डर, प्रमाणीकरण र payout update यहाँ आउनेछन्।",push:"Push delivery अझै चालु छैन — update का लागि यो page र bell हेर्नुहोस्।"} }[lang] || {sub:"Orders, verification, payouts and saved-search matches.",unread:"unread",loading:"Loading your notifications…",empty:"No notifications yet — order, verification and payout updates will appear here.",push:"Push delivery is not switched on yet — check this page and the bell for updates."}; // i275 localised guard-page strings
  const L266 = { en:"Could not save — restored as unread. Please try again.", bn:"Save হয়নি — আবার unread করা হয়েছে। আবার চেষ্টা করুন।", hi:"Save नहीं हुआ — फिर unread कर दिया। फिर कोशिश करें।", ne:"Save भएन — फेरि unread गरियो। फेरि प्रयास गर्नुहोस्।" }[lang] || "Could not save — restored as unread. Please try again."; // i266 rollback never false read
  const [notifs, setNotifs] = useState<NotifDoc[]>([]); // i275 never seed demo rows: signed-in/error states must not show sample notifications as real
  const [live, setLive] = useState(false); const [loading275, setLoading275] = useState(true);
  const [loadErr238, setLoadErr238] = useState(false); const [retry238, setRetry238] = useState(0); const [truncated247, setTruncated247] = useState(false);
  const [alerts, setAlerts] = useState<{ s: SavedSearch; creators: number; campaigns: number }[]>([]);
  const [alertsLive, setAlertsLive] = useState(false);
  const [status394, setStatus394] = useState<{msg:string;err?:boolean}|null>(null); const [alertsLoading394,setAlertsLoading394]=useState(true); const [filter394, setFilter394] = useState<"all"|"unread">("all"); // i394
  const uid402 = user?.uid ?? null; const uidRef402 = useRef<string|null>(uid402); uidRef402.current = uid402; // overnight-local notification actions apply only to the account that started them
  const [seenUid402, setSeenUid402] = useState(uid402);
  if (seenUid402 !== uid402) { setSeenUid402(uid402); if (seenUid402) { setStatus394(null); setFilter394("all"); } } // overnight-local account switch: previous status/filter never linger into next account
  useEffect(() => {
    // i275 account switch/sign-out: previous account rows never linger
    setNotifs([]); setLive(false); setTruncated247(false); setAlerts([]); setAlertsLive(false);
    if (!user) { setNotifs(demo ? demoNotifs : []); setLoading275(false); setAlertsLoading394(false); return; }
    setLoading275(true); let alive275 = true;
    fetchNotifications238(user.uid).then((r) => { // i238 error != empty, live empty stays empty (no demo)
      if (!alive275) return; setLoading275(false);
      if (!r.ok) { setLoadErr238(true); setNotifs([]); return; } // i275 failure is not demo data
      setLoadErr238(false); setNotifs(r.items); setLive(true); setTruncated247(!!r.truncated); }).catch(() => { if (alive275) { setLoading275(false); setLoadErr238(true); setNotifs([]); } }); /* i247/i275 */
    (async () => { setAlertsLoading394(true);
      const [saved, cr, ca] = await Promise.all([fetchSavedSearches(user.uid), fetchCreators(), fetchCampaigns()]);
      setAlertsLoading394(false); if (!alive275) return; // i275 stale account alerts discarded
      // i402 merge: this account's device-saved searches (Firestore save may
      // have failed) show alongside synced ones, deduped by payload; another
      // account's local list is never read (uid-scoped key).
      const device402 = parseDevice402(`bhuiyan-saved-searches:${user.uid}`);
      const merged402 = [...saved, ...device402.filter((d) => !saved.some((s) => sig402(s) === sig402(d)))];
      if (merged402.length) {
        setAlertsLive(saved.length > 0);
        setAlerts(merged402.map((s) => { const m = matchSavedSearch(s, cr.items, ca.items); return { s, creators: m.creators.length, campaigns: m.campaigns.length }; }));
      }
    })();
    return () => { alive275 = false; };
  }, [user, demo, retry238]);
  // Device-saved searches (logged out / rules undeployed) still match client-side.
  useEffect(() => {
    if (user) return;
    const saved = parseDevice402("bhuiyan-saved-searches");
    setAlerts(saved.map((s) => { const m = matchSavedSearch(s, demoCreators, demoCampaigns); return { s, creators: m.creators.length, campaigns: m.campaigns.length }; }));
  }, [user]);
  async function markOne(n: NotifDoc) {
    const prev266 = notifs;
    setNotifs(notifs.map((x) => x.id === n.id ? { ...x, read: true } : x));
    const forUid402 = uid402;
    if (live) { try { await markNotificationRead(n.id); } catch { if (uidRef402.current !== forUid402) return; setNotifs((v) => v.map((x) => x.id === n.id ? (prev266.find((p) => p.id === n.id) ?? x) : x)); setStatus394({msg:L266,err:true}); } } // i266 rollback; overnight-local only this row, never next account
  }
  async function markAll() {
    const prev266 = notifs;
    const unread = notifs.filter((n) => !n.read).map((n) => n.id);
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
    const forUid402 = uid402;
    if (live && unread.length) { try { await markAllNotificationsRead(unread); if (uidRef402.current === forUid402) setStatus394({msg:t("markAll73")}); } catch { if (uidRef402.current !== forUid402) return; setNotifs((v) => v.map((x) => unread.includes(x.id) ? (prev266.find((p) => p.id === x.id) ?? x) : x)); setStatus394({msg:L266,err:true}); } } // i266 rollback, retry-safe; overnight-local only affected rows
  }
  async function removeAlert(id: string) {
    const prev398 = alerts; const target402 = alerts.find((a) => a.s.id === id)?.s;
    setAlerts(alerts.filter((a) => a.s.id !== id));
    const forUid402 = uid402;
    // i402 deletion resurrection fix: removing a synced alert must also
    // delete the same-payload device copy, or it resurfaces next load.
    // Snapshot first so a failed remote delete restores both copies.
    const localKey402 = uid402 ? `bhuiyan-saved-searches:${uid402}` : "bhuiyan-saved-searches";
    let localSnapshot402: string | null = null; let localOk402 = true;
    try {
      localSnapshot402 = localStorage.getItem(localKey402);
      if (target402) {
        const kept402 = parseDevice402(localKey402).filter((d) => sig402(d) !== sig402(target402));
        localStorage.setItem(localKey402, JSON.stringify(kept402.map(({ id: _id402, ...rest402 }) => rest402)));
      }
    } catch { localOk402 = false; /* i402 local write failed: abort before remote delete or device copy resurrects */ }
    const restore402 = () => {
      try { // i402 merge-restore: never overwrite a concurrent tab addition
        const raw402 = localSnapshot402 ? JSON.parse(localSnapshot402) as unknown : [];
        const snapRows402 = Array.isArray(raw402) ? raw402 : [];
        const curRaw402 = (() => { try { const r = JSON.parse(localStorage.getItem(localKey402) || "[]") as unknown; return Array.isArray(r) ? r : []; } catch { return []; } })();
        const sigRaw402 = (r: unknown) => { try { const o = r as Record<string, unknown>; return JSON.stringify([o.kind,o.q,o.cats,o.plats,o.locs,o.maxBudget,o.minFollowers,o.minViews]); } catch { return ""; } };
        const out402 = [...curRaw402, ...snapRows402.filter((r) => !curRaw402.some((c) => sigRaw402(c) === sigRaw402(r)))];
        if (!out402.length) localStorage.removeItem(localKey402);
        else localStorage.setItem(localKey402, JSON.stringify(out402));
      } catch { /* best effort */ }
      if (uidRef402.current !== forUid402) return;
      setAlerts((v) => v.some((a) => a.s.id === id) ? v : [...prev398.filter((a) => a.s.id === id), ...v]);
      setStatus394({msg:"Could not remove — restored. Please try again.",err:true});
    };
    if (!localOk402) restore402();
    else if (alertsLive && !id.startsWith("device-")) {
      try { await deleteSavedSearch(id); if (uidRef402.current === forUid402) setStatus394({msg:"Alert removed"}); }
      catch { restore402(); } // overnight-local restore only removed alert, never next account list
    } else if (target402) setStatus394({msg:"Alert removed"});
    else restore402();
  }
  const unread = notifs.filter((n) => !n.read).length;
  useEffect(() => { try { const nav = navigator as unknown as { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> }; // i314 icon badge = unread inbox, cleared at zero
    if (unread > 0) nav.setAppBadge?.(unread); else nav.clearAppBadge?.(); } catch {} }, [unread]);
  return (
    <DashShell title={t("notifications")} sub={L275.sub}>
      <div style={{ marginBottom: 14, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <DemoBadge live={live} />{unread > 0 && <span className="badge amber">{unread} {L275.unread}</span>}{truncated247 && <span className="badge gray" role="status">{t("truncated247")}</span>}
        {loadErr238 && <span className="badge gray" role="alert">{t("loadErr98")} <button type="button" style={{ minHeight: 44, fontWeight: 800 }} onClick={() => setRetry238((x) => x + 1)}>{t("retry97")}</button></span>}
      </div>
      <div className="panel notif73-page">
        <div className="notif73-head"><b>{t("notifications")}</b>
          {unread > 0 && <button type="button" className="notif73-markall" onClick={markAll}><LineIcon name="checkcheck" size={16} />{t("markAll73")}</button>}</div>
        {status394 && <p className={status394.err?"err":"ok"} role={status394.err?"alert":"status"} aria-live="polite" style={{margin:"8px 8px 0"}}>{status394.msg}</p>}
        <div className="seg74 seg394" role="tablist" aria-label={t("notifications")} style={{margin:"10px 8px 4px",display:"flex"}}>
          <button type="button" role="tab" aria-selected={filter394==="all"} className={filter394==="all"?"on":""} onClick={()=>setFilter394("all")}>All <span className="seg74-count">{notifs.length}</span></button>
          <button type="button" role="tab" aria-selected={filter394==="unread"} className={filter394==="unread"?"on":""} onClick={()=>setFilter394("unread")}>{L275.unread} <span className="seg74-count">{unread}</span></button>
        </div>
        {loading275 && user ? <div role="status" aria-busy="true" aria-label={L275.loading} style={{padding:16}}><div className="skel393" style={{marginTop:0,width:"100%"}} aria-hidden="true"><i /><i /><i /></div></div> : !(filter394==="unread"?unread:notifs.length) && !loadErr238 ? <div role="status" className="empty394"><img src={MASCOT_FINAL178} alt="" width={64} height={52} /><p>{filter394==="unread"?"All caught up — no unread notifications.":L275.empty}</p>{filter394!=="unread" && <Link href="/dashboard/campaigns" className="btn btn-purple">Browse campaigns</Link>}</div> : null}
        {notifs.filter((n)=>filter394==="all"||!n.read).map((n) => (
          <Link key={n.id} href={safeInternalHref311(n.href)} onClick={() => markOne(n)} className={`notif73-row${n.read ? "" : " unread"}`}>
            <span className="notif73-ico"><LineIcon name="bell" size={18} /></span>
            <span className="notif73-txt"><b>{n.text}</b><small>{n.when}</small></span>
            {!n.read && <><span className="notif73-dot" aria-hidden /><span className="sr401">{L275.unread}</span></>}
          </Link>
        ))}
      </div>
      <div className="panel" style={{ marginTop: 18 }}>
        <h3 className="notif73-savedh"><LineIcon name="bell" size={19} /> {t("savedAlerts")} {alertsLive ? "" : "(this device / demo data)"}</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>
          Matches are checked on this page against current promoters and campaigns
          {alertsLive ? " from your saved alerts" : ""}. {L275.push}
        </p>
        {alertsLoading394 ? <div role="status" aria-busy="true" aria-label="Loading saved alerts"><div className="skel393" style={{marginTop:0,width:"100%"}} aria-hidden="true"><i /><i /></div></div> : alerts.length ? alerts.map(({ s, creators, campaigns }) => (
          <div className="row" key={s.id}>
            <span>
              <b>{s.q || s.cats.join(", ") || "All promoters"}</b>
              <span style={{ color: "var(--gray)" }}> · {[...s.plats, ...s.locs].join(", ") || "any platform/district"}{s.maxBudget ? ` · up to $${s.maxBudget.toLocaleString("en-US")}` : ""}</span>
              <br /><span className="badge green">{creators} creators {t("matchesNow")}</span>{" "}
              <span className="badge">{campaigns} campaigns {t("matchesNow")}</span>
            </span>
            <span style={{ display: "flex", gap: 8 }}>
              <Link className="btn btn-purple" style={{ padding: "8px 16px", fontSize: 14, minHeight: 44, display:"inline-flex", alignItems:"center" }}
                href={`/creators${s.q ? `?q=${encodeURIComponent(s.q)}` : ""}`}>View</Link>
              <button className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 14, minHeight: 44, display:"inline-flex", alignItems:"center" }} onClick={() => removeAlert(s.id)}>Remove</button>
            </span>
          </div>
        )) : (
          <>
            <p style={{ color: "var(--gray)" }}>No saved searches yet. Filter the promoter directory, then save the search to get match counts here.</p>
            <Link href="/creators" className="btn btn-purple">Find creators & save a search</Link>
          </>
        )}
        {demo && !user && <p style={{ color: "var(--gray)", fontSize: 13 }}>Demo preview — log in so alerts follow your account.</p>}
      </div>
      <p style={{color:"var(--gray)",fontSize:14}}>{t("notifChoice314")}</p>
      <p style={{color:"var(--gray)",fontSize:14}}>{t("notifPriv314")}</p>
      <p style={{color:"var(--gray)",fontSize:14}}>{t("prefsMoved73")} <Link href="/dashboard/profile">{t("profile")}</Link></p>
    </DashShell>
  );
}
