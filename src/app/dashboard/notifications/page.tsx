"use client";
import { safeInternalHref311 } from "@/lib/data"; // i311
import { useEffect, useState } from "react";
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
import { DemoBadge, toast } from "@/components/widgets";
import { LineIcon } from "@/components/line-icon";

const demoNotifs: NotifDoc[] = demoNotifications.map((n, i) => ({ id: "demo-n" + i, icon: n.icon, text: n.text, href: "/dashboard", read: false, when: n.when }));

export default function P() {
  const { user, demo } = useAuth(); const { t, lang } = useLang();
  const L275 = { en:{sub:"Orders, verification, payouts and saved-search matches.",unread:"unread",loading:"Loading your notifications…",empty:"No notifications yet — order, verification and payout updates will appear here.",push:"Push delivery is not switched on yet — check this page and the bell for updates."}, bn:{sub:"অর্ডার, যাচাই, payout আর saved-search match।",unread:"unread",loading:"আপনার নোটিফিকেশন লোড হচ্ছে…",empty:"এখনো কোনো নোটিফিকেশন নেই — অর্ডার, যাচাই আর payout update এখানে আসবে।",push:"Push delivery এখনো চালু হয়নি — update-এর জন্য এই page আর bell দেখুন।"}, hi:{sub:"ऑर्डर, सत्यापन, payout और saved-search match।",unread:"unread",loading:"आपकी सूचनाएँ लोड हो रही हैं…",empty:"अभी कोई सूचना नहीं — ऑर्डर, सत्यापन और payout update यहाँ आएँगे।",push:"Push delivery अभी चालू नहीं है — update के लिए यह page और bell देखें।"}, ne:{sub:"अर्डर, प्रमाणीकरण, payout र saved-search match।",unread:"unread",loading:"तपाईंका सूचना लोड हुँदैछ…",empty:"अहिलेसम्म कुनै सूचना छैन — अर्डर, प्रमाणीकरण र payout update यहाँ आउनेछन्।",push:"Push delivery अझै चालु छैन — update का लागि यो page र bell हेर्नुहोस्।"} }[lang] || {sub:"Orders, verification, payouts and saved-search matches.",unread:"unread",loading:"Loading your notifications…",empty:"No notifications yet — order, verification and payout updates will appear here.",push:"Push delivery is not switched on yet — check this page and the bell for updates."}; // i275 localised guard-page strings
  const L266 = { en:"Could not save — restored as unread. Please try again.", bn:"Save হয়নি — আবার unread করা হয়েছে। আবার চেষ্টা করুন।", hi:"Save नहीं हुआ — फिर unread कर दिया। फिर कोशिश करें।", ne:"Save भएन — फेरि unread गरियो। फेरि प्रयास गर्नुहोस्।" }[lang] || "Could not save — restored as unread. Please try again."; // i266 rollback never false read
  const [notifs, setNotifs] = useState<NotifDoc[]>([]); // i275 never seed demo rows: signed-in/error states must not show sample notifications as real
  const [live, setLive] = useState(false); const [loading275, setLoading275] = useState(true);
  const [loadErr238, setLoadErr238] = useState(false); const [retry238, setRetry238] = useState(0); const [truncated247, setTruncated247] = useState(false);
  const [alerts, setAlerts] = useState<{ s: SavedSearch; creators: number; campaigns: number }[]>([]);
  const [alertsLive, setAlertsLive] = useState(false);
  useEffect(() => {
    // i275 account switch/sign-out: previous account rows never linger
    setNotifs([]); setLive(false); setTruncated247(false); setAlerts([]); setAlertsLive(false);
    if (!user) { setNotifs(demo ? demoNotifs : []); setLoading275(false); return; }
    setLoading275(true); let alive275 = true;
    fetchNotifications238(user.uid).then((r) => { // i238 error != empty, live empty stays empty (no demo)
      if (!alive275) return; setLoading275(false);
      if (!r.ok) { setLoadErr238(true); setNotifs([]); return; } // i275 failure is not demo data
      setLoadErr238(false); setNotifs(r.items); setLive(true); setTruncated247(!!r.truncated); }).catch(() => { if (alive275) { setLoading275(false); setLoadErr238(true); setNotifs([]); } }); /* i247/i275 */
    (async () => {
      const [saved, cr, ca] = await Promise.all([fetchSavedSearches(user.uid), fetchCreators(), fetchCampaigns()]);
      if (!alive275) return; // i275 stale account alerts discarded
      if (saved.length) {
        setAlertsLive(true);
        setAlerts(saved.map((s) => { const m = matchSavedSearch(s, cr.items, ca.items); return { s, creators: m.creators.length, campaigns: m.campaigns.length }; }));
      }
    })();
    return () => { alive275 = false; };
  }, [user, demo, retry238]);
  // Device-saved searches (logged out / rules undeployed) still match client-side.
  useEffect(() => {
    if (user) return;
    try {
      const raw = JSON.parse(localStorage.getItem("bhuiyan-saved-searches") || "[]") as Record<string, unknown>[];
      const saved: SavedSearch[] = raw.map((d, i) => ({
        id: "device-" + i, kind: String(d.kind || "creators"), q: String(d.q || ""),
        cats: (d.cats as string[]) || [], plats: (d.plats as string[]) || [], locs: (d.locs as string[]) || [],
        maxBudget: Number(d.maxBudget || 0), minFollowers: Number(d.minFollowers || 0), minViews: Number(d.minViews || 0),
      }));
      setAlerts(saved.map((s) => { const m = matchSavedSearch(s, demoCreators, demoCampaigns); return { s, creators: m.creators.length, campaigns: m.campaigns.length }; }));
    } catch { /* none */ }
  }, [user]);
  async function markOne(n: NotifDoc) {
    const prev266 = notifs;
    setNotifs(notifs.map((x) => x.id === n.id ? { ...x, read: true } : x));
    if (live) { try { await markNotificationRead(n.id); } catch { setNotifs(prev266); toast(L266, "error"); } } // i266 rollback
  }
  async function markAll() {
    const prev266 = notifs;
    const unread = notifs.filter((n) => !n.read).map((n) => n.id);
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
    if (live && unread.length) { try { await markAllNotificationsRead(unread); toast(t("markAll73")); } catch { setNotifs(prev266); toast(L266, "error"); } } // i266 rollback, retry-safe
  }
  async function removeAlert(id: string) {
    setAlerts(alerts.filter((a) => a.s.id !== id));
    if (alertsLive) { try { await deleteSavedSearch(id); toast("Alert removed"); } catch { toast("Removed on screen only — cloud sync failed."); } }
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
        {loading275 && user ? <p role="status" aria-busy="true" style={{ padding: 16, color: "var(--gray)" }}>{L275.loading}</p> : !notifs.length && !loadErr238 ? <p role="status" style={{ padding: 16, color: "var(--gray)" }}>{L275.empty}</p> : null}
        {notifs.map((n) => (
          <Link key={n.id} href={safeInternalHref311(n.href)} onClick={() => markOne(n)} className={`notif73-row${n.read ? "" : " unread"}`}>
            <span className="notif73-ico"><LineIcon name="bell" size={18} /></span>
            <span className="notif73-txt"><b>{n.text}</b><small>{n.when}</small></span>
            {!n.read && <span className="notif73-dot" aria-hidden />}
          </Link>
        ))}
      </div>
      <div className="panel" style={{ marginTop: 18 }}>
        <h3 className="notif73-savedh"><LineIcon name="bell" size={19} /> {t("savedAlerts")} {alertsLive ? "" : "(this device / demo data)"}</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>
          Matches are checked on this page against current promoters and campaigns
          {alertsLive ? " from your saved alerts" : ""}. {L275.push}
        </p>
        {alerts.length ? alerts.map(({ s, creators, campaigns }) => (
          <div className="row" key={s.id}>
            <span>
              <b>{s.q || s.cats.join(", ") || "All promoters"}</b>
              <span style={{ color: "var(--gray)" }}> · {[...s.plats, ...s.locs].join(", ") || "any platform/district"}{s.maxBudget ? ` · up to $${s.maxBudget.toLocaleString("en-US")}` : ""}</span>
              <br /><span className="badge green">{creators} creators {t("matchesNow")}</span>{" "}
              <span className="badge">{campaigns} campaigns {t("matchesNow")}</span>
            </span>
            <span style={{ display: "flex", gap: 8 }}>
              <Link className="btn btn-purple" style={{ padding: "8px 16px", fontSize: 14 }}
                href={`/creators${s.q ? `?q=${encodeURIComponent(s.q)}` : ""}`}>View</Link>
              <button className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }} onClick={() => removeAlert(s.id)}>Remove</button>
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
