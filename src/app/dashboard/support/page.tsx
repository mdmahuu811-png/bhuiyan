"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DashShell, badgeCls, statusIcon401 } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { createTicketDoc, fetchMyTickets98, replyTicket, type TicketDoc } from "@/lib/store";
import { DemoBadge } from "@/components/widgets"; // i394 inline status
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { SUPPORT_REPLY_AIM } from "@/lib/legal"; // i317 one support-aim source

const demoTickets: TicketDoc[] = [
  { id: "demo-t1", subject: "Verification review status", category: "Verification", status: "open", body: "How long does verification take? (demo)", ownerUid: "", replies: [{ from: "Support", text: "Usually 1–2 working days after a complete profile. (demo)" }] },
  { id: "demo-t2", subject: "Payout to bKash", category: "Payments", status: "answered", body: "Can I change my payout number? (demo)", ownerUid: "", replies: [] },
];
const cats = ["General", "Payments", "Verification", "Orders", "Campaigns", "Account", "Report a problem"];

export default function P() {
  const { user, demo, loading } = useAuth(); const { t } = useLang();
  const [tickets, setTickets] = useState<TicketDoc[]>([]); const [ticketsLoading311, setTicketsLoading311] = useState(true); // i311 demo only guest
  const [live, setLive] = useState(false); const [loadErr232, setLoadErr232] = useState(false);
  const [f, setF] = useState({ subject: "", category: "General", body: "" });
  useEffect(() => { try { const sp = new URLSearchParams(window.location.search); const cat = sp.get("cat"); const subj = sp.get("subject"); // i314 support-in-context prefill, user still writes/sends
    if (cat && cats.includes(cat) || subj) setF((v) => ({ ...v, category: cat && cats.includes(cat) ? cat : v.category, subject: subj ? subj.slice(0, 120) : v.subject })); } catch {} }, []);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [retry394,setRetry394]=useState(0); const [replyBusy394,setReplyBusy394]=useState(""); const [status394, setStatus394] = useState<{msg:string;err?:boolean}|null>(null); // i394
  const uid402 = user?.uid ?? null; const uidRef402 = useRef<string|null>(uid402); uidRef402.current = uid402; // overnight-local support async applies only to the account that started it
  const [seenUid402, setSeenUid402] = useState(uid402);
  if (seenUid402 !== uid402) { setSeenUid402(uid402); if (seenUid402) { setF({ subject: "", category: "General", body: "" }); setReplyText({}); setStatus394(null); setBusy(false); setReplyBusy394(""); } } // overnight-local signed-in account switch: previous draft/replies/status never linger into next account (guest draft + URL prefill kept)
  useEffect(() => { // i311 alive-guard + uid reset, demo only guest
    if (loading) return;
    if (!user) { setTickets(demoTickets); setLive(false); setLoadErr232(false); setTicketsLoading311(false); return; }
    let alive311 = true;
    setTickets([]); setTicketsLoading311(true); setLoadErr232(false);
    fetchMyTickets98(user.uid).then((r) => { if (!alive311) return;
      setTickets(r.items); setLive(r.ok); setLoadErr232(!r.ok); setTicketsLoading311(false); });
    return () => { alive311 = false; };
  }, [user, loading, retry394]); // i394 retry
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.subject.trim() || !f.body.trim()) { setStatus394({msg:"Write a subject and details first.",err:true}); return; }
    setBusy(true); const forUid402 = uid402;
    const local: TicketDoc = { id: "local-" + Date.now(), subject: f.subject, category: f.category, status: "open", body: f.body, ownerUid: user?.uid ?? "", replies: [] };
    try {
      if (user) { local.id = await createTicketDoc(user.uid, { subject: f.subject, category: f.category, body: f.body }); if (uidRef402.current !== forUid402) return; setLive(true); setStatus394({msg:"Ticket sent — replies appear here in this thread."}) /* i267 no unproven email-reply promise */; }
      else setStatus394({msg:"Ticket noted in demo preview. Log in to send for real."});
      setTickets((v) => [local, ...v]); setF({ subject: "", category: "General", body: "" });
    } catch { if (uidRef402.current === forUid402) setStatus394({msg:"Could not save ticket. Draft kept below — check connection and try again.",err:true}); /* i311 no phantom local ticket */ }
    finally { if (uidRef402.current === forUid402) setBusy(false); }
  }
  async function reply(tk: TicketDoc) {
    const text = (replyText[tk.id] || "").trim(); if (!text || replyBusy394) return; setReplyBusy394(tk.id); const forUid402 = uid402;
    // i315 owner reply reopens closed/answered tickets (store does the same)
    const prev398 = tickets;
    setTickets(tickets.map((x) => x.id === tk.id ? { ...x, status: ["closed", "answered"].includes(x.status) ? "open" : x.status, replies: [...x.replies, { from: "You", text }] } : x));
    setReplyText({ ...replyText, [tk.id]: "" });
    try { // i397 busy must clear or every later reply is blocked
      if (user && live && !tk.id.startsWith("demo") && !tk.id.startsWith("local")) {
        try { await replyTicket(tk.id, user.name, text); if (uidRef402.current === forUid402) setStatus394({msg:"Reply sent"}); }
        catch { if (uidRef402.current !== forUid402) return; setTickets((v) => v.map((x) => x.id === tk.id ? (prev398.find((p) => p.id === tk.id) ?? x) : x)); setReplyText((r) => ({ ...r, [tk.id]: text })); setStatus394({msg:"Reply could not be sent — restored below, please try again.",err:true}); } // i398 no phantom reply; overnight-local rollback touches only this ticket, never next account
      } else setStatus394({msg:"Reply noted in demo preview. Log in to send for real."});
    } finally { if (uidRef402.current === forUid402) setReplyBusy394(""); }
  }
  return (
    <DashShell title={t("supportTickets")} sub={`Orders, payments, verification or safety — one thread per problem, answered here. Your case shows who replies next; replies appear in this thread. We aim to reply within ${SUPPORT_REPLY_AIM} — an aim, not a guarantee.`}>
      <div style={{ marginBottom: 14 }}><DemoBadge live={live} /></div>
      {status394 && <p className={status394.err?"err":"ok"} role={status394.err?"alert":"status"} aria-live="polite">{status394.msg}</p>}
      <p className="scam314" role="note">🛡 Iftopia will never ask for your bKash/Nagad PIN or OTP, and never asks you to pay to release payout. We only contact you inside Iftopia.</p>
      {/* i311 SupportMacrosPanel removed from promoter view (admin archive only) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(320px,100%),1fr))", gap: 22, alignItems: "start" }}>
        <form className="panel" onSubmit={submit}>
          <h3>✉️ {t("newTicket")}</h3>
          <label className="lbl" htmlFor="sup394-subject">Subject</label>
          <input id="sup394-subject" className="input" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="e.g. Proof approved but balance not updated" aria-label="Ticket subject" />
          <label className="lbl" htmlFor="sup394-cat" style={{ marginTop: 14 }}>Category</label>
          <select id="sup394-cat" className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="Ticket category">
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label className="lbl" htmlFor="sup394-body" style={{ marginTop: 14 }}>Details</label>
          <textarea id="sup394-body" className="input" rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })}
            placeholder="Order/campaign link, what happened, what you expected…" aria-label="Ticket details" />
          <button className="btn btn-lime" style={{ marginTop: 16, width: "100%" }} disabled={busy}>{busy ? "Sending…" : t("sendTicket")}</button>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>Urgent safety issue? Also see <Link href="/help" style={{ fontWeight: 700 }}>Help Centre</Link>. Never share passwords or OTPs in a ticket.</p>
        </form>
        <section className="panel">
          <h3>🧵 Your tickets {demo && !user ? "(demo)" : ""}</h3>
          {loadErr232 && <p className="err" role="alert">Tickets could not load — this is not an empty list. <button type="button" style={{minHeight:44,fontWeight:800}} onClick={()=>setRetry394(x=>x+1)}>Retry</button></p>}
          {ticketsLoading311 && user && <div role="status" aria-busy="true" aria-label="Loading tickets"><div className="skel393" style={{marginTop:0,width:"100%"}} aria-hidden="true"><i /><i /><i /></div></div>}
          {!ticketsLoading311 && !loadErr232 && user && !tickets.length && <div className="empty394" role="status"><img src={MASCOT_FINAL178} alt="" width={64} height={52} /><p>No tickets yet — need help? Write one on the left and replies will appear here.</p></div>}
          {tickets.map((tk) => (
            <article key={tk.id} style={{ borderTop: "1px solid var(--line)", padding: "16px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <b>{tk.subject}</b><span className={badgeCls(tk.status)}>{statusIcon401(tk.status)}{tk.status}</span>
              </div>
              <p style={{ color: "var(--gray)", fontSize: 13, margin: "4px 0" }}>{tk.category} · Case #{tk.id.slice(0, 8)} · <span className="badge amber">◷ {tk.replies.length && tk.replies[tk.replies.length - 1].from !== "You" ? "Waiting on you" : "Waiting on Iftopia"}</span></p>
              <p style={{ lineHeight: 1.65, margin: "6px 0" }}>{tk.body}</p>
              {tk.replies.map((r, i) => (
                <div key={i} className="ok" style={{ marginTop: 8 }}><b>{r.from}:</b> {r.text}</div>
              ))}
              <form style={{ display: "flex", gap: 8, marginTop: 12 }} onSubmit={(e)=>{e.preventDefault();reply(tk);}}>
                <input className="input" style={{ flex: 1 }} placeholder="Write a reply…" aria-label={`Reply to ${tk.subject}`}
                  value={replyText[tk.id] || ""} onChange={(e) => setReplyText({ ...replyText, [tk.id]: e.target.value })} />
                <button type="submit" className="btn btn-purple" disabled={!(replyText[tk.id]||"").trim()||replyBusy394===tk.id}>{replyBusy394===tk.id?"Sending…":t("reply")}</button>
              </form>
            </article>
          ))}
        </section>
      </div>
    </DashShell>
  );
}
