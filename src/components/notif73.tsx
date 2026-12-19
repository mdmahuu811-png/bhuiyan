"use client";
// Iteration 73: Ajgubi notification pattern — bell opens a small dropdown
// panel on the same page (not a full page). Opening never marks read;
// Escape / outside click / bell toggle close it. No footer.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { demoNotifications, safeInternalHref311 } from "@/lib/data"; // i394
import { fetchNotifications238, markNotificationRead, markAllNotificationsRead, type NotifDoc } from "@/lib/store";
import { LineIcon } from "@/components/line-icon";

const DEMO_HREF83 = ["/dashboard/payment", "/dashboard/applications", "/dashboard/profile", "/dashboard/settings"];
const demoNotifs: NotifDoc[] = demoNotifications.map((n, i) => ({
  id: "demo-n" + i, icon: n.icon, text: n.text, href: DEMO_HREF83[i] || "/dashboard", read: i > 0, when: n.when,
}));
const typeIcon = (n: NotifDoc) =>
  /payout|balance|wallet|অর্থ|payment/i.test(n.text) ? "wallet"
  : /verif/i.test(n.text) ? "shield"
  : /shortlist|selected|apply/i.test(n.text) ? "send"
  : /proof|approved/i.test(n.text) ? "check" : "bell";

export function Bell73() {
  const { user, demo } = useAuth(); const { t, lang } = useLang(); const [err263,setErr263]=useState(false); const [trunc263,setTrunc263]=useState(false); const [retry263,setRetry263]=useState(0); const L263=({en:{err:"Notifications could not load — this is not an empty inbox.",retry:"Retry",trunc:"Showing the most recent notifications only — older ones may exist.",fail:"Could not mark read — please retry."},bn:{err:"নোটিফিকেশন লোড হয়নি — এটা খালি ইনবক্স নয়।",retry:"আবার চেষ্টা",trunc:"শুধু সাম্প্রতিক নোটিফিকেশন দেখানো হচ্ছে — পুরোনো থাকতে পারে।",fail:"পড়া হিসেবে চিহ্ন দেওয়া যায়নি — আবার চেষ্টা করুন।"},hi:{err:"सूचनाएँ लोड नहीं हुईं — यह खाली इनबॉक्स नहीं है।",retry:"फिर कोशिश",trunc:"केवल हाल की सूचनाएँ दिख रही हैं — पुरानी हो सकती हैं।",fail:"पढ़ा हुआ चिह्नित नहीं हुआ — फिर कोशिश करें।"},ne:{err:"सूचना लोड भएन — यो खाली इनबक्स होइन।",retry:"फेरि प्रयास",trunc:"हालका सूचना मात्र देखाइएको छ — पुराना हुन सक्छन्।",fail:"पढिएको चिन्ह लगाउन सकिएन — फेरि प्रयास गर्नुहोस्।"}} as any)[lang]||{err:"Notifications could not load — this is not an empty inbox.",retry:"Retry",trunc:"Showing the most recent notifications only — older ones may exist.",fail:"Could not mark read — please retry."}; // i263 bell error != empty
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<NotifDoc[]>([]); // i173: never flash demo badge before auth resolves
  const [live, setLive] = useState(false); const [loading394,setLoading394]=useState(false); // i394 no false-empty flash
  const uid402 = user?.uid ?? null; const uidRef402 = useRef(uid402); uidRef402.current = uid402; const [seenUid402, setSeenUid402] = useState(uid402);
  if (seenUid402 !== uid402) { setSeenUid402(uid402); setNotifs([]); setLive(false); setErr263(false); setTrunc263(false); setOpen(false); } // overnight-local account switch: previous account bell/badge never linger into next account
  const wrapRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!user) { setNotifs(demo ? demoNotifs : []); setLive(false); setLoading394(false); return; } setLoading394(true);
    // Real account: show only real notifications — empty stays empty,
    // never demo rows (Iteration 83 Overview functional fix).
    let alive402 = true; // overnight-local stale bell fetch never overwrites next account
    fetchNotifications238(user.uid).then((r) => { if (!alive402) return; setLoading394(false); // i263 error/truncation honest in bell too
      if (!r.ok) { setErr263(true); setLive(true); return; }
      setErr263(false); setNotifs(r.items); setLive(true); setTrunc263(!!r.truncated); });
    return () => { alive402 = false; };
  }, [user, demo, retry263]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    const onDown = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);
  const unread = notifs.filter((n) => !n.read).length;
  async function markAll() {
    const forUid402 = uid402; const ids = notifs.filter((n) => !n.read).map((n) => n.id);
    setNotifs((v) => v.map((n) => ids.includes(n.id) ? { ...n, read: true } : n));
    if (live && ids.length) { try { await markAllNotificationsRead(ids); } catch { if (uidRef402.current !== forUid402) return; setNotifs((v) => v.map((n) => ids.includes(n.id) ? { ...n, read: false } : n)); setErr263(true); } } // i263 rollback; overnight-local bell actions apply only to the account that started them, rollback touches only those rows
  }
  async function openRow(n: NotifDoc) {
    setOpen(false);
    if (!n.read) {
      const forUid402 = uid402; setNotifs((v) => v.map((x) => x.id === n.id ? { ...x, read: true } : x));
      if (live) { try { await markNotificationRead(n.id); } catch { if (uidRef402.current === forUid402) setNotifs((v) => v.map((x) => x.id === n.id ? { ...x, read: false } : x)); } } // i263 rollback; overnight-local only this row, never next account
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
            {err263 && <p className="notif73-empty" role="alert">{L263.err} <button type="button" style={{minHeight:44,fontWeight:800}} onClick={()=>setRetry263(x=>x+1)}>{L263.retry}</button></p>}
            {trunc263 && <p className="notif73-empty" role="status">{L263.trunc}</p>}
            {loading394 ? <div role="status" aria-busy="true" aria-label="Loading notifications" style={{padding:12}}><div className="skel393" style={{marginTop:0,width:"100%"}} aria-hidden="true"><i /><i /><i /></div></div> : notifs.length ? notifs.map((n) => (
              <Link key={n.id} href={safeInternalHref311(n.href)} onClick={() => openRow(n)}
                className={`notif73-row${n.read ? "" : " unread"}`}>
                <span className="notif73-ico"><LineIcon name={typeIcon(n)} size={16} /></span>
                <span className="notif73-txt">
                  <b>{n.text}</b>
                  <small>{n.when}</small>
                </span>
                {!n.read && <span className="notif73-dot" aria-hidden />}
              </Link>
            )) : err263 ? null : <p className="notif73-empty"><span className="notif163-emptyico"><LineIcon name="bell" size={18} /></span>{t("noNotif73")}</p>}
          </div>
          <Link href="/dashboard/notifications" onClick={()=>setOpen(false)} className="notif394-viewall">View all notifications</Link>
        </div>
      )}
    </span>
  );
}
