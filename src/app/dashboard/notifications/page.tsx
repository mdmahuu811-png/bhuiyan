"use client";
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
  const { user, demo } = useAuth(); const { t } = useLang();
  const [notifs, setNotifs] = useState<NotifDoc[]>(demoNotifs);
  const [live, setLive] = useState(false);
  const [loadErr238, setLoadErr238] = useState(false); const [retry238, setRetry238] = useState(0);
  const [alerts, setAlerts] = useState<{ s: SavedSearch; creators: number; campaigns: number }[]>([]);
  const [alertsLive, setAlertsLive] = useState(false);
  useEffect(() => {
    if (!user) return;
    fetchNotifications238(user.uid).then((r) => { // i238 error != empty, live empty stays empty (no demo)
      if (!r.ok) { setLoadErr238(true); return; }
      setLoadErr238(false); setNotifs(r.items); setLive(true); });
    (async () => {
      const [saved, cr, ca] = await Promise.all([fetchSavedSearches(user.uid), fetchCreators(), fetchCampaigns()]);
      if (saved.length) {
        setAlertsLive(true);
        setAlerts(saved.map((s) => { const m = matchSavedSearch(s, cr.items, ca.items); return { s, creators: m.creators.length, campaigns: m.campaigns.length }; }));
      }
    })();
  }, [user, retry238]);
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
    setNotifs(notifs.map((x) => x.id === n.id ? { ...x, read: true } : x));
    if (live) { try { await markNotificationRead(n.id); } catch { toast("Marked on screen only — cloud sync failed."); } }
  }
  async function markAll() {
    const unread = notifs.filter((n) => !n.read).map((n) => n.id);
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
    if (live && unread.length) { try { await markAllNotificationsRead(unread); toast(t("markAll73")); } catch { toast("Marked on screen only — cloud sync failed."); } }
  }
  async function removeAlert(id: string) {
    setAlerts(alerts.filter((a) => a.s.id !== id));
    if (alertsLive) { try { await deleteSavedSearch(id); toast("Alert removed"); } catch { toast("Removed on screen only — cloud sync failed."); } }
  }
  const unread = notifs.filter((n) => !n.read).length;
  return (
    <DashShell title={t("notifications")} sub="Orders, verification, payouts and saved-search matches.">
      <div style={{ marginBottom: 14, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <DemoBadge live={live} />{unread > 0 && <span className="badge amber">{unread} unread</span>}
        {loadErr238 && <span className="badge gray" role="alert">{t("loadErr98")} <button type="button" style={{ minHeight: 44, fontWeight: 800 }} onClick={() => setRetry238((x) => x + 1)}>{t("retry97")}</button></span>}
      </div>
      <div className="panel notif73-page">
        <div className="notif73-head"><b>{t("notifications")}</b>
          <button type="button" className="notif73-markall" onClick={markAll}><LineIcon name="checkcheck" size={16} />{t("markAll73")}</button></div>
        {notifs.map((n) => (
          <Link key={n.id} href={n.href} onClick={() => markOne(n)} className={`notif73-row${n.read ? "" : " unread"}`}>
            <span className="notif73-ico"><LineIcon name="bell" size={18} /></span>
            <span className="notif73-txt"><b>{n.text}</b><small>{n.when}</small></span>
            {!n.read && <span className="notif73-dot" aria-hidden />}
          </Link>
        ))}
      </div>
      <div className="panel" style={{ marginTop: 18 }}>
        <h3 className="notif73-savedh"><LineIcon name="bell" size={19} /> {t("savedAlerts")} {alertsLive ? "" : "(this device / demo data)"}</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>
          Matches are checked on this page against current creators and campaigns
          {alertsLive ? " from your saved alerts" : ""}. Instant push alerts switch on with the live backend.
        </p>
        {alerts.length ? alerts.map(({ s, creators, campaigns }) => (
          <div className="row" key={s.id}>
            <span>
              <b>{s.q || s.cats.join(", ") || "All creators"}</b>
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
            <p style={{ color: "var(--gray)" }}>No saved searches yet. Filter the creator directory, then save the search to get match counts here.</p>
            <Link href="/creators" className="btn btn-purple">Find creators & save a search</Link>
          </>
        )}
        {demo && !user && <p style={{ color: "var(--gray)", fontSize: 13 }}>Demo preview — log in so alerts follow your account.</p>}
      </div>
      <p style={{color:"var(--gray)",fontSize:14}}>{t("prefsMoved73")} <Link href="/dashboard/profile">{t("profile")}</Link></p>
    </DashShell>
  );
}
