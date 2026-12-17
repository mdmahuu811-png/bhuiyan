"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashShell, badgeCls } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { createTicketDoc, fetchMyTickets98, replyTicket, type TicketDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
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
  const [busy, setBusy] = useState(false);
  useEffect(() => { // i311 alive-guard + uid reset, demo only guest
    if (loading) return;
    if (!user) { setTickets(demoTickets); setLive(false); setLoadErr232(false); setTicketsLoading311(false); return; }
    let alive311 = true;
    setTickets([]); setTicketsLoading311(true); setLoadErr232(false);
    fetchMyTickets98(user.uid).then((r) => { if (!alive311) return;
      setTickets(r.items); setLive(r.ok); setLoadErr232(!r.ok); setTicketsLoading311(false); });
    return () => { alive311 = false; };
  }, [user, loading]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.subject.trim() || !f.body.trim()) { toast("Write a subject and details first."); return; }
    setBusy(true);
    const local: TicketDoc = { id: "local-" + Date.now(), subject: f.subject, category: f.category, status: "open", body: f.body, ownerUid: user?.uid ?? "", replies: [] };
    try {
      if (user) { local.id = await createTicketDoc(user.uid, { subject: f.subject, category: f.category, body: f.body }); setLive(true); toast("Ticket sent — replies appear here in this thread.") /* i267 no unproven email-reply promise */; }
      else toast("Ticket noted in demo preview. Log in to send for real.");
      setTickets([local, ...tickets]); setF({ subject: "", category: "General", body: "" });
    } catch { toast("Could not save ticket (Firestore permissions may block it). Draft kept below."); /* i311 no phantom local ticket */ }
    finally { setBusy(false); }
  }
  async function reply(tk: TicketDoc) {
    const text = (replyText[tk.id] || "").trim(); if (!text) return;
    // i315 owner reply reopens closed/answered tickets (store does the same)
    setTickets(tickets.map((x) => x.id === tk.id ? { ...x, status: ["closed", "answered"].includes(x.status) ? "open" : x.status, replies: [...x.replies, { from: "You", text }] } : x));
    setReplyText({ ...replyText, [tk.id]: "" });
    if (user && live && !tk.id.startsWith("demo") && !tk.id.startsWith("local")) {
      try { await replyTicket(tk.id, user.name, text); toast("Reply sent"); }
      catch { toast("Reply shown on screen only — cloud sync failed."); }
    }
  }
  return (
    <DashShell title={`🎧 ${t("supportTickets")}`} sub={`Orders, payments, verification or safety — one thread per problem, answered here. Your case shows who replies next; replies appear in this thread. We aim to reply within ${SUPPORT_REPLY_AIM} — an aim, not a guarantee.`}>
      <div style={{ marginBottom: 14 }}><DemoBadge live={live} /></div>
      <p className="scam314" role="note">🛡 Iftopia will never ask for your bKash/Nagad PIN or OTP, and never asks you to pay to release payout. We only contact you inside Iftopia.</p>
      {/* i311 SupportMacrosPanel removed from promoter view (admin archive only) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(320px,100%),1fr))", gap: 22, alignItems: "start" }}>
        <form className="panel" onSubmit={submit}>
          <h3>✉️ {t("newTicket")}</h3>
          <label className="lbl">Subject</label>
          <input className="input" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="e.g. Proof approved but balance not updated" aria-label="Ticket subject" />
          <label className="lbl" style={{ marginTop: 14 }}>Category</label>
          <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="Ticket category">
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label className="lbl" style={{ marginTop: 14 }}>Details</label>
          <textarea className="input" rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })}
            placeholder="Order/campaign link, what happened, what you expected…" aria-label="Ticket details" />
          <button className="btn btn-lime" style={{ marginTop: 16, width: "100%" }} disabled={busy}>{busy ? "Sending…" : t("sendTicket")}</button>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>Urgent safety issue? Also see <Link href="/help" style={{ fontWeight: 700 }}>Help Centre</Link>. Never share passwords or OTPs in a ticket.</p>
        </form>
        <section className="panel">
          <h3>🧵 Your tickets {demo && !user ? "(demo)" : ""}</h3>
          {loadErr232 && <p className="err" role="alert">Tickets could not load — this is not an empty list. Check connection and refresh.</p>}
          {ticketsLoading311 && user && <p style={{ color: "var(--gray)" }} role="status">Loading tickets…</p>}
          {!ticketsLoading311 && !loadErr232 && user && !tickets.length && <p style={{ color: "var(--gray)" }}>No tickets yet.</p>}
          {tickets.map((tk) => (
            <article key={tk.id} style={{ borderTop: "1px solid var(--line)", padding: "16px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <b>{tk.subject}</b><span className={badgeCls(tk.status)}>{tk.status}</span>
              </div>
              <p style={{ color: "var(--gray)", fontSize: 13, margin: "4px 0" }}>{tk.category} · Case #{tk.id.slice(0, 8)} · <span className="badge amber">{tk.replies.length && tk.replies[tk.replies.length - 1].from !== "You" ? "Waiting on you" : "Waiting on Iftopia"}</span></p>
              <p style={{ lineHeight: 1.65, margin: "6px 0" }}>{tk.body}</p>
              {tk.replies.map((r, i) => (
                <div key={i} className="ok" style={{ marginTop: 8 }}><b>{r.from}:</b> {r.text}</div>
              ))}
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input className="input" style={{ flex: 1 }} placeholder="Write a reply…" aria-label={`Reply to ${tk.subject}`}
                  value={replyText[tk.id] || ""} onChange={(e) => setReplyText({ ...replyText, [tk.id]: e.target.value })} />
                <button className="btn btn-purple" onClick={() => reply(tk)}>{t("reply")}</button>
              </div>
            </article>
          ))}
        </section>
      </div>
    </DashShell>
  );
}
