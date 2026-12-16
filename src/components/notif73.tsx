"use client";
// Iteration 73: Ajgubi notification pattern — bell opens a small dropdown
// panel on the same page (not a full page). Opening never marks read;
// Escape / outside click / bell toggle close it. No footer.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { demoNotifications } from "@/lib/data";
import { fetchNotifications, markNotificationRead, markAllNotificationsRead, type NotifDoc } from "@/lib/store";
import { LineIcon } from "@/components/line-icon";

const DEMO_HREF83 = ["/dashboard/earnings", "/dashboard/applications", "/dashboard/profile", "/dashboard/settings"];
const demoNotifs: NotifDoc[] = demoNotifications.map((n, i) => ({
  id: "demo-n" + i, icon: n.icon, text: n.text, href: DEMO_HREF83[i] || "/dashboard", read: i > 0, when: n.when,
}));
const typeIcon = (n: NotifDoc) =>
  /payout|balance|wallet|অর্থ|payment/i.test(n.text) ? "wallet"
  : /verif/i.test(n.text) ? "shield"
  : /shortlist|selected|apply/i.test(n.text) ? "send"
  : /proof|approved/i.test(n.text) ? "check" : "bell";

export function Bell73() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<NotifDoc[]>([]); // i173: never flash demo badge before auth resolves
  const [live, setLive] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!user) { setNotifs(demo ? demoNotifs : []); setLive(false); return; }
    // Real account: show only real notifications — empty stays empty,
    // never demo rows (Iteration 83 Overview functional fix).
    fetchNotifications(user.uid)
      .then((rows) => { setNotifs(rows); setLive(true); })
      .catch(() => { setNotifs([]); setLive(true); });
  }, [user, demo]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    const onDown = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);
  const unread = notifs.filter((n) => !n.read).length;
  async function markAll() {
    const ids = notifs.filter((n) => !n.read).map((n) => n.id);
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
    if (live && ids.length) { try { await markAllNotificationsRead(ids); } catch { /* screen state kept */ } }
  }
  async function openRow(n: NotifDoc) {
    setOpen(false);
    if (!n.read) {
      setNotifs(notifs.map((x) => x.id === n.id ? { ...x, read: true } : x));
      if (live) { try { await markNotificationRead(n.id); } catch { /* screen state kept */ } }
    }
  }
  return (
    <span className="bell73-wrap" ref={wrapRef}>
      <button type="button" ref={btnRef} className={`hdr-bell${open ? " on" : ""}`}
        aria-label={t("notifications")} title={t("notifications")}
        aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
        <LineIcon name="bell" size={18} />
        {unread > 0 && <span className="bell-badge72" aria-hidden>{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="notif73-panel" role="menu" aria-label={t("notifications")}>
          <div className="notif73-head">
            <b>{t("notifications")}{unread > 0 && <span className="notif163-count">{unread > 9 ? "9+" : unread}</span>}</b>
            {unread > 0 && <button type="button" className="notif73-markall" onClick={markAll}>
              <LineIcon name="checkcheck" size={14} />{t("markAll73")}
            </button>}
          </div>
          <div className="notif73-list">
            {notifs.length ? notifs.map((n) => (
              <Link key={n.id} href={n.href || "/dashboard"} onClick={() => openRow(n)}
                className={`notif73-row${n.read ? "" : " unread"}`}>
                <span className="notif73-ico"><LineIcon name={typeIcon(n)} size={16} /></span>
                <span className="notif73-txt">
                  <b>{n.text}</b>
                  <small>{n.when}</small>
                </span>
                {!n.read && <span className="notif73-dot" aria-hidden />}
              </Link>
            )) : <p className="notif73-empty"><span className="notif163-emptyico"><LineIcon name="bell" size={18} /></span>{t("noNotif73")}</p>}
          </div>
        </div>
      )}
    </span>
  );
}
