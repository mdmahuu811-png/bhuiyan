"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { demoNotifications, creators as demoCreators, campaigns as demoCampaigns } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import {
  fetchNotifications, markNotificationRead, markAllNotificationsRead,
  fetchSavedSearches, deleteSavedSearch, matchSavedSearch, fetchCreators, fetchCampaigns,
  type NotifDoc, type SavedSearch,
} from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
import { DigestPanel } from "@/components/growth";
import { NotificationPrefsPanel } from "@/components/ops";

const demoNotifs: NotifDoc[] = demoNotifications.map((n, i) => ({ id: "demo-n" + i, icon: n.icon, text: n.text, href: "/dashboard", read: false, when: n.when }));

export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [notifs, setNotifs] = useState<NotifDoc[]>(demoNotifs);
  const [live, setLive] = useState(false);
  const [alerts, setAlerts] = useState<{ s: SavedSearch; creators: number; campaigns: number }[]>([]);
  const [alertsLive, setAlertsLive] = useState(false);
  useEffect(() => {
    if (!user) return;
    fetchNotifications(user.uid).then((rows) => { if (rows.length) { setNotifs(rows); setLive(true); } });
    (async () => {
      const [saved, cr, ca] = await Promise.all([fetchSavedSearches(user.uid), fetchCreators(), fetchCampaigns()]);
      if (saved.length) {
        setAlertsLive(true);
        setAlerts(saved.map((s) => { const m = matchSavedSearch(s, cr.items, ca.items); return { s, creators: m.creators.length, campaigns: m.campaigns.length }; }));
      }
    })();
  }, [user]);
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
    if (live && unread.length) { try { await markAllNotificationsRead(unread); toast("All caught up ✔"); } catch { toast("Marked on screen only — cloud sync failed."); } }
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
      </div>
      <div className="panel">
        {notifs.map((n) => (
          <div className="row" key={n.id} style={{ opacity: n.read ? .55 : 1 }}>
            <span><span style={{ fontSize: 20, marginRight: 10 }} aria-hidden>{n.icon}</span>
              <Link href={n.href} onClick={() => markOne(n)} style={{ fontWeight: n.read ? 400 : 700 }}>{n.text}</Link></span>
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span className="badge gray">{n.when}</span>
              {!n.read && <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => markOne(n)}>Mark read</button>}
            </span>
          </div>
        ))}
        <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={markAll}>{t("markAllRead")}</button>
      </div>
      <div className="panel" style={{ marginTop: 18 }}>
        <h3>🔔 {t("savedAlerts")} {alertsLive ? "" : "(this device / demo data)"}</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>
          Matches are checked on this page against current creators and campaigns
          {alertsLive ? " from your saved alerts" : ""}. Instant push alerts switch on with the live backend.
        </p>
        {alerts.length ? alerts.map(({ s, creators, campaigns }) => (
          <div className="row" key={s.id}>
            <span>
              <b>{s.q || s.cats.join(", ") || "All creators"}</b>
              <span style={{ color: "var(--gray)" }}> · {[...s.plats, ...s.locs].join(", ") || "any platform/district"}{s.maxBudget ? ` · up to ৳${s.maxBudget.toLocaleString("en-IN")}` : ""}</span>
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
      <NotificationPrefsPanel />
      <DigestPanel />
    </DashShell>
  );
}
