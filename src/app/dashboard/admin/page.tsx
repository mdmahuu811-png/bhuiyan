"use client";
// i308 Admin Control — A-to-Z admin, mobile-first. Shell/sidebar unchanged;
// everything lives inside this page. Real queues first, old preview
// panels collapsed at the bottom. Money figures are admin-entered only.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DashShell } from "@/components/dash";
import { badgeCls, categories, accruedFor, safeHttpHref311 } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { DemoBadge, toast } from "@/components/widgets";
import { AdminTriage } from "@/components/lifecycle";
import { triageItem } from "@/lib/lifecycle";
import { RIGHT_ROWS, DEFAULT_RIGHTS, type RightsMap } from "@/lib/proof";
import { validateAssetPack } from "@/lib/control";
import {
  fetchPendingUsers, fetchAdminCampaigns, setVerification, setCampaignStatus,
  fetchAdminTickets, setTicketStatus, replyTicket, fetchAdminDisputes,
  saveAnnouncement, fetchAdminReports, setReportStatus, logAudit, fetchAuditLogs,
  fetchPublicHealth, selectApplication239, updatePayoutStatus98, payoutStatus98,
  orderMoneyState98, orderMoneyState311, centsOf250,
  adminCreateCampaign308, adminUpdateCampaign308, fetchAdminApplications308,
  rejectApplication308, shortlistApplication308, fetchAdminOrders308,
  setCountedViews308, requestRevision308, decideExtension308, decideCancel308,
  fetchAdminPayouts308, createNotification308, fetchAdminUsers308,
  setPublicVisible308, setSuspended308, fetchDeletionRequests308, markDeletionHandled308,
  fetchAdminContactMessages308, setContactStatus308, fetchAdminReviews308, fetchAnnouncement,
  deleteReview308, resolveDispute308,
  type PendingUser, type AdminCampaign, type TicketDoc, type DisputeDoc,
  type ReportDoc, type AuditEntry, type AppDoc, type OrderDoc, type PayoutDoc,
  type AdminUser308, type DeletionReq308, type ContactMsg308, type AdminReview308,
  type CampaignForm308,
} from "@/lib/store";
import { AdminOpsPanel, LaunchPanel, SupportMacrosPanel, GoNoGoPanel, GrowthImplPanel, ConsolidationPanel } from "@/components/ops18";
import { EnterprisePanel, RegionalPanel, Year2Panel, SliceCPanel, SliceDEPanel } from "@/components/ops19";
import { SliceAB20Panel, Grok20Panel, StatesDispute20Panel, Remediation20Panel } from "@/components/ops20";
import { SliceC21Panel, I18nCoverage21Panel, Vendor21Panel } from "@/components/ops21";
import { SliceD22Panel, At24Panel, Mobile22Panel } from "@/components/ops22";
import { GateE23Panel, Trust23Panel, Seo23Panel } from "@/components/ops23";
import { Fork24Panel, Simple24Panel } from "@/components/ops24";
import { Mino25Panel, Trust25Panel } from "@/components/ops25";
import { Search26Panel, Asset26Panel } from "@/components/ops26";
import { Header27Panel, Campaign27Panel } from "@/components/ops27";
import { Lang28Panel, Order28Panel } from "@/components/ops28";
import { Checkout29Panel, Glossary29Panel } from "@/components/ops29";
import { Dash30Panel, Trust30Panel, Seo30Panel, Onboard30Panel } from "@/components/ops30";
import { Wordmark31Panel, Camp31Panel, Entry31Panel, Duck31Panel } from "@/components/ops31";
import { Camp32Panel, Word32Panel, Read32Panel, Mist32Panel } from "@/components/ops32";
import { Fund33Panel, Order33Panel, Icon33Panel, Qwen33Panel, Mist33Panel } from "@/components/ops33";
import { Pay34Panel, Proof34Panel, Splash34Panel, Mist34Panel } from "@/components/ops34";
import { Disp35Panel, Share35Panel, Mist35Panel } from "@/components/ops35";
import { Ver36Panel, Brand36Panel, Mist36Panel } from "@/components/ops36";
import { Notif37Panel, Supp37Panel, Masc37Panel } from "@/components/ops37";
import { Adm38Panel, Sec38Panel, Dash38Panel } from "@/components/ops38";
import { Pro39Panel, Price39Panel, Search39Panel } from "@/components/ops39";
import { Creator40Panel, Camp40Panel, Onboard40Panel, Mobile40Panel } from "@/components/ops40";
import { Data41Panel, Settings41Panel, Auth41Panel, Poe41Panel } from "@/components/ops41";
import { Dash42Panel, Order42Panel, Browse42Panel, Arena42Panel } from "@/components/ops42";
import { Checkout43Panel, Chat43Panel, Perp43Panel, Arena43Panel } from "@/components/ops43";
import { Payout44Panel, Dispute44Panel, Verify44Panel, Chat44Panel } from "@/components/ops44";
import { Notif45Panel, Support45Panel, Admin45Panel, Chat45Panel } from "@/components/ops45";
import { Priv46Panel, Analytics46Panel, Chat46Panel } from "@/components/ops46";
import { Ref47Panel, Pro47Panel, Price47Panel, Chat47Panel } from "@/components/ops47";

