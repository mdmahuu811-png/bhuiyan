"use client";
// Iteration 76: Ajgubi deep inner-state system — modal shell (dim
// backdrop, centered 610-640px panel, radius 16, padding 32, pinned
// footer Cancel outline + violet primary, Escape/outside/x close),
// custom dropdown (white radius 12, 40px options, selected lime +
// check, hover pale grey), skeleton blocks, Get Help modal and
// Portfolio Add Work Sample modal. Own code/copy, promoter-only.
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom"; // i294 modal escapes header backdrop-filter containing block
import { LineIcon } from "@/components/line-icon";
import { useLang } from "@/lib/i18n";
import { SegTabs74, Empty74 } from "@/components/ajgubi74";
import { toast } from "@/components/widgets";
import { useAuth } from "@/lib/auth";
import { createTicketDoc, fetchMyTickets, type TicketDoc } from "@/lib/store";

export function Modal76({ open, onClose, title, sub, children, footer, label }: {
  open: boolean; onClose: () => void; title: string; sub?: string;
  children: React.ReactNode; footer?: React.ReactNode; label?: string;
}) {
  const panel = useRef<HTMLDivElement>(null); const onClose398 = useRef(onClose); onClose398.current = onClose; // i398 inline onClose identity must not rerun focus effect (payout amount typing lost keyboard)
  const titleId211 = useId().replace(/:/g, ""); // i211 overlay labelled + focus trapped
  useEffect(() => {
    if (!open) return;
    const prev211 = document.activeElement as HTMLElement | null;
    const prevOverflow211 = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // i211 page behind overlay never scrolls
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose398.current(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const els = [...panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const firstEl = els[0], lastEl = els[els.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const first = panel.current?.querySelector<HTMLElement>("input,textarea,select,button:not(.modal76-x)");
    first?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow211; prev211?.focus?.(); };
  }, [open]); // i398
  if (!open) return null;
  return createPortal(
    <div className="modal76-back" role="dialog" aria-modal="true" aria-label={label || undefined} aria-labelledby={label ? undefined : titleId211}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal76" ref={panel}>
        <div className="modal76-head">
          <span><h3 id={titleId211}>{title}</h3>{sub && <p>{sub}</p>}</span>
          <button type="button" className="modal76-x" aria-label="Close" onClick={onClose}>
            <LineIcon name="x" size={20} /></button>
        </div>
        <div className="modal76-body">{children}</div>
        {footer && <div className="modal76-foot">{footer}</div>}
      </div>
    </div>, document.body);
}

export function Drop76({ value, onChange, options, label, placeholder }: {
  value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; label: string; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);
  const cur = options.find((o) => o.value === value);
  return (
    <div className="drop76" ref={ref}>
      <button type="button" className="drop76-btn" aria-haspopup="listbox" aria-expanded={open}
        aria-label={label} onClick={() => setOpen(!open)}>
        <span>{cur ? cur.label : placeholder || label}</span>
        <LineIcon name="chevron" size={17} />
      </button>
      {open && (
        <div className="drop76-menu" role="listbox" aria-label={label}>
          {options.map((o) => (
            <button type="button" key={o.value} role="option" aria-selected={o.value === value}
              className={`drop76-opt${o.value === value ? " sel" : ""}`}
              onClick={() => { onChange(o.value); setOpen(false); }}>
              {o.value === value && <LineIcon name="check" size={16} />}<span>{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Skeleton76({ rows = 3 }: { rows?: number }) {
  return (
    <div className="skel76" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="skel76-card" key={i}><i className="skel76-line w40" /><i className="skel76-line" /><i className="skel76-line w70" /></div>
      ))}
    </div>
  );
}

export function HelpModal76({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useLang();
  const L258 = { en:{guest:"You are not signed in. A ticket needs sign-in to reach Iftopia and receive a reply — without sign-in it is saved only on this device and no reply can reach you.",attach:"File names only — files are not uploaded here. Do not add passwords or payout details."},
    bn:{guest:"আপনি sign in করেননি। Ticket Iftopia-র কাছে পৌঁছাতে ও reply পেতে sign-in লাগবে — sign-in ছাড়া এটি শুধু এই device-এ save থাকবে, কোনো reply পৌঁছাবে না।",attach:"শুধু file-এর নাম — এখানে file upload হয় না। Password বা payout detail দেবেন না।"},
    hi:{guest:"आप sign in नहीं हैं। Ticket Iftopia तक पहुँचने और reply पाने के लिए sign-in चाहिए — बिना sign-in यह केवल इस device पर save रहेगा और कोई reply नहीं पहुँचेगा।",attach:"केवल file के नाम — यहाँ file upload नहीं होती। Password या payout detail न दें।"},
    ne:{guest:"तपाईं sign in गर्नुभएको छैन। Ticket Iftopia सम्म पुग्न र reply पाउन sign-in चाहिन्छ — sign-in बिना यो यही device मा मात्र save रहन्छ र कुनै reply पुग्दैन।",attach:"File का नाम मात्र — यहाँ file upload हुँदैन। Password वा payout detail नदिनुहोस्।"} }[lang] || {guest:"You are not signed in. A ticket needs sign-in to reach Iftopia and receive a reply — without sign-in it is saved only on this device and no reply can reach you.",attach:"File names only — files are not uploaded here. Do not add passwords or payout details."}; // i258 guest ticket honesty
  const { user } = useAuth();
  const [tab, setTab] = useState("new");
  const [cat, setCat] = useState("general");
  const [subject, setSubject] = useState(""); const [message, setMessage] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [tickets, setTickets] = useState<TicketDoc[]>([]);
  const [sending, setSending] = useState(false); const [help397, setHelp397] = useState<{msg:string;err?:boolean}|null>(null); const [ticketsLoading397, setTicketsLoading397] = useState(false); const [ticketsErr397, setTicketsErr397] = useState(false); // i397
  const valid = subject.trim().length >= 3 && message.trim().length >= 10;
  useEffect(() => {
    if (!open) return;
    if (user) { setTickets([]); setTicketsLoading397(true); setTicketsErr397(false); let alive311 = true; // i311 pass3 signed-in never sees device tickets
      fetchMyTickets(user.uid).then((rows) => { if (alive311) { setTickets(rows); setTicketsLoading397(false); } }).catch(() => { if (alive311) { setTicketsLoading397(false); setTicketsErr397(true); } });
      return () => { alive311 = false; }; }
    try {
      const local = JSON.parse(localStorage.getItem("bhuiyan-tickets83") || "[]") as TicketDoc[];
      setTickets(local);
    } catch { setTickets([]); }
  }, [open, user]);
  async function send() {
    if (!valid || sending) { if (!valid) setHelp397({msg:t("ticketNeed83"),err:true}); return; }
    setSending(true);
    const body = message.trim() + (files.length ? `\n[${t("attachments76")}: ${files.join(", ")}]` : "");
    const local: TicketDoc = { id: "local-" + Date.now(), subject: subject.trim(), category: cat, status: "open", body, ownerUid: user?.uid || "", replies: [] };
    try {
      if (user) {
        local.id = await createTicketDoc(user.uid, { subject: local.subject, category: cat, body });
        setHelp397({msg:t("ticketSent76")});
      } else {
        const prev = JSON.parse(localStorage.getItem("bhuiyan-tickets83") || "[]") as TicketDoc[];
        localStorage.setItem("bhuiyan-tickets83", JSON.stringify([local, ...prev].slice(0, 20)));
        setHelp397({msg:t("ticketDevice83")});
      }
    } catch {
      setHelp397({msg:t("ticketFail83"),err:true}); setSending(false); return; // i311 pass3 no phantom ticket, draft kept
    }
    setTickets((rows) => [local, ...rows.filter((r) => r.id !== local.id)]);
    setSubject(""); setMessage(""); setFiles([]); setSending(false); setTab("mine");
  }
  return (
    <Modal76 open={open} onClose={onClose} title={t("helpSupport76")} sub={t("helpSupportSub76")}
      footer={tab === "new" ? <>
        <button type="button" className="btn btn-ghost btn74" onClick={onClose}>{t("cancel76")}</button>
        <button type="button" className="btn btn-purple btn74" disabled={!valid || sending} onClick={send}>
          <LineIcon name="send" size={17} />{sending ? t("loading79") : t("sendMessage76")}</button>
      </> : <button type="button" className="btn btn-ghost btn74" onClick={onClose}>{t("cancel76")}</button>}>
      <div className="tabs74" style={{ marginBottom: 18 }}>
        <SegTabs74 label={t("helpSupport76")} value={tab} onChange={setTab} tabs={[
          { id: "new", label: t("newTicket76"), icon: "upload" },
          { id: "mine", label: t("myTickets76"), icon: "receipt", count: ticketsLoading397 ? undefined : tickets.length },
        ]} />
      </div>
      {help397 && <p className={help397.err ? "err" : "ok"} role={help397.err ? "alert" : "status"}>{help397.msg}</p>}
      {tab === "new" ? (
        <div className="form76">
          {!user && <p className="ov83-hint" role="status" style={{ marginTop: 0 }}>{L258.guest}</p>}
          <label className="pf73-lbl">{t("category76")}</label>
          <Drop76 label={t("category76")} value={cat} onChange={setCat} options={[
            { value: "general", label: t("generalQ76") },
            { value: "payout", label: t("payoutQ76") },
            { value: "campaign", label: t("campaignQ76") },
            { value: "account", label: t("accountQ76") },
          ]} />
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="help-subject">{t("subject76")} *</label>
            <input id="help-subject" className="pf73-input" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="help-message">{t("message76")} *</label>
            <textarea id="help-message" className="pf73-input pf73-area help298-area" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} /></div>
          {!valid && (subject || message) ? <p className="ov83-hint" role="status">{t("ticketNeed83")}</p> : null}
          <label className="pf73-lbl">{t("attachments76")}</label>
          <label className="dropzone76 help298-drop">
            <LineIcon name="upload" size={26} /><span>{files.length ? files.join(", ") : t("uploadFiles76")}</span>
            <input type="file" multiple hidden aria-label={t("attachments76")}
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5).map((f) => f.name))} />
          </label>
          <p className="ov83-hint">{L258.attach}</p>
        </div>
      ) : ticketsLoading397 ? <div className="skel393" role="status" aria-busy="true" aria-label="Loading tickets"><i /><i /><i /></div>
      : ticketsErr397 ? <p className="err" role="alert">{t("ticketFail83")}</p>
      : tickets.length ? (
        <div className="ov83-tickets">
          {tickets.map((tk) => (
            <div className="ov83-ticket" key={tk.id}>
              <span style={{ flex: 1, minWidth: 0 }}><b>{tk.subject}</b><small>{tk.category} · {tk.body.slice(0, 90)}</small></span>
              <span className="badge amber">{tk.status}</span>
            </div>
          ))}
        </div>
      ) : <Empty74 icon="receipt" title={t("noTickets76")} sub={t("noTicketsSub76")} />}
    </Modal76>
  );
}

export function PortfolioAddModal76({ open, onClose, onAdd }: {
  open: boolean; onClose: () => void;
  onAdd: (item: { title: string; url: string; platform: string }) => void;
}) {
  const { t } = useLang();
  const [title, setTitle] = useState(""); const [desc, setDesc] = useState("");
  const [platform, setPlatform] = useState("Facebook");
  const [url, setUrl] = useState(""); const [thumb, setThumb] = useState("");
  const [views, setViews] = useState(""); const [likes, setLikes] = useState(""); const [comments, setComments] = useState("");
  const [featured, setFeatured] = useState(false);
  const valid = title.trim().length >= 3 && /^https:\/\//.test(url.trim());
  return (
    <Modal76 open={open} onClose={onClose} title={t("addWork76")} sub={t("addWorkSub76")}
      footer={<>
        <button type="button" className="btn btn-ghost btn74" onClick={onClose}>{t("cancel76")}</button>
        <button type="button" className="btn btn-purple btn74" disabled={!valid}
          onClick={() => { onAdd({ title: title.trim(), url: url.trim(), platform }); toast(t("sampleAdded76")); onClose(); }}>
          <LineIcon name="upload" size={17} />{t("addSample76")}</button>
      </>}>
      <div className="form76">
        <div className="pf73-field"><label className="pf73-lbl" htmlFor="pw-title">{t("title76")} *</label>
          <input id="pw-title" className="pf73-input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="pf73-field"><label className="pf73-lbl" htmlFor="pw-desc">{t("description76")}</label>
          <textarea id="pw-desc" className="pf73-input pf73-area" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
        <label className="pf73-lbl">{t("platform76")}</label>
        <Drop76 label={t("platform76")} value={platform} onChange={setPlatform}
          options={["Facebook", "YouTube", "TikTok"].map((p) => ({ value: p, label: p }))} />
        <div className="pf73-field"><label className="pf73-lbl" htmlFor="pw-url">{t("contentUrl76")} *</label>
          <span className="pf73-inwrap"><LineIcon name="share" size={17} />
            <input id="pw-url" className="pf73-input" type="url" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} /></span></div>
        <div className="pf73-field"><label className="pf73-lbl" htmlFor="pw-thumb">{t("thumbnailUrl76")}</label>
          <span className="pf73-inwrap"><LineIcon name="image" size={17} />
            <input id="pw-thumb" className="pf73-input" type="url" placeholder="https://…" value={thumb} onChange={(e) => setThumb(e.target.value)} /></span></div>
        <div className="grid3-76">
          {([[t("views76"), views, setViews], [t("likes76"), likes, setLikes], [t("comments76"), comments, setComments]] as const).map(([label, v, set]) => (
            <div className="pf73-field" key={label}><label className="pf73-lbl">{label}</label>
              <input className="pf73-input" type="number" min={0} value={v} onChange={(e) => set(e.target.value)} aria-label={label} /></div>
          ))}
        </div>
        <label className="check76">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          <span>{t("featured76")}</span>
        </label>
      </div>
    </Modal76>
  );
}
