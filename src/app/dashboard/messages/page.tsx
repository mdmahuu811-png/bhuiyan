"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashShell } from "@/components/dash";
import { demoThreads } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { fetchMyThreads, fetchThreadMessages, sendMessageDoc } from "@/lib/store";
import { toast } from "@/components/widgets";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { MESSAGE_TEMPLATES, scanMessage, validAttachmentLink } from "@/lib/ops";

type Thread = { id: string; name: string; last: string; when: string; unread: number; live?: boolean };
function Inner() {
  const params = useSearchParams();
  const { user } = useAuth(); const { t, lang } = useLang();
  const [attach, setAttach] = useState("");
  const [threads, setThreads] = useState<Thread[]>(demoThreads);
  const [active, setActive] = useState<Thread>(demoThreads[0]);
  const [msgs, setMsgs] = useState<Record<string, { me: boolean; text: string }[]>>({
    t1: [{ me: false, text: "Assalamu alaikum! Logo file is ready." }, { me: true, text: "Wa alaikum assalam, posting tomorrow inshaAllah." }, { me: false, text: "Please share the live link once posted 🙏" }],
    t2: [{ me: false, text: "Eid post looks great, approving today." }], t3: [{ me: false, text: "Your verification is under review." }],
  });
  const [draft, setDraft] = useState(params.get("intent") === "negotiate" ? "Assalamu alaikum, I would like to discuss a custom package price." : "");
  const [note, setNote] = useState("");
  useEffect(() => {
    const to = params.get("to");
    if (to) { const th = { id: `to-${to}`, name: `@${to}`, last: "Start the conversation", when: "Now", unread: 0 }; setThreads((x) => [th, ...x.filter((y) => y.id !== th.id)]); setActive(th); }
  }, [params]);
  useEffect(() => {
    if (!user) return;
    fetchMyThreads(user.uid).then((live) => {
      if (live.length) setThreads((x) => [...live.map((l) => ({ ...l, when: "Saved", unread: 0, live: true })), ...x]);
    });
  }, [user]);
  async function openThread(th: Thread) {
    setActive(th);
    if (th.live && !msgs[th.id]) {
      const history = await fetchThreadMessages(th.id);
      if (history.length) setMsgs((m) => ({ ...m, [th.id]: history }));
    }
  }
  async function send() {
    if (!draft.trim()) return;
    const text = draft; setDraft("");
    setMsgs((m) => ({ ...m, [active.id]: [...(m[active.id] || []), { me: true, text }] }));
    if (user) {
      try { await sendMessageDoc(user.uid, active.id, active.name, text); setNote("Saved to your account ✓"); }
      catch { setNote("Shown locally — server save failed (Firestore permissions may block it)."); }
    } else setNote("Demo preview — log in to save messages to your account.");
    toast("Message sent");
  }
  return (
    <DashShell title="Messages" sub="Chat stays on-platform so orders, proof and payments stay protected.">
      <div className="panel msg-grid">
        <div style={{ borderRight: "1px solid var(--border)" }}>
          {threads.map((t) => (
            <button key={t.id} className={`thread ${active.id === t.id ? "on" : ""}`} onClick={() => openThread(t)}>
              <b>{t.name}</b>{t.unread > 0 && <span className="badge" style={{ marginLeft: 8 }}>{t.unread} new</span>}
              {t.live && <span className="badge green" style={{ marginLeft: 8 }}>saved</span>}
              <div style={{ color: "var(--gray)", fontSize: 14, marginTop: 4 }}>{t.last} · {t.when}</div>
            </button>))}
        </div>
        <div style={{ padding: 22 }}><h3 style={{ marginTop: 0 }}>{active.name}{" "}
          <Link href={`/report?type=creator&id=${encodeURIComponent(active.name)}`} style={{ fontSize: 13, color: "var(--gray)", fontWeight: 700 }}>🚩 {t("reportThis")}</Link></h3>
          {(msgs[active.id] || []).map((m, i) => <div key={i} className={`bubble ${m.me ? "me" : "them"}`}>{m.text}</div>)}
          {!(msgs[active.id] || []).length && <p style={{ color: "var(--gray)" }}>No messages yet — say salaam and share your brief.</p>}
          <div style={{ marginTop: 16 }}>
            <b style={{ fontSize: 14 }}>{t("msgTemplates")} ({lang})</b>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0 12px" }}>
              {MESSAGE_TEMPLATES[lang].map((tpl) => (
                <button key={tpl} className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: 13, textAlign: "left" }}
                  onClick={() => setDraft(tpl)}>{tpl}</button>))}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
              <input className="input" style={{ flex: 1, minWidth: 220 }} value={attach}
                onChange={(e) => setAttach(e.target.value)} placeholder="https://… (live post / logo file)"
                aria-label={t("msgAttach")} />
              <button className="btn btn-ghost" onClick={() => {
                const v = validAttachmentLink(attach);
                if (!v.ok) { toast(v.reason); return; }
                setDraft((d) => (d ? d + " " : "") + attach.trim()); setAttach("");
                toast("Link added — " + v.reason);
              }}>🔗 {t("msgAttachAdd")}</button>
            </div>
            {scanMessage(draft).length > 0 && (
              <div className="err" role="alert" style={{ marginBottom: 12 }}>
                <b>⚠ {t("msgSafety")}:</b>{" "}
                {scanMessage(draft).map((f) => f === "phone-number" ? t("msgSafetyPhone") : f === "off-platform" ? t("msgSafetyOff") : t("msgSafetyLink")).join(" ")}
              </div>)}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Write a message…" aria-label="Message" />
            <button className="btn btn-purple" onClick={send}>Send</button>
          </div>
          {note && <p style={{ fontSize: 13, color: "var(--gray)" }}>{note}</p>}
          <p style={{ fontSize: 13, color: "var(--gray)" }}>⚠ Never pay outside the platform — held-payment process only applies here.</p>
        </div>
      </div>
    </DashShell>
  );
}
export default function P() { return <Suspense><Inner /></Suspense>; }