const CSS308 = `
.adm308{max-width:100%;overflow-x:clip;scroll-padding-bottom:140px} /* i309 clip preserves sticky; i311 sticky bar never covers fields */
.adm308-tabs{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:6px 6px 12px;scroll-padding-inline:8px;scrollbar-width:none;position:sticky;top:calc(64px + env(safe-area-inset-top));z-index:6;background:var(--canvas54,#faf9fc);box-shadow:0 6px 14px rgba(42,16,101,.06);-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent);mask-image:linear-gradient(90deg,#000 92%,transparent)} /* i309 below site header, scroll cue */
.adm308-tabs::-webkit-scrollbar{display:none}
.adm308-tab{flex:0 0 auto;min-height:48px;padding:10px 18px;border-radius:999px;border:1px solid var(--border);background:#fff;font-weight:800;font-size:15px;cursor:pointer;white-space:nowrap}
.adm308-tab.on{background:var(--purple,#6217ee);color:#fff;border-color:transparent}
.adm308 .panel{padding:20px;margin-bottom:16px;max-width:100%}
.adm308-card{border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:16px;margin-bottom:12px;max-width:100%;overflow-wrap:anywhere}
.adm308-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.adm308-acts .btn{flex:1 1 140px;min-height:48px;padding:10px 14px;font-size:15px}
.adm308-form{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.adm308-form label{font-weight:700;font-size:14px;display:flex;flex-direction:column;gap:6px}
.adm308 input,.adm308 select,.adm308 textarea{font-size:16px!important;max-width:100%}
.adm308-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:16px}
.adm308-kpi{background:#fff;border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;overflow-wrap:anywhere}
.adm308-kpi b{font-size:24px;display:block}
.adm308-kpi span{color:var(--gray);font-size:13px}
.adm308-muted{color:#475569;font-size:14px;line-height:1.6;overflow-wrap:anywhere} /* i311 empty-state contrast + payout summary wrap */
html[data-theme="dark"] .adm308-muted{color:#b6c2d9}
.adm308-form{padding-bottom:96px} /* i311 spacer above sticky create bar */
.adm308-sticky{position:sticky;bottom:0;background:#fff;padding:12px 0 calc(12px + env(safe-area-inset-bottom));z-index:5;border-top:1px solid var(--border);box-shadow:0 -8px 20px rgba(42,16,101,.08)}
.adm308-sticky .btn{width:100%;min-height:52px;font-size:16px}
/* i308 desktop polish + dark theme: same pattern, prettier at every size */
.adm308 .panel{border-radius:20px;box-shadow:0 10px 30px rgba(42,16,101,.06)}
.adm308 .panel h3{font-size:20px;letter-spacing:-.01em;margin-bottom:6px}
.adm308-tab{transition:.15s;box-shadow:0 2px 8px rgba(42,16,101,.05)}
.adm308-tab:hover{border-color:var(--purple);color:var(--purple-deep)}
.adm308-tab.on{background:linear-gradient(135deg,var(--purple),var(--purple-deep));color:#fff;box-shadow:0 8px 20px rgba(98,23,238,.28)}
.adm308-card{background:#fff;box-shadow:0 4px 16px rgba(42,16,101,.05);transition:.15s}
.adm308-card:hover{border-color:#ddd6fe;box-shadow:0 10px 26px rgba(42,16,101,.09)}
.adm308-kpi{border-top:4px solid var(--purple);box-shadow:0 6px 18px rgba(42,16,101,.05)}
.adm308-kpi:nth-child(2n){border-top-color:var(--lime-dark)}
.adm308-kpi b{color:var(--purple-dark)}
.adm308 .badge{vertical-align:2px}
@media(min-width:1024px){.adm308 .panel{padding:28px}.adm308-card{padding:20px 22px}
 .adm308-kpis{gap:14px}.adm308-kpi{padding:20px}.adm308-kpi b{font-size:28px}
 .adm308-form{gap:16px}.adm308-tabs{padding-bottom:14px}}
html[data-theme="dark"] .adm308 .panel,html[data-theme="dark"] .adm308-card,
html[data-theme="dark"] .adm308-kpi,html[data-theme="dark"] .adm308-tab{background:#17142b;border-color:#2e2a45;color:#f1f5f9}
html[data-theme="dark"] .adm308-kpi b{color:#c4b5fd}
html[data-theme="dark"] .adm308-tab.on{background:linear-gradient(135deg,var(--purple),var(--purple-deep));color:#fff}
html[data-theme="dark"] .adm308-sticky{background:#17142b}
html[data-theme="dark"] .adm308-card:hover{border-color:#4c3a7d;box-shadow:0 12px 30px rgba(0,0,0,.45)}
@media(min-width:720px){.adm308-form{grid-template-columns:repeat(2,minmax(0,1fr))}.adm308-wide{grid-column:1/-1}
 .adm308-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}.adm308-acts .btn{flex:0 1 auto}}
/* i309 tap targets, focus, desktop tab wrap */
.adm308-card a:not(.btn){display:inline-flex;align-items:center;min-height:44px;padding:0 4px}
.adm308 :focus-visible{outline:3px solid var(--purple);outline-offset:2px}
.adm308-acts .pay{flex:1 1 140px;min-height:48px;font-size:15px}
.adm308-err{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:14px;padding:14px 16px;margin-bottom:14px;line-height:1.6}
html[data-theme="dark"] .adm308-tabs{background:#12101f}
html[data-theme="dark"] .adm308-err{background:#2a1215;border-color:#7f1d1d;color:#fecaca}
@media(min-width:901px){.adm308-tabs{top:67px}}
@media(min-width:1024px){.adm308-tabs{flex-wrap:wrap;overflow:visible;-webkit-mask-image:none;mask-image:none}}
@media(prefers-reduced-motion:reduce){.adm308-tab,.adm308-card{transition:none}.adm308-card:hover{transform:none}} /* i313 motion parity */
`;
const TABS308 = [
  ["overview", "🏠 Overview"], ["campaigns", "📣 Campaigns"], ["applications", "📨 Applications"],
  ["orders", "🎬 Orders & Proof"], ["payouts", "💰 Payouts"], ["promoters", "👥 Promoters"],
  ["support", "🎧 Support"], ["more", "🧰 More"],
] as const;
type Tab308 = (typeof TABS308)[number][0];
const money308 = (cents: number) => "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const safeHref309 = safeHttpHref311; // i311 shared sanitizer
const ERR309: Record<string, string> = {
  "campaign-numbers-required": "Budget, slots and rate must be real numbers above 0 (slots a whole number, rate at least $0.01).",
  "campaign-title-brand-required": "Title and brand are required.",
  "campaign-brief-required-live": "Write the brief before going live.",
  "campaign-deadline-required-live": "Set a future deadline before going live.",
  "campaign-logo-required-live": "Add the public https logo link before going live.",
  "campaign-deadline-invalid": "Deadline date is invalid.",
  "campaign-assetpack-invalid": "Check logo link (public https), colour, tagline and don'ts length.",
  "slots-below-selected": "Slots cannot go below already-selected promoters.",
  "campaign-full": "All slots are already selected.",
  "campaign-not-open": "Campaign is not live/open.",
  "campaign-deadline-passed": "Campaign deadline has passed.",
  "application-not-rejectable": "That application is no longer waiting (already decided). Refreshing…",
  "application-not-shortlistable": "That application is no longer waiting. Refreshing…",
  "application-not-selectable": "That application is no longer waiting. Refreshing…",
  "proof-not-submitted309": "Proof has not been submitted yet (or already decided).",
  "amount-above-cap309": "Amount is above the per-promoter cap (budget ÷ slots). Lower it or edit the campaign budget/slots first.",
  "amount-needs-views309": "Enter the counted views first — amount cannot be above $0 with 0 views.",
  "order-already-paid": "This order is already paid — views/amount are locked.",
  "order-in-dispute309": "This order is in dispute — resolve the dispute first.",
  "order-closed309": "This order is closed/cancelled.",
  "dispute-already-resolved309": "That dispute was already resolved. Refreshing…",
  "payout-terminal-failed309": "That payout already failed and the balance was returned — it cannot be changed.",
  "payout-terminal-paid268": "That payout is already paid — it cannot be changed.",
  "promoter-not-verified309": "Only verified promoters can be shown publicly. Verify first.",
  "promoter-suspended315": "This promoter is suspended — unsuspend them before showing their profile publicly.",
  "cannot-suspend-self315": "You cannot suspend your own admin account.",
  "revision-note-required": "Write the revision reason first.",
  "cancel-not-pending309": "No pending cancellation request on this order.",
  "extension-not-pending309": "That extension request is no longer pending.",
  "order-money-released309": "Earnings are already released/paid — this order cannot be cancelled.",
  "firestore-timeout": "Network is slow — the change may still have saved. Refresh and check before retrying.",
  "payout-allocation-stale": "Balance doesn't cover this payout from approved orders — investigate, or mark it failed. It was NOT marked paid.",
  "amount-below-paid311": "Amount is below what was already paid out on this order — it cannot go lower.",
  "cap-unknown311": "Per-promoter cap is unknown (budget/slots missing on the order snapshot). Fix campaign budget/slots, or confirm the override.",
  "brief-changed-since-application": "Campaign terms changed since this promoter applied. Confirm to select under the updated terms.",
  "dispute-close-blocked311": "This order already has paid/available money — closing without release is blocked. Release earnings instead.",
  "campaign-status-invalid313": "That campaign status is not allowed.",
  "campaign-not-found": "Campaign no longer exists. Refreshing…",
  "application-not-found": "Application no longer exists. Refreshing…",
  "order-not-found": "Order no longer exists. Refreshing…",
  "dispute-not-found": "Dispute no longer exists. Refreshing…",
  "payout-not-found": "Payout no longer exists. Refreshing…",
  "ticket-not-found": "Ticket no longer exists. Refreshing…",
  "invalid-views-amount": "Counted views and amount must be real numbers, 0 or above (views a whole number).",
  "dispute-order-mismatch313": "Dispute and order do not match — refresh and check before deciding.",
  // i319 friendly bn/en errors (English / বাংলা)
  "promoter-suspended-select319": "This promoter is suspended — unsuspend them before selecting. / এই প্রমোটার সাসপেন্ড করা আছেন — সিলেক্ট করার আগে আনসাসপেন্ড করুন।",
  "dispute-reason-required319": "Write the decision reason first (at least 3 characters). / আগে সিদ্ধান্তের কারণ লিখুন (কমপক্ষে ৩ অক্ষর)।",
  "dispute-amount-confirm-required319": "Confirm the amount at stake before deciding. / সিদ্ধান্তের আগে টাকার পরিমাণ নিশ্চিত করুন।",
  "dispute-amount-changed319": "The order amount changed since this screen loaded — refresh and confirm the new amount. / এই স্ক্রিন লোডের পর অর্ডারের টাকা বদলেছে — রিফ্রেশ করে নতুন পরিমাণ নিশ্চিত করুন।",
  "dispute-release-no-proof319": "No proof on this order — earnings cannot be released without proof. / এই অর্ডারে প্রমাণ নেই — প্রমাণ ছাড়া টাকা ছাড়া যাবে না।",
  "dispute-order-terminal319": "This order is already paid/closed — it cannot enter dispute again. / এই অর্ডার ইতিমধ্যে পেইড/বন্ধ — আবার ডিসপিউটে যাবে না।",
  "dispute-use-resolve319": "Use the dispute decision buttons (reason + amount required). / ডিসপিউটের সিদ্ধান্ত বাটন ব্যবহার করুন (কারণ + টাকা লাগবে)।",
  "ticket-status-admin-only319": "Only admin can mark a ticket answered/closed. / শুধু অ্যাডমিন টিকিট answered/closed করতে পারবেন।",
  "ticket-not-yours319": "That ticket belongs to another promoter. / এই টিকিট অন্য প্রমোটারের।",
  "admin-note-rules-pending319": "Views/amount saved, but the internal note was NOT saved — publish the new Firestore rules (adminNotes) first. / ভিউ/টাকা সেভ হয়েছে, কিন্তু ভেতরের নোট সেভ হয়নি — আগে নতুন Firestore rules (adminNotes) পাবলিশ করুন।",
  "deletion-not-requested313": "No pending deletion request for this promoter. Refreshing…",
  "campaign-idempotency-mismatch311": "This create form was already submitted with different details. Close and reopen the form to create another campaign.",
};
const errText309 = (err: unknown) => ERR309[(err as Error)?.message || ""] || ((err as Error)?.message || "sync error — check connection/permissions");
const emptyForm308 = (): CampaignForm308 => ({
  title: "", brand: "", category: categories[0].name, desc: "", budget: 0,
  creatorsNeeded: 1, ratePerMillion: 0, platform: "Facebook · TikTok · YouTube",
  deadlineDate: "", funded: false, status: "draft",
  assetPack: { logoLink: "", colour: "", tagline: "", donts: "" },
  rights: { ...DEFAULT_RIGHTS },
});

export default function P() {
  const { user, role } = useAuth();
  const isAdmin = role === "admin";
  const [tab, setTab] = useState<Tab308>("overview");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const busyRef309 = useRef(false); // i309 synchronous double-click guard
  const refreshSeq309 = useRef(0);
  const [loadErr309, setLoadErr309] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<PendingUser[]>([]);
  const [camps, setCamps] = useState<AdminCampaign[]>([]);
  const [apps, setApps] = useState<AppDoc[]>([]);
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [payouts, setPayouts] = useState<PayoutDoc[]>([]);
  const [users, setUsers] = useState<AdminUser308[]>([]);
  const [tickets, setTickets] = useState<TicketDoc[]>([]);
  const [disputes, setDisputes] = useState<DisputeDoc[]>([]);
  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [contact, setContact] = useState<ContactMsg308[]>([]);
  const [reviews, setReviews] = useState<AdminReview308[]>([]);
  const [deletions, setDeletions] = useState<DeletionReq308[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [health, setHealth] = useState<{ campaigns: boolean; promoters: boolean; announcement: boolean } | null>(null);
  const [ann, setAnn] = useState({ on: false, text: "" });
  const [tmpl, setTmpl] = useState(0);
  const [form, setForm] = useState<CampaignForm308>(emptyForm308());
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [viewsIn, setViewsIn] = useState<Record<string, string>>({});
  const [amtIn, setAmtIn] = useState<Record<string, string>>({});
  const [reply, setReply] = useState<Record<string, string>>({});
  const [disputeReason319, setDisputeReason319] = useState<Record<string, string>>({}); // i319 required decision reason
  const [notifTo, setNotifTo] = useState("");
  const [trunc311, setTrunc311] = useState<string[]>([]);
  const [archiveOpen311, setArchiveOpen311] = useState(false); // i311 lazy archive panels
  const campKeyRef311 = useRef(""); const notifNonceRef311 = useRef(0);
  const newCampKey311 = () => { campKeyRef311.current = Date.now().toString(36) + Math.random().toString(36).slice(2, 12); };
  const [notifText, setNotifText] = useState("");

  const refresh = useCallback(async () => {
    const seq309 = ++refreshSeq309.current; // i309 older refresh never overwrites newer
    const jobs309: [string, () => Promise<unknown>, (v: never) => void][] = [
      ["verification queue", fetchPendingUsers, setPending as (v: never) => void],
      ["campaigns", fetchAdminCampaigns, setCamps as (v: never) => void],
      ["applications", fetchAdminApplications308, setApps as (v: never) => void],
      ["orders", fetchAdminOrders308, setOrders as (v: never) => void],
      ["payouts", fetchAdminPayouts308, setPayouts as (v: never) => void],
      ["promoters", fetchAdminUsers308, setUsers as (v: never) => void],
      ["tickets", fetchAdminTickets, setTickets as (v: never) => void],
      ["disputes", fetchAdminDisputes, setDisputes as (v: never) => void],
      ["reports", fetchAdminReports, setReports as (v: never) => void],
      ["contact inbox", fetchAdminContactMessages308, setContact as (v: never) => void],
      ["reviews", fetchAdminReviews308, setReviews as (v: never) => void],
      ["deletion requests", fetchDeletionRequests308, setDeletions as (v: never) => void],
      ["audit log", fetchAuditLogs, setAudit as (v: never) => void],
      ["site health", fetchPublicHealth, setHealth as (v: never) => void],
      ["announcement", fetchAnnouncement, ((v: { on: boolean; text: string } | null) => { if (v) setAnn(v); }) as (v: never) => void],
    ];
    const results309 = await Promise.allSettled(jobs309.map(([, fn]) => fn()));
    if (refreshSeq309.current !== seq309) return;
    const failed309: string[] = []; const truncs311: string[] = [];
    results309.forEach((r, i) => {
      if (r.status === "fulfilled") { jobs309[i][2](r.value as never);
        if ((r.value as { truncated311?: boolean })?.truncated311) truncs311.push(jobs309[i][0]); }
      else failed309.push(jobs309[i][0]); // i309 failure is shown, never fake-empty
    });
    setTrunc311(truncs311);
    setLoadErr309(failed309);
    setLoaded(true);
  }, []);
  useEffect(() => { if (isAdmin) refresh(); }, [isAdmin, refresh]);
  useEffect(() => { try { const a = JSON.parse(localStorage.getItem("bhuiyan-announcement") || "null"); if (a) setAnn(a); } catch {} }, []);

  async function act(label: string, target: string, fn: () => Promise<void>,
    notify?: { uid: string; icon: string; text: string; href?: string }, detail309 = "") {
    if (busyRef309.current) return; // i309 same-tick double click cannot duplicate writes
    busyRef309.current = true;
    setBusy(label + target);
    try {
      await fn();
      let notifyFailed309 = false;
      if (notify?.uid) { try {
        const once311 = /^(application\.select|payout\.(paid|failed))/.test(label); // i314 reject/verify/proof can legitimately repeat after reapply/re-verify/correction
        await createNotification308(notify.uid, notify.icon, notify.text, notify.href,
          once311 ? label + ":" + target : `${label}:${target}:${Date.now().toString(36)}${++notifNonceRef311.current}`); // i311 once-only dedupe, repeatable nonce
      } catch { notifyFailed309 = true; } }
      const e = await logAudit(user?.uid || "admin", user?.name || "Admin", label, target, detail309);
      setAudit((prev) => [e, ...prev.filter((x) => x.id !== e.id)]);
      toast(notifyFailed309 ? "Done ✔ " + label + " (promoter notification failed — tell them manually)" : "Done ✔ " + label,
        notifyFailed309 ? "error" : undefined);
      if (/reject|revision/.test(label)) setNotes((m) => ({ ...m, [target]: "" })); // i313 extension/cancel never wipe a typed note
      if (label.startsWith("dispute.")) setDisputeReason319((m) => ({ ...m, [target]: "" })); // i319 reason consumed
      if (/proof\.approve|views\.update/.test(label)) {
        setViewsIn((m) => { const n = { ...m }; delete n[target]; return n; });
        setAmtIn((m) => { const n = { ...m }; delete n[target]; return n; });
      }
      await refresh();
    } catch (err) {
      toast("Failed: " + errText309(err), "error");
      await refresh(); // i309 stale UI resyncs after a rejected transition
    } finally { busyRef309.current = false; setBusy(""); }
  }
  const confirm309 = (msg: string) => typeof window === "undefined" || window.confirm(msg); // i309 phone mis-tap guard
  const match = (o: unknown) => !q.trim() ||
    JSON.stringify(o).toLowerCase().includes(q.trim().toLowerCase());
  const appliedCount = useMemo(() => {
    const m = new Map<string, number>();
    apps.filter((a) => ["applied", "selected"].includes(a.status)) // i309 withdrawn/rejected are not waiting applicants
      .forEach((a) => m.set(a.campaignId, (m.get(a.campaignId) || 0) + 1));
    return m;
  }, [apps]);
  const stats = useMemo(() => ({
    promoters: users.length,
    liveCamps: camps.filter((c) => c.status === "live").length,
    pendingApps: apps.filter((a) => a.status === "applied").length,
    pendingProofs: orders.filter((o) => /proof submitted|proof_submitted|submitted|under review/i.test(o.status)).length,
    pendingPayouts: payouts.filter((p) => payoutStatus98(p.status) === "pending"),
    paidTotal: payouts.filter((p) => payoutStatus98(p.status) === "paid")
      .reduce((s, p) => s + centsOf250(p), 0),
    openTickets: tickets.filter((t) => t.status === "open").length,
    openDisputes: disputes.filter((d) => d.status === "open").length,
  }), [users, camps, apps, orders, payouts, tickets, disputes]);

  if (!isAdmin) return ( // i264 non-admin never sees demo queue/actions
    <DashShell title="Admin" sub="Admin access only.">
      <div className="panel"><h3>No admin access</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>This account is not an admin, so no queues or actions are shown. Admin access is owner-only and cannot be requested or applied for.</p>
      </div>
    </DashShell>);

  const formDirty309 = showForm && !!(form.title.trim() || form.brand.trim() || form.desc.trim());
  const discardForm309 = () => !formDirty309 || confirm309("Discard the unsaved campaign form?");
  const saveCampaign = () => act(editId ? "campaign.update" : "campaign.create", editId || form.title, async () => {
    const errs = form.assetPack ? validateAssetPack(form.assetPack) : [];
    if (errs.length) throw new Error("Check logo link (public https) / colour / tagline length");
    if (editId) {
      const cur = camps.find((c) => c.id === editId);
      await adminUpdateCampaign308(editId, form, cur?.selected || 0);
    } else { if (!campKeyRef311.current) newCampKey311(); await adminCreateCampaign308(form, campKeyRef311.current); }
    newCampKey311(); // i311 regenerate after success
    setShowForm(false); setEditId(null); setForm(emptyForm308());
  });
  const editCampaign = (c: AdminCampaign, clone = false) => {
    if (!discardForm309()) return;
    if (clone) newCampKey311(); // i311 clone gets fresh idempotency key
    setForm({
      title: clone ? c.title + " (copy)" : c.title, brand: c.brand,
      category: c.category || categories[0].name, desc: c.desc || "",
      budget: c.budget || 0, creatorsNeeded: c.creatorsNeeded || 1,
      ratePerMillion: c.ratePerMillion || 0, platform: c.platform || "Facebook · TikTok · YouTube",
      deadlineDate: c.deadlineDate || "", funded: !!c.funded,
      status: clone ? "draft" : c.status,
      assetPack: c.assetPack || { logoLink: "", colour: "", tagline: "", donts: "" },
      rights: c.rights || { ...DEFAULT_RIGHTS },
    });
    setEditId(clone ? null : c.id); setShowForm(true); setTab("campaigns");
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const downloadCsv308 = () => {
    const rows = [["id", "promoterUid", "method", "account", "holder", "amountUSD", "status", "createdAt"],
      ...payouts.map((p) => [p.id, p.ownerUid || "", p.method, p.account, p.holderName || "",
        (centsOf250(p) / 100).toFixed(2), p.status, p.createdAt || ""])];
    const cell309 = (c: string) => `"${(/^[=+\-@\t\r]/.test(String(c)) ? "'" + String(c) : String(c)).replace(/"/g, '""')}"`; // i309 spreadsheet formula-injection guard
    const csv = "\uFEFF" + rows.map((r) => r.map(cell309).join(",")).join("\n"); // BOM: Bengali names open correctly in Excel
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "iftopia-payouts.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    logAudit(user?.uid || "admin", user?.name || "Admin", "payout.csv-export", "payouts", `${payouts.length} rows`).catch(() => {}); // i309 exporting account details is audited
  };

  return (
    <DashShell title="Admin Control" sub="Campaigns, applications, proof, views, payouts — everything from here, phone-friendly.">
      <style>{CSS308}</style>
      <div className="adm308">
        <div style={{ marginBottom: 10 }}><DemoBadge live={loaded && !loadErr309.length} /></div>
        {loadErr309.length > 0 && <div className="adm308-err" role="alert">
          ⚠️ Could not load: {loadErr309.join(", ")}. Those sections may be incomplete — this is a connection/permission problem, not an empty queue.
          {loadErr309.includes("contact inbox") && <> Contact inbox specifically: the published Firebase rules likely predate the <b>contactMessages</b> admin-read rule in the repo — publish the current firestore.rules in Firebase Console. Other sections keep working.</>}
          <div className="adm308-acts"><button className="btn btn-ghost" onClick={() => refresh()}>↻ Retry loading</button></div>
        </div>}
        {loaded && trunc311.length > 0 &&
          <p className="adm308-muted" role="status">⚠️ Truncated: {trunc311.join(", ")} reached the load limit — showing the first batch only; totals/search/CSV cover loaded records.</p>}
        <nav className="adm308-tabs" aria-label="Admin sections">
          {TABS308.map(([id, label]) => (
            <button key={id} className={`adm308-tab ${tab === id ? "on" : ""}`}
              aria-pressed={tab === id} onClick={() => { setTab(id); setQ(""); }} /* i313 search is per-section */>{label}</button>
          ))}
        </nav>
        <input className="input" type="search" enterKeyHint="search" style={{ marginBottom: 14 }} placeholder="🔎 Search this section…"
          aria-label="Search admin queues" value={q} onChange={(e) => setQ(e.target.value)} />
        {!loaded && <p className="adm308-muted">Loading admin data…</p>}

        {tab === "overview" && <>
          <div className="adm308-kpis">
            <div className="adm308-kpi"><b>{stats.promoters}</b><span>Promoters</span></div>
            <div className="adm308-kpi"><b>{stats.liveCamps}</b><span>Live campaigns</span></div>
            <div className="adm308-kpi"><b>{stats.pendingApps}</b><span>Applications waiting</span></div>
            <div className="adm308-kpi"><b>{stats.pendingProofs}</b><span>Proofs to review</span></div>
            <div className="adm308-kpi"><b>{stats.pendingPayouts.length}</b><span>Payouts waiting</span></div>
            <div className="adm308-kpi"><b>{money308(stats.pendingPayouts.reduce((s, p) => s + centsOf250(p), 0))}</b><span>Payout pending total</span></div>
            <div className="adm308-kpi"><b>{money308(stats.paidTotal)}</b><span>Total paid out</span></div>
            <div className="adm308-kpi"><b>{stats.openTickets + stats.openDisputes}</b><span>Open tickets + disputes</span></div>
          </div>
          <AdminTriage items={[
            ...disputes.map((d) => triageItem("dispute", d.id, d.reason, d.status)),
            ...reports.map((r) => triageItem("report", r.id, r.reason + " · " + (r.targetName || r.targetId), r.status)),
            ...tickets.map((tk) => triageItem("ticket", tk.id, tk.subject, tk.status)),
            ...pending.map((u) => triageItem("verification", u.uid, u.name + " · " + u.category, u.status)),
            ...camps.filter((c) => c.status !== "live").map((c) => triageItem("campaign", c.id, c.title, c.status)),
          ]} />
          <div className="panel"><h3>Site health</h3>
            <p className="adm308-muted">{health
              ? `Campaigns ${health.campaigns ? "✔" : "✖"} · Promoters ${health.promoters ? "✔" : "✖"} · Announcement ${health.announcement ? "✔" : "—"}`
              : "Checking…"}</p>
            <div className="adm308-acts">
              <button className="btn btn-purple" onClick={() => { if (!discardForm309()) return; newCampKey311(); setShowForm(true); setEditId(null); setForm(emptyForm308()); setTab("campaigns"); }}>＋ New Campaign</button>
              <button className="btn btn-ghost" onClick={() => refresh()}>↻ Refresh data</button>
            </div>
          </div>
        </>}

        {tab === "campaigns" && <>
          <div className="panel"><h3>Campaign moderation</h3>
            <p className="adm308-muted">Create, edit, clone, go live, pause or close campaigns. Draft = only you see it. Test with a draft first.</p>
            <div className="adm308-acts">
              <button className="btn btn-purple" onClick={() => { if (showForm && !discardForm309()) return; if (!showForm) newCampKey311(); setShowForm(!showForm); setEditId(null); setForm(emptyForm308()); }}>
                {showForm ? "Close form" : "＋ New Campaign"}</button>
            </div>
            {showForm && <div style={{ marginTop: 16 }}>
              <h4>{editId ? "Edit campaign" : "New campaign"}</h4>
              {editId && <p className="adm308-muted">⚠️ Changing title/brief/rate creates a new brief version — already-selected promoters keep their agreed order terms.</p>}
              <div className="adm308-form">
                <label>Title<input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Logo promotion for…" /></label>
                <label>Brand<input className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Brand name" /></label>
                <label>Category<select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map((c) => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}</select></label>
                <label>Platform<input className="input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} /></label>
                <label>Budget (USD)<input className="input" type="number" inputMode="decimal" min="0" value={form.budget || ""} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></label>
                <label>Promoter slots<input className="input" type="number" inputMode="numeric" min="1" value={form.creatorsNeeded || ""} onChange={(e) => setForm({ ...form, creatorsNeeded: Number(e.target.value) })} /></label>
                <label>Rate per 1M counted views (USD)<input className="input" type="number" inputMode="decimal" min="0" step="0.01" value={form.ratePerMillion || ""} onChange={(e) => setForm({ ...form, ratePerMillion: Number(e.target.value) })} /></label>
                <label>Deadline<input className="input" type="date" value={form.deadlineDate} onChange={(e) => setForm({ ...form, deadlineDate: e.target.value })} /></label>
                <label>Status<select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {[...new Set([form.status, "draft", "live", "paused", "closed", "completed", "cancelled"])].map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
                <label>Funded?<select className="input" value={form.funded ? "yes" : "no"} onChange={(e) => setForm({ ...form, funded: e.target.value === "yes" })}>
                  <option value="no">Not funded yet</option><option value="yes">Funded ✔</option></select></label>
                <label className="adm308-wide">Brief / description<textarea className="input" rows={4} value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                  placeholder="Logo placement, duration, what promoters must do…" /></label>
                <label className="adm308-wide">Logo link (public https, no upload)<input className="input" inputMode="url" value={form.assetPack?.logoLink || ""}
                  onChange={(e) => setForm({ ...form, assetPack: { ...(form.assetPack!), logoLink: e.target.value } })} placeholder="https://…" /></label>
                <label>Brand colour<input className="input" value={form.assetPack?.colour || ""} placeholder="#6d28d9"
                  onChange={(e) => setForm({ ...form, assetPack: { ...(form.assetPack!), colour: e.target.value } })} /></label>
                <label>Tagline<input className="input" value={form.assetPack?.tagline || ""}
                  onChange={(e) => setForm({ ...form, assetPack: { ...(form.assetPack!), tagline: e.target.value } })} /></label>
                <label className="adm308-wide">Don&apos;ts<input className="input" value={form.assetPack?.donts || ""}
                  onChange={(e) => setForm({ ...form, assetPack: { ...(form.assetPack!), donts: e.target.value } })} placeholder="Never cover the logo, no competitor logos…" /></label>
              </div>
              <h4 style={{ marginTop: 16 }}>Usage rights</h4>
              <div className="adm308-form">
                {RIGHT_ROWS.map((r) => (
                  <label key={r.key}>{r.label}<select className="input" value={form.rights?.[r.key] || "optional"}
                    onChange={(e) => setForm({ ...form, rights: { ...(form.rights as RightsMap), [r.key]: e.target.value as RightsMap[typeof r.key] } })}>
                    <option value="included">Included</option><option value="optional">Optional</option><option value="unavailable">Unavailable</option>
                  </select></label>
                ))}
              </div>
              <div className="adm308-sticky">
                <button className="btn btn-purple" disabled={!!busy} onClick={saveCampaign}>
                  {editId ? "💾 Save campaign" : "💾 Create campaign"}</button>
              </div>
            </div>}
          </div>
          {camps.filter(match).map((c) => (
            <div className="adm308-card" key={c.id}>
              <b>{c.title}</b> <span className={badgeCls(c.status)}>{c.status}</span>
              <div className="adm308-muted">{c.brand} · {c.category} · {c.platform}<br />
                Budget ${c.budget.toLocaleString("en-US")} · Rate ${c.ratePerMillion ?? "—"}/1M views · {c.funded ? "Funded ✔" : "Not funded"}<br />
                Slots {c.selected || 0}/{c.creatorsNeeded || 0} selected · {appliedCount.get(c.id) || 0} applied
                {c.deadlineDate ? ` · Deadline ${c.deadlineDate}` : ""}</div>
              <div className="adm308-acts">
                <button className="btn btn-ghost" onClick={() => editCampaign(c)}>✏️ Edit</button>
                <button className="btn btn-ghost" onClick={() => editCampaign(c, true)}>📄 Clone</button>
                {c.status !== "live" && <button className="btn btn-lime" disabled={!!busy}
                  onClick={() => { if (confirm309(`Go live with "${c.title}"? Promoters will see it and can apply.`)) act("campaign.live", c.id, () => setCampaignStatus(c.id, "live")); }}>✔ Go live</button>}
                {c.status === "live" && <button className="btn btn-ghost" disabled={!!busy}
                  onClick={() => act("campaign.paused", c.id, () => setCampaignStatus(c.id, "paused"))}>⏸ Pause</button>}
                {c.status !== "closed" && <button className="btn btn-ghost" disabled={!!busy}
                  onClick={() => { if (confirm309(`Close "${c.title}"? It will disappear from Browse Campaigns.`)) act("campaign.closed", c.id, () => setCampaignStatus(c.id, "closed")); }}>🗄 Close</button>}
              </div>
            </div>
          ))}
          {loaded && q.trim() && camps.length > 0 && !camps.filter(match).length && <p className="adm308-muted">No campaigns match “{q}”.</p>}
          {loaded && !camps.length && <p className="adm308-muted">No campaigns yet — tap ＋ New Campaign and save a draft to test.</p>}
        </>}

        {tab === "applications" && <div className="panel"><h3>Applications</h3>
          <p className="adm308-muted">Select fills a slot and creates the order automatically. Rejected promoters may reapply.</p>
          {apps.filter(match).map((a) => {
            const u = users.find((x) => x.uid === a.creatorUid);
            const camp311 = camps.find((c) => c.id === a.campaignId);
            const briefState311 = !a.briefVersion?.startsWith("bv2-") ? "legacy"
              : camp311 && a.briefVersion !== camp311.briefVersion ? "changed" : "current"; // i311
            return <div className="adm308-card" key={a.id}>
              <b>{u?.name || a.creatorName || "Promoter"}</b> <span className={badgeCls(a.status)}>{a.status}</span>
              {u?.suspended && <span className="badge amber">⛔ Suspended</span>}
              {a.shortlisted308 && <span className="badge green"> ⭐ shortlisted</span>}
              {briefState311 === "changed" && <span className="badge amber"> ⚠️ terms changed since application</span>}
              {briefState311 === "legacy" && <span className="badge gray"> brief version unknown (legacy)</span>}
              <div className="adm308-muted">Campaign: {a.campaignTitle}<br />
                {u ? `@${u.username} · ${u.category} · ${u.platforms.join(", ")} · ${u.verified ? "Verified ✔" : "Not verified"}` : a.creatorUid}
                {a.expectedViews ? <><br />Expected views: {a.expectedViews}</> : null}
                {a.pitch ? <><br />Pitch: {a.pitch}</> : null}
                {a.platformLink ? <><br /><a href={safeHref309(a.platformLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>Channel link ↗</a></> : null}
                {u && Object.entries(u.socials).filter(([, v]) => v).map(([k, v]) => (
                  <span key={k}> · <a href={safeHref309(v)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{k} ↗</a></span>))}
                {a.reason ? <><br />Reason: {a.reason}</> : null}
              </div>
              {a.status === "applied" && <>
                <input className="input" style={{ marginTop: 10 }} placeholder="Reject reason (optional)"
                  aria-label="Reject reason" value={notes[a.id] || ""}
                  onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} />
                <div className="adm308-acts">
                  <button className="btn btn-lime" disabled={!!busy || !!u?.suspended}
                    title={u?.suspended ? "Suspended — unsuspend before selecting / সাসপেন্ড করা আছে — আগে আনসাসপেন্ড করুন" : undefined}
                    aria-disabled={!!u?.suspended} onClick={() => {
                    const camp314 = camps.find((c) => c.id === a.campaignId);
                    if (camp314 && !camp314.funded && !confirm309("This campaign is NOT marked funded. Selecting creates a real payout liability. Continue?")) return; // i314
                    if (u && !u.verified && !confirm309("This promoter is not verified yet. Select anyway?")) return;
                    const override311 = briefState311 === "changed";
                    if (override311 && !confirm309("Campaign terms changed since this promoter applied. Select them under the UPDATED terms?")) return;
                    act("application.select" + (override311 ? ".brief-override" : ""), a.id,
                    async () => { await selectApplication239(user?.uid || "admin", a.id, { overrideBrief311: override311 }); },
                    { uid: a.creatorUid, icon: "🎉", text: `You were selected for "${a.campaignTitle}"${override311 ? " under the updated campaign terms — please re-check the brief, rate and deadline" : ""}. Post the logo and submit proof from your order.`, href: "/dashboard/orders" });
                  }}>
                    ✔ Select promoter</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("application.shortlist", a.id,
                    () => shortlistApplication308(a.id, !a.shortlisted308))}>{a.shortlisted308 ? "☆ Unshortlist" : "⭐ Shortlist"}</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("application.reject", a.id,
                    () => rejectApplication308(a.id, notes[a.id] || ""),
                    { uid: a.creatorUid, icon: "📨", text: `Your application for "${a.campaignTitle}" was not selected this time.${notes[a.id]?.trim() ? " Reason: " + notes[a.id].trim() : ""} You may apply again or to other campaigns.`, href: "/dashboard/campaigns" })}>
                    Reject</button>
                </div>
                {u?.suspended && <p className="adm308-muted" style={{ marginTop: 8 }}>⛔ Select is disabled: this promoter is suspended. Unsuspend them in the Promoters tab before selecting. / সিলেক্ট বন্ধ আছে: এই প্রমোটার সাসপেন্ড করা। সিলেক্টের আগে Promoters ট্যাব থেকে আনসাসপেন্ড করুন।</p>}
                </>}
            </div>;
          })}
          {loaded && q.trim() && apps.length > 0 && !apps.filter(match).length && <p className="adm308-muted">No applications match “{q}”.</p>}
          {loaded && !apps.length && <p className="adm308-muted">No applications yet.</p>}
        </div>}

        {tab === "orders" && <div className="panel"><h3>Orders &amp; proof review</h3>
          <p className="adm308-muted">Check the live proof, enter the real counted views, confirm the amount, then approve — earnings move to the promoter&apos;s available balance. Corrections allowed until paid.</p>
          {orders.filter(match).map((o) => {
            const camp = camps.find((c) => c.id === o.campaignId);
            const cap = camp ? camp.budget / Math.max(1, camp.creatorsNeeded || 1) : 0;
            const views = viewsIn[o.id] !== undefined && viewsIn[o.id] !== "" ? Number(viewsIn[o.id]) : (o.countedViews || 0); // i309 cleared input keeps saved views, never zeroes them
            const capCents309 = o.capCents309 && o.capCents309 > 0 ? o.capCents309 : Math.floor(cap * 100);
            const suggested = o.ratePerMillion ? accruedFor(views, o.ratePerMillion, capCents309 > 0 ? capCents309 / 100 : cap) : 0;
            const amt = amtIn[o.id] !== undefined && amtIn[o.id] !== "" ? Number(amtIn[o.id])
              : suggested > 0 ? suggested : centsOf250(o) / 100; // i309 missing campaign/rate never zeroes a saved amount
            const paid = orderMoneyState98(o.status) === "paid";
            const paidCents311 = o.paidCents311 || 0;
            return <div className="adm308-card" key={o.id}>
              <b>{o.campaignTitle || o.title}</b> <span className={badgeCls(o.status)}>{o.status}</span>
              {paidCents311 > 0 && <span className="badge green"> 💰 {money308(paidCents311)} already paid out</span>}
              <div className="adm308-muted">Promoter: {o.withName} · Rate ${o.ratePerMillion ?? "—"}/1M
                {` · Snapshot cap ${o.capCents309 ? money308(o.capCents309) : "unknown"}`}{camp ? ` · Campaign cap $${cap.toFixed(2)}` : ""} · Counted views: {(o.countedViews || 0).toLocaleString("en-US")}
                · Amount: {money308(centsOf250(o))}{o.deliveryDate ? ` · Due ${o.deliveryDate}` : ""}</div>
              {(o.proofLink || o.proof?.liveLink) && <div className="adm308-muted">
                Proof: <a href={safeHref309(o.proof?.liveLink || o.proofLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>live post ↗</a>
                {o.proof?.screenshotLink ? <> · <a href={safeHref309(o.proof.screenshotLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>screenshot ↗</a></> : null}
                {o.proof ? <><br />Placement: {o.proof.placement} · Logo {o.proof.logoSeconds}s
                  · Disclosure {o.proof.disclosureShown ? "✔" : "✖"} · Pinned comment {o.proof.pinnedComment ? "✔" : "✖"}</> : null}
              </div>}
              {o.viewLedger308?.length ? <div className="adm308-muted">
                View ledger: {o.viewLedger308.map((l) => `${l.date}: ${l.views.toLocaleString("en-US")}`).join(" · ")}</div> : null}
              {o.adminNote && <div className="adm308-muted">Admin note: {o.adminNote}</div>}
              {o.extensions.filter((e) => e.status === "requested").map((e) => {
                const idx = o.extensions.indexOf(e);
                return <div key={idx} className="adm308-muted" style={{ marginTop: 8 }}>
                  ⏳ Extension requested to {e.newDate}: {e.reason}
                  <div className="adm308-acts">
                    <button className="btn btn-lime" disabled={!!busy} onClick={() => act("order.extension.confirm", o.id,
                      () => decideExtension308(o, idx, true),
                      { uid: o.creatorUid, icon: "⏳", text: `Deadline extended to ${e.newDate} for "${o.campaignTitle || o.title}".`, href: "/dashboard/orders" })}>Confirm extension</button>
                    <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("order.extension.decline", o.id,
                      () => decideExtension308(o, idx, false))}>Decline</button>
                  </div></div>;
              })}
              {o.cancelRequestStatus === "requested" && <div className="adm308-muted" style={{ marginTop: 8 }}>
                🚫 Promoter requested cancellation.
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("order.cancel.approve", o.id,
                    () => decideCancel308(o, true),
                    { uid: o.creatorUid, icon: "🚫", text: `Your order "${o.campaignTitle || o.title}" was cancelled.`, href: "/dashboard/orders" })}>Approve cancel</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("order.cancel.reject", o.id,
                    () => decideCancel308(o, false))}>Reject cancel</button>
                </div></div>}
              {!paid && <>
                <div className="adm308-form" style={{ marginTop: 12 }}>
                  <label>Counted views<input className="input" type="number" inputMode="numeric" min="0"
                    value={viewsIn[o.id] ?? (o.countedViews || "")}
                    onChange={(e) => setViewsIn({ ...viewsIn, [o.id]: e.target.value })} /></label>
                  <label>Amount (USD) — suggested ${suggested.toFixed(2)}<input className="input" type="number"
                    inputMode="decimal" min="0" step="0.01" placeholder={suggested.toFixed(2)}
                    value={amtIn[o.id] ?? ""} onChange={(e) => setAmtIn({ ...amtIn, [o.id]: e.target.value })} /></label>
                  <label className="adm308-wide">Note / revision reason<input className="input"
                    value={notes[o.id] || ""} onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })}
                    placeholder="e.g. views checked on live link / logo too small, fix placement" /></label>
                </div>
                {!o.proofLink && !o.proof?.liveLink && <p className="adm308-muted">No proof submitted yet — approve/revision unlock after the promoter submits the live link. You can still save counted views.</p>}
                <div className="adm308-acts">
                  <button className="btn btn-lime" disabled={!!busy || (!o.proofLink && !o.proof?.liveLink)} onClick={() => {
                    if (!Number.isFinite(views) || views < 0 || !Number.isFinite(amt) || amt < 0) { toast("Failed: " + ERR309["invalid-views-amount"], "error"); return; } // i313 NaN never reaches store
                    if (paidCents311 > 0 && Math.round(amt * 100) > centsOf250(o) && !confirm309(`This order already paid out ${money308(paidCents311)}. Increase its amount to ${money308(Math.round(amt * 100))}?`)) return;
                    if (suggested > 0 && Math.abs(amt - suggested) > Math.max(0.01, suggested * 0.1) && !confirm309(`Amount $${amt.toFixed(2)} differs from views×rate suggestion $${suggested.toFixed(2)}. Continue?`)) return; // i314 extra-zero typo guard
                    const capOverride311 = capCents309 <= 0 && amt > 0;
                    if (capOverride311 && !confirm309("Per-promoter cap is UNKNOWN for this order. Approve this amount anyway (override)?")) return;
                    act("order.proof.approve" + (capOverride311 ? ".cap-override" : ""), o.id,
                    () => setCountedViews308(o, Math.floor(views), Math.round(amt * 100), notes[o.id] || "", true, capCents309, capOverride311),
                    { uid: o.creatorUid, icon: "✅", text: `Proof approved for "${o.campaignTitle || o.title}" — ${money308(Math.round(amt * 100))} is now in your available balance.`, href: "/dashboard/earnings" }, `${Math.floor(views)} views, ${money308(Math.round(amt * 100))}`); }}>
                    ✔ Approve proof + views</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => {
                    if (!Number.isFinite(views) || views < 0 || !Number.isFinite(amt) || amt < 0) { toast("Failed: " + ERR309["invalid-views-amount"], "error"); return; } // i313
                    if (paidCents311 > 0 && Math.round(amt * 100) > centsOf250(o) && !confirm309(`This order already paid out ${money308(paidCents311)}. Increase its amount to ${money308(Math.round(amt * 100))}?`)) return;
                    if (suggested > 0 && Math.abs(amt - suggested) > Math.max(0.01, suggested * 0.1) && !confirm309(`Amount $${amt.toFixed(2)} differs from views×rate suggestion $${suggested.toFixed(2)}. Continue?`)) return; // i314 extra-zero typo guard
                    const capOverride311 = capCents309 <= 0 && amt > 0;
                    if (capOverride311 && !confirm309("Per-promoter cap is UNKNOWN for this order. Save this amount anyway (override)?")) return;
                    act("order.views.update" + (capOverride311 ? ".cap-override" : ""), o.id,
                    () => setCountedViews308(o, Math.floor(views), Math.round(amt * 100), notes[o.id] || "", false, capCents309, capOverride311));
                  }}>
                    Save views only</button>
                  <button className="btn btn-ghost" disabled={!!busy || (!o.proofLink && !o.proof?.liveLink)} onClick={() => act("order.revision", o.id,
                    () => requestRevision308(o.id, notes[o.id] || ""),
                    { uid: o.creatorUid, icon: "🔁", text: `Revision requested for "${o.campaignTitle || o.title}": ${notes[o.id] || ""}`, href: "/dashboard/orders" })}>
                    🔁 Request revision</button>
                </div></>}
              {paid && <p className="adm308-muted">Paid — views/amount locked.</p>}
            </div>;
          })}
          {loaded && q.trim() && orders.length > 0 && !orders.filter(match).length && <p className="adm308-muted">No orders match “{q}”.</p>}
          {loaded && !orders.length && <p className="adm308-muted">No orders yet — select an application to create the first order.</p>}
        </div>}

        {tab === "payouts" && <div className="panel"><h3>Payout requests</h3>
          <p className="adm308-muted">Pay by bKash / Nagad / Binance outside the site, then mark paid here. Failed returns the amount to the promoter&apos;s balance. Account details are shown only in this queue — keep them private.</p>
          <div className="adm308-kpis">
            <div className="adm308-kpi"><b>{stats.pendingPayouts.length}</b><span>Waiting</span></div>
            <div className="adm308-kpi"><b>{money308(stats.pendingPayouts.reduce((s, p) => s + centsOf250(p), 0))}</b><span>Pending total</span></div>
            <div className="adm308-kpi"><b>{money308(stats.paidTotal)}</b><span>Total paid</span></div>
            <div className="adm308-kpi"><b>{payouts.length}</b><span>All requests</span></div>
          </div>
          <div className="adm308-acts" style={{ marginBottom: 12 }}>
            <button className="btn btn-ghost" onClick={downloadCsv308}>⬇ Export CSV</button>
          </div>
          {payouts.filter(match).map((p) => {
            const st = payoutStatus98(p.status);
            const u = users.find((x) => x.uid === p.ownerUid);
            // i311 pre-pay check from loaded orders+payouts (shared classifier)
            const gross311 = orders.filter((o) => o.creatorUid === p.ownerUid && orderMoneyState311(o.status) === "available")
              .reduce((sum, o) => sum + centsOf250(o), 0);
            const held311 = payouts.filter((x) => x.ownerUid === p.ownerUid && ["pending", "unknown", "paid"].includes(payoutStatus98(x.status)))
              .reduce((sum, x) => sum + centsOf250(x), 0);
            const avail311 = Math.max(0, gross311 - held311 + (st === "pending" ? centsOf250(p) : 0));
            const over311 = st === "pending" && centsOf250(p) > avail311 && !trunc311.includes("orders") && !trunc311.includes("payouts"); // i313 truncated gross never blocks; allocation tx is the real lock
            return <div className="adm308-card" key={p.id}>
              <b>{money308(centsOf250(p))}</b> <span className={badgeCls(p.status)}>{p.status}</span>
              <div className="adm308-muted">{p.method} · {p.account}{p.holderName ? ` · ${p.holderName}` : ""}
                <br />Promoter: {u ? `${u.name} (@${u.username})` : p.ownerUid}
                {p.reference ? ` · Ref ${p.reference}` : ""}{p.createdAt ? ` · ${p.createdAt.slice(0, 10)}` : ""}
                <br />Promoter gross (available orders): {money308(gross311)} · pending+paid payouts: {money308(held311)} · recomputed available for this request: {money308(avail311)}
                {over311 && <><br /><b style={{ color: "#b91c1c" }}>⚠️ Request exceeds recomputed available balance — Mark Paid disabled. Investigate or mark failed.</b></>}</div>
              {st === "pending" && <div className="adm308-acts">
                <button className="btn btn-lime" disabled={!!busy || over311} onClick={() => { if (!confirm309(`Mark ${money308(centsOf250(p))} to ${p.method} ${p.account} as PAID? Only do this after sending the money.`)) return; act("payout.paid", p.id,
                  () => updatePayoutStatus98(p.id, "paid"),
                  { uid: p.ownerUid || "", icon: "💰", text: `Payout sent: ${money308(centsOf250(p))} to your ${p.method}.`, href: "/dashboard/earnings" }, `${money308(centsOf250(p))} ${p.method} •••${p.account.slice(-3)}`); }}> // i314 audit never stores full account
                  ✔ Mark paid</button>
                {p.status.toLowerCase() !== "processing" && <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("payout.processing", p.id,
                  () => updatePayoutStatus98(p.id, "processing"))}>Processing</button>}
                <button className="btn btn-ghost" disabled={!!busy} onClick={() => { if (!confirm309("Mark this payout FAILED? The amount returns to the promoter balance and this cannot be undone.")) return; act("payout.failed", p.id,
                  () => updatePayoutStatus98(p.id, "failed"),
                  { uid: p.ownerUid || "", icon: "⚠️", text: `Your ${p.method} payout could not be completed and the amount returned to your balance. Check your payout details and request again.`, href: "/dashboard/earnings" }, `${money308(centsOf250(p))} ${p.method}`); }}>
                  Mark failed</button>
              </div>}
            </div>;
          })}
          {loaded && q.trim() && payouts.length > 0 && !payouts.filter(match).length && <p className="adm308-muted">No payouts match “{q}”.</p>}
          {loaded && !payouts.length && <p className="adm308-muted">No payout requests yet.</p>}
        </div>}

        {tab === "promoters" && <>
          <div className="panel"><h3>Verification queue</h3><p className="adm308-muted">Promoter verified ✔ badge unlocks after approval. Check channels before approving.</p>
            {pending.filter(match).map((u) => { const full313 = users.find((x) => x.uid === u.uid); return (
              <div className="adm308-card" key={u.uid}>
                <b>{u.name}</b> <span className={badgeCls(u.status)}>{u.status}</span>
                {full313?.suspended && <span className="badge amber">⛔ Suspended</span>}
                <div className="adm308-muted">@{u.username} · {u.category} · {u.location}
                  {full313?.platforms?.length ? <> · {full313.platforms.join(", ")}</> : null}
                  {full313 && Object.entries(full313.socials).filter(([, v]) => v).map(([k, v]) => (
                    <span key={k}> · <a href={safeHref309(v)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{k} ↗</a></span>))}
                  {full313?.bio ? <><br />{full313.bio}</> : null}
                  {u.appeal314 ? <><br />Appeal: {u.appeal314}</> : null}
                  {!full313 && <><br />Channel links not in loaded promoter list — check Promoters tab before approving.</>}
                </div>
                <div className="adm308-acts">
                  <button className="btn btn-lime" disabled={!!busy} onClick={() => act("verify.approve", u.uid,
                    () => setVerification(u.uid, true),
                    { uid: u.uid, icon: "✔", text: "Your promoter profile is verified ✔. You can apply to campaigns now.", href: "/dashboard/campaigns" })}>
                    ✔ Approve</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("verify.reject", u.uid,
                    () => setVerification(u.uid, false),
                    { uid: u.uid, icon: "📨", text: "Verification was not approved. Complete your profile and channel links, then request again.", href: "/dashboard/profile" })}>
                    Reject</button>
                </div>
              </div>
            ); })}
            {loaded && !pending.length && <p className="adm308-muted">No promoters waiting for verification right now. 🎉</p>}
          </div>
          <div className="panel"><h3>All promoters ({users.length})</h3>
            {users.filter(match).map((u) => (
              <div className="adm308-card" key={u.uid}>
                <b>{u.name}</b> {u.verified && <span className="badge green">✔ verified</span>}
                {u.suspended && <span className="badge amber">⛔ Suspended</span>}
                <span className={badgeCls(u.publicVisible ? "approved" : "pending")}>{u.publicVisible ? "public" : "hidden"}</span>
                <div className="adm308-muted">@{u.username} · {u.category} · {u.location} · {u.platforms.join(", ")}
                  {u.bio ? <><br />{u.bio}</> : null}
                  {Object.entries(u.socials).filter(([, v]) => v).map(([k, v]) => (
                    <span key={k}> · <a href={safeHref309(v)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{k} ↗</a></span>))}
                </div>
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy || (!u.publicVisible && (!u.verified || u.suspended))} title={!u.publicVisible && u.suspended ? "Suspended — unsuspend first" : !u.publicVisible && !u.verified ? "Verify first" : undefined} onClick={() => act(
                    u.publicVisible ? "promoter.hide" : "promoter.show", u.uid,
                    () => setPublicVisible308(u.uid, !u.publicVisible))}>
                    {u.publicVisible ? "🙈 Hide from public" : "👀 Show publicly"}</button>
                  {!u.suspended && u.uid !== user?.uid && <button className="btn btn-ghost" disabled={!!busy} onClick={() => { if (!confirm309(`Suspend ${u.name}? Their profile will be hidden and they cannot apply to new campaigns until unsuspended.`)) return; act("promoter.suspend", u.uid,
                    () => setSuspended308(u.uid, true),
                    { uid: u.uid, icon: "⛔", text: "Your promoter account has been suspended. You cannot apply to new campaigns right now. Contact support if you think this is a mistake.", href: "/dashboard/support" }); }}>⛔ Suspend</button>}
                  {u.suspended && <button className="btn btn-lime" disabled={!!busy} onClick={() => { if (!confirm309(`Unsuspend ${u.name}? They can apply to campaigns again. Their profile stays hidden until you show it publicly.`)) return; act("promoter.unsuspend", u.uid,
                    () => setSuspended308(u.uid, false),
                    { uid: u.uid, icon: "✔", text: "Your suspension has been lifted. You can apply to campaigns again.", href: "/dashboard/campaigns" }); }}>✔ Unsuspend</button>}
                  {!u.verified && <button className="btn btn-lime" disabled={!!busy} onClick={() => act("verify.approve", u.uid,
                    () => setVerification(u.uid, true),
                    { uid: u.uid, icon: "✔", text: "Your promoter profile is verified.", href: "/dashboard/campaigns" })}>✔ Verify</button>}
                  {u.verified && <button className="btn btn-ghost" disabled={!!busy} onClick={() => { if (!confirm309(`Revoke verification for ${u.name}? Their profile will also be hidden.`)) return; act("verify.revoke", u.uid,
                    () => setVerification(u.uid, false),
                    { uid: u.uid, icon: "📨", text: "Your verification badge was removed. Complete your profile and channel links, then request verification again.", href: "/dashboard/profile" }); }}>Revoke verification</button>}
                  <button className="btn btn-ghost" onClick={() => { setNotifTo(u.uid); setTab("more"); }}>🔔 Notify</button>
                </div>
              </div>
            ))}
            {loaded && q.trim() && users.length > 0 && !users.filter(match).length && <p className="adm308-muted">No promoters match “{q}”.</p>}
          {loaded && !users.length && <p className="adm308-muted">No promoter profiles yet.</p>}
          </div>
          <div className="panel"><h3>Account deletion requests</h3>
            {deletions.map((d) => (
              <div className="adm308-card" key={d.uid}>
                <b>{users.find((u) => u.uid === d.uid)?.name || d.uid}</b>
                <div className="adm308-muted">{d.reason} · {d.at.slice(0, 10)}<br />
                  Marking handled records it here — deleting the login account itself is done in Firebase Console → Authentication.</div>
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("deletion.handled", d.uid,
                    () => markDeletionHandled308(d.uid))}>✔ Mark handled</button>
                </div>
              </div>
            ))}
            {loaded && !deletions.length && <p className="adm308-muted">No deletion requests.</p>}
          </div>
        </>}

        {tab === "support" && <>
          <div className="panel"><h3>🎧 Support ticket queue</h3>
            {tickets.filter(match).map((tk) => (
              <div className="adm308-card" key={tk.id}>
                <b>{tk.subject}</b> <span className={badgeCls(tk.status)}>{tk.status}</span>
                <div className="adm308-muted">{tk.category} · ref {tk.id.slice(0, 8)}</div>
                <p style={{ lineHeight: 1.6 }}>{tk.body}</p>
                {tk.replies.map((r, i) => <div key={i} className="ok" style={{ marginTop: 8 }}><b>{r.from}:</b> {r.text}</div>)}
                <input className="input" style={{ marginTop: 10 }} placeholder="Reply as Support…"
                  aria-label={"Reply to " + tk.subject} value={reply[tk.id] || ""}
                  onChange={(e) => setReply({ ...reply, [tk.id]: e.target.value })} />
                <div className="adm308-acts">
                  <button className="btn btn-purple" disabled={!!busy} onClick={() => act("ticket.reply", tk.id, async () => {
                    const text = (reply[tk.id] || "").trim(); if (!text) throw new Error("Write a reply first");
                    await replyTicket(tk.id, "Support", text, "answered"); // i313 atomic
                    setReply({ ...reply, [tk.id]: "" });
                  }, { uid: tk.ownerUid, icon: "🎧", text: `Support replied to "${tk.subject}".`, href: "/dashboard/support" })}>Reply</button>
                  {tk.status !== "closed" && <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("ticket.closed", tk.id,
                    () => setTicketStatus(tk.id, "closed"))}>Close</button>}
                  {tk.status === "closed" && <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("ticket.open", tk.id,
                    () => setTicketStatus(tk.id, "open"))}>Reopen</button>}
                </div>
              </div>
            ))}
            {loaded && q.trim() && tickets.length > 0 && !tickets.filter(match).length && <p className="adm308-muted">No tickets match “{q}”.</p>}
          {loaded && !tickets.length && <p className="adm308-muted">No support tickets yet.</p>}
          </div>
          <div className="panel"><h3>✉️ Contact inbox</h3>
            {contact.filter(match).map((m) => (
              <div className="adm308-card" key={m.id}>
                <b>{m.topic || "Contact"}</b> <span className={badgeCls(m.status)}>{m.status}</span>
                <div className="adm308-muted">{m.email}{m.reference ? ` · ref ${m.reference}` : ""}</div>
                <p style={{ lineHeight: 1.6 }}>{m.message}</p>
                <div className="adm308-acts">
                  {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email) && <a className="btn btn-ghost" href={`mailto:${encodeURIComponent(m.email)}`}>Reply by email</a>}
                  {m.status !== "closed" && <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => act("contact.closed", m.id, () => setContactStatus308(m.id, "closed"))}>Mark closed</button>}
                  {m.status === "closed" && <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => act("contact.open", m.id, () => setContactStatus308(m.id, "open"))}>Reopen</button>}
                </div>
              </div>
            ))}
            {loaded && q.trim() && contact.length > 0 && !contact.filter(match).length && <p className="adm308-muted">No contact messages match “{q}”.</p>}
          {loaded && !contact.length && <p className="adm308-muted">No contact messages yet.</p>}
          </div>
        </>}

        {tab === "more" && <>
          <div className="panel"><h3>⚖️ Dispute queue</h3>
            <p className="adm308-muted">Every decision needs a written reason and the confirmed amount at stake — both outcomes notify the promoter. / প্রতিটি সিদ্ধান্তে লিখিত কারণ ও নিশ্চিত টাকার পরিমাণ লাগবে — দুই ক্ষেত্রেই প্রমোটার নোটিফিকেশন পাবেন।</p>
            {disputes.filter(match).map((d) => {
              const o319 = orders.find((x) => x.id === d.orderId);
              const cents319 = o319 ? centsOf250(o319) : 0;
              const proof319 = !!(o319 && (o319.proofLink || o319.proof?.liveLink));
              const reason319 = (disputeReason319[d.id] || "").trim();
              const reasonOk319 = reason319.length >= 3;
              return <div className="adm308-card" key={d.id}>
                <b>{d.reason}</b> <span className={badgeCls(d.status)}>{d.status}</span>
                <div className="adm308-muted">Order {d.orderId.slice(0, 12)} · {d.detail}
                  {d.evidenceLink ? <> · <a href={safeHref309(d.evidenceLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>evidence ↗</a></> : null}</div>
                <div className="adm308-muted" style={{ marginTop: 6 }}>
                  {o319 ? <>Order state: <b>{o319.status}</b> · Amount at stake: <b>{money308(cents319)}</b>
                    {(o319.paidCents311 || 0) > 0 ? <> · Already paid out: {money308(o319.paidCents311 || 0)}</> : null}
                    {" "}· Proof: {proof319
                      ? <a href={safeHref309(o319.proof?.liveLink || o319.proofLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>submitted ↗</a>
                      : <b>none submitted</b>}
                    {" "}· Counted views: {(o319.countedViews || 0).toLocaleString("en-US")}</>
                    : <>Order not in the loaded list — refresh before deciding. Amount at stake unknown here.</>}
                </div>
                {d.status !== "open" && d.resolutionReason319 && <div className="adm308-muted" style={{ marginTop: 6 }}>
                  Decision reason: {d.resolutionReason319}
                  {d.resolvedAmountCents319 !== undefined ? <> · Amount decided: {money308(d.resolvedAmountCents319)}</> : null}</div>}
                {d.status === "open" && <>
                  <input className="input" style={{ marginTop: 10 }} required minLength={3}
                    placeholder="Decision reason (required) / সিদ্ধান্তের কারণ (আবশ্যক)"
                    aria-label="Dispute decision reason" value={disputeReason319[d.id] || ""}
                    onChange={(e) => setDisputeReason319({ ...disputeReason319, [d.id]: e.target.value })} />
                  {!reasonOk319 && <p className="adm308-muted" style={{ marginTop: 6 }}>Write the reason (at least 3 characters) to unlock both decisions. / দুটি সিদ্ধান্তই খুলতে কারণ লিখুন (কমপক্ষে ৩ অক্ষর)।</p>}
                  <div className="adm308-acts">
                    <button className="btn btn-lime" disabled={!!busy || !reasonOk319 || !o319 || !proof319}
                      title={!proof319 ? "No proof submitted — release is blocked / প্রমাণ নেই — টাকা ছাড়া বন্ধ" : undefined}
                      onClick={() => { if (!confirm309(`Release ${money308(cents319)} to the promoter?\nReason: ${reason319}`)) return; act("dispute.release-promoter", d.id,
                      () => resolveDispute308(d.id, d.orderId, true, { reason319, confirmedAmountCents319: cents319 }),
                      { uid: d.raisedBy, icon: "⚖️", text: `Your dispute was resolved and ${money308(cents319)} was released to your balance. Reason: ${reason319}`, href: "/dashboard/earnings" },
                      `${money308(cents319)} · ${reason319}`); }}>
                      Release {money308(cents319)} to promoter</button>
                  </div>
                  {!proof319 && o319 && <p className="adm308-muted" style={{ marginTop: 6 }}>Release is blocked: no proof submitted on this order. / টাকা ছাড়া বন্ধ আছে: এই অর্ডারে প্রমাণ জমা হয়নি।</p>}
                  <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px dashed var(--line,#ddd)" }}>
                    <p className="adm308-muted" style={{ margin: "0 0 8px" }}>Danger zone — closing cancels the order and frees the slot; the promoter is notified with your reason. / বিপদ এলাকা — বন্ধ করলে অর্ডার বাতিল ও স্লট খালি হবে; আপনার কারণসহ প্রমোটারকে জানানো হবে।</p>
                    <button className="btn btn-ghost" style={{ marginTop: 12 }} disabled={!!busy || !reasonOk319 || !o319}
                      onClick={() => { if (!confirm309(`Close this dispute WITHOUT releasing ${money308(cents319)}? The order will be cancelled.\nReason: ${reason319}`)) return; act("dispute.close-no-release", d.id,
                      () => resolveDispute308(d.id, d.orderId, false, { reason319, confirmedAmountCents319: cents319 }),
                      { uid: d.raisedBy, icon: "⚖️", text: `Your dispute was closed without release (${money308(cents319)} not released). Reason: ${reason319} Contact support if you think this is a mistake.`, href: "/dashboard/support" },
                      `${money308(cents319)} · ${reason319}`); }}>Close without release</button>
                  </div>
                </>}
              </div>;
            })}
            {loaded && q.trim() && disputes.length > 0 && !disputes.filter(match).length && <p className="adm308-muted">No disputes match “{q}”.</p>}
          {loaded && !disputes.length && <p className="adm308-muted">No disputes. Held money freezes automatically when one opens.</p>}
          </div>
          <div className="panel"><h3>🚩 Guest reports queue</h3>
            {reports.filter(match).map((r) => (
              <div className="adm308-card" key={r.id}>
                <b>{r.reason}</b> <span className={badgeCls(r.status)}>{r.status}</span>
                <div className="adm308-muted">{r.id} · {r.targetType}: {r.targetName || r.targetId} · {r.detail}
                  {r.evidenceLink ? <> · <a href={safeHref309(r.evidenceLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>evidence ↗</a></> : null}
                  {r.blockRequested ? " · block requested" : ""}{r.freezeRequested ? " · ❄ freeze requested" : ""}{r.urgency && r.urgency !== "normal" ? ` · ⚠️ ${r.urgency}` : ""}{r.contact ? ` · contact: ${r.contact}` : ""}</div>
                <div className="adm308-acts">
                  {["under-review", "action-taken", "dismissed"].map((s) => (
                    <button key={s} className="btn btn-ghost" disabled={!!busy || r.status === s} aria-pressed={r.status === s}
                      onClick={() => act("report." + s, r.id, () => setReportStatus(r.id, s))}>{s}</button>
                  ))}
                </div>
              </div>
            ))}
            {loaded && q.trim() && reports.length > 0 && !reports.filter(match).length && <p className="adm308-muted">No reports match “{q}”.</p>}
          {loaded && !reports.length && <p className="adm308-muted">No guest reports yet.</p>}
          </div>
          <div className="panel"><h3>⭐ Reviews moderation</h3>
            {reviews.filter(match).map((r) => (
              <div className="adm308-card" key={r.id}>
                <b>{"★".repeat(Math.max(1, Math.min(5, r.stars)))}</b> {r.name}
                <div className="adm308-muted">@{r.creatorUsername} · {r.when}<br />{r.text}</div>
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => { if (confirm309("Delete this review permanently?")) act("review.delete", r.id, () => deleteReview308(r.id)); }}>🗑 Delete review</button>
                </div>
              </div>
            ))}
            {loaded && q.trim() && reviews.length > 0 && !reviews.filter(match).length && <p className="adm308-muted">No reviews match “{q}”.</p>}
          {loaded && !reviews.length && <p className="adm308-muted">No reviews yet.</p>}
          </div>
          <div className="panel"><h3>🔔 Send notification to a promoter</h3>
            <div className="adm308-form">
              <label>Promoter<select className="input" value={notifTo} onChange={(e) => setNotifTo(e.target.value)}>
                <option value="">Choose promoter…</option>
                {notifTo && !users.some((u) => u.uid === notifTo) &&
                  <option value={notifTo}>Selected promoter ({notifTo.slice(0, 12)}…)</option>}
                {users.map((u) => <option key={u.uid} value={u.uid}>{u.name} (@{u.username})</option>)}
              </select></label>
              <label>Message<input className="input" value={notifText} onChange={(e) => setNotifText(e.target.value)}
                placeholder="Message shown in their notifications" /></label>
            </div>
            <div className="adm308-acts">
              <button className="btn btn-purple" disabled={!!busy || !notifTo || !notifText.trim()}
                onClick={() => act("notification.manual", notifTo, async () => {
                  await createNotification308(notifTo, "🔔", notifText, "/dashboard",
                    `manual-${Date.now().toString(36)}-${++notifNonceRef311.current}`); // i311 repeatable = nonce key
                  setNotifText("");
                })}>Send notification</button>
            </div>
          </div>
          <div className="panel"><h3>📣 Announcement banner</h3>
            <p className="adm308-muted">Shows for everyone on the site.</p>
            <input className="input" placeholder="Banner text…" aria-label="Announcement text"
              value={ann.text} onChange={(e) => setAnn({ ...ann, text: e.target.value })} />
            <div className="adm308-acts">
              <button className="btn btn-purple" disabled={!!busy || !ann.text.trim()} onClick={() => act("announcement.on", "siteConfig", async () => {
                const v = { on: true, text: ann.text.trim().slice(0, 300) };
                await saveAnnouncement(true, v.text); // i309 remote first; local only after success
                setAnn(v); try { localStorage.setItem("bhuiyan-announcement", JSON.stringify(v)); } catch {}
              })}>Turn on</button>
              <button className="btn btn-ghost" disabled={!!busy || !ann.on} onClick={() => act("announcement.off", "siteConfig", async () => {
                const v = { ...ann, on: false };
                await saveAnnouncement(false, v.text);
                setAnn(v); try { localStorage.setItem("bhuiyan-announcement", JSON.stringify(v)); } catch {}
              })}>Turn off</button>
            </div>
            <p className="adm308-muted">Status: <b>{ann.on ? "ON" : "OFF"}</b>{ann.text ? ` · “${ann.text}”` : ""}</p>
          </div>
          <div className="panel"><h3>🧾 Admin audit log</h3>
            <p className="adm308-muted">Every admin action above is recorded here — who, what, when.</p>
            {audit.slice(0, 40).map((e) => (
              <div className="adm308-card" key={e.id}>
                <b>{e.action}</b> · {e.target}{e.detail ? ` · ${e.detail}` : ""}
                <div className="adm308-muted">{e.actor} · {e.when ? new Date(e.when).toLocaleString("en-GB") : ""}</div>
              </div>
            ))}
            {!audit.length && <p className="adm308-muted">No admin actions recorded yet.</p>}
          </div>
          <div className="panel"><h3>✉️ Email template previews</h3>
            <div className="adm308-acts" style={{ marginBottom: 12 }}>
              {["Verification approved", "Proof submitted", "Payout sent", "Dispute opened"].map((n, i) => (
                <button key={n} className={`pay ${tmpl === i ? "on" : ""}`} onClick={() => setTmpl(i)} aria-pressed={tmpl === i}>{n}</button>
              ))}
            </div>
            <div style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 16, lineHeight: 1.7 }}>
              <b>{["Subject: You're verified ✔ — Iftopia", "Subject: Proof submitted for your order", "Subject: Payout sent", "Subject: Dispute opened — held money frozen"][tmpl]}</b>
              <p className="adm308-muted">{["Hi {name}, your promoter profile is verified. Your badge is live and you can apply to campaigns. — Team Iftopia",
                "Hi {name}, your proof was submitted. Iftopia will count verified views and approve or request a revision.",
                "Hi {name}, ${amount} was sent to your {method}. Timing depends on the provider; track it in Earnings & Wallet.",
                "Hi {name}, a dispute was opened on order {ref}. Held money stays frozen while admin reviews the evidence."][tmpl]}</p>
              <p className="adm308-muted">Preview only — no email is sent from here.</p>
            </div>
          </div>
          <details className="panel" onToggle={(e) => setArchiveOpen311((e.target as HTMLDetailsElement).open)}>
            <summary style={{ fontWeight: 800, cursor: "pointer", minHeight: 48 }}>🗂 Preview panels archive (old checklists — not live queues)</summary>
            {archiveOpen311 && <>
            <Ref47Panel /><Pro47Panel /><Price47Panel /><Chat47Panel /><Priv46Panel /><Analytics46Panel /><Chat46Panel /><Notif45Panel /><Support45Panel /><Admin45Panel /><Chat45Panel /><Payout44Panel /><Dispute44Panel /><Verify44Panel /><Chat44Panel /><Checkout43Panel /><Chat43Panel /><Perp43Panel /><Arena43Panel /><Dash42Panel /><Order42Panel /><Browse42Panel /><Arena42Panel /><Data41Panel /><Settings41Panel /><Auth41Panel /><Poe41Panel /><Creator40Panel /><Camp40Panel /><Onboard40Panel /><Mobile40Panel /><Pro39Panel /><Price39Panel /><Search39Panel /><Adm38Panel /><Sec38Panel /><Dash38Panel /><Notif37Panel /><Supp37Panel /><Masc37Panel /><Ver36Panel /><Brand36Panel /><Mist36Panel /><Disp35Panel /><Share35Panel /><Mist35Panel /><Pay34Panel /><Proof34Panel /><Splash34Panel /><Mist34Panel /><Fund33Panel /><Order33Panel /><Icon33Panel /><Qwen33Panel /><Mist33Panel /><Camp32Panel /><Word32Panel /><Read32Panel /><Mist32Panel /><Wordmark31Panel /><Camp31Panel /><Entry31Panel /><Duck31Panel /><Dash30Panel /><Trust30Panel /><Seo30Panel /><Onboard30Panel /><Checkout29Panel /><Glossary29Panel /><Lang28Panel /><Order28Panel /><Header27Panel /><Campaign27Panel /><Search26Panel /><Asset26Panel /><Mino25Panel /><Trust25Panel /><Fork24Panel /><Simple24Panel /><GateE23Panel /><Trust23Panel /><Seo23Panel /><SliceD22Panel /><At24Panel /><Mobile22Panel /><SliceC21Panel /><I18nCoverage21Panel /><Vendor21Panel /><Remediation20Panel /><SliceAB20Panel /><Grok20Panel /><StatesDispute20Panel /><GoNoGoPanel /><SliceCPanel /><SliceDEPanel /><EnterprisePanel /><RegionalPanel /><Year2Panel /><GrowthImplPanel /><ConsolidationPanel /><AdminOpsPanel /><LaunchPanel /><SupportMacrosPanel /></>}
          </details>
        </>}
      </div>
    </DashShell>
  );
}
