"use client";
// i308 Admin Control — A-to-Z admin, mobile-first. Shell/sidebar unchanged;
// everything lives inside this page. Real queues first, old preview
// panels collapsed at the bottom. Money figures are admin-entered only.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DashShell } from "@/components/dash";
import { categories, accruedFor, safeHttpHref311 } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { RIGHT_ROWS, DEFAULT_RIGHTS, type RightsMap } from "@/lib/proof";
import { validateAssetPack } from "@/lib/control";
import {
  fetchPendingUsers, fetchAdminCampaigns, setVerification, setCampaignStatus,
  fetchAdminTickets, setTicketStatus, replyTicket, fetchAdminDisputes,
  saveAnnouncement, fetchAdminReports, setReportStatus, logAudit, fetchAuditLogs,
  selectApplication239, updatePayoutStatus98, payoutStatus98,
  recordPayoutPayment322, payoutPaidCents322, payoutRemainingCents322, payoutHeldCents322,
  validateReceipt322, trxWarn322, bdtEcho322, groupAccount322, maskAccount322, maskTrx322,
  orderMoneyState98, orderMoneyState311, centsOf250,
  adminCreateCampaign308, adminUpdateCampaign308, fetchAdminApplications308,
  rejectApplication308, shortlistApplication308, fetchAdminOrders308,
  setCountedViews308, requestRevision308, decideExtension308, decideCancel308,
  fetchAdminPayouts308, createNotification308, fetchAdminUsers308,
  setPublicVisible308, setSuspendedAtomic368, todayDhaka314, // i368
  fetchDeletionRequests308, markDeletionHandled308,
  fetchAdminContactMessages308, setContactStatus308, fetchAdminReviews308, fetchAnnouncement,
  deleteReview308, resolveDispute308,
  fetchKillSwitch324, saveKillSwitch324, adminCorrectProof324, // i324 step3
  payoutIntegrity324, walletCooling324, proofFrozen324, type KillSwitch324,
  fetchAdminCounts329, fetchAdminDoc329, fetchAdminUsersByIds329, // i329 step4
  fetchAdminCampaignsByIds329, fetchAdminOrdersByIds329, adminStatusBadge329, fetchPayoutPreflight362,
  fundedTruth334, validateFundedRecord334, fetchLiability334, saveCampaignFunding334, liabilityFromDocs334, // i334 (1.1) + i362 fallback
  parseViews338, viewsEcho338, viewsOverExpected338, duplicateProof338, // i338 (1.3)
  canonicalProofUrl338, payoutRunGroups338, payoutCsv338, payoutRunSummary338, // i338 (1.4)
  fetchAdminExpectedViews338,
  fetchAdminTriage339, sortTriage339, queueAge339, ageText339, // i339 (1.2)
  bulkSafe339, BULK_CAP339, oldestFirst339,
  duplicateFlags341, fetchAdminMoney345, type AdminMoney345, exportAdminBackup343, reconcile343, auditCsv368, SUPPORT_MACROS342, contactToTicket342, fetchPromoter360_341, setPromoterAdmin341, newOwnershipCode341, syncPayoutLedger353, setRecount341, type Promoter360_341, // i341 (1.5+1.6)
  type TriageRow339, type TriageKind339, type BulkAction339,
  type LiabilityBoard334,
  isWebviewUa329, adminUrlState329, mergeAdminPage329,
  type AdminPage329, type AdminCursor329, type AdminCounts329,
  type PendingUser, type AdminCampaign, type TicketDoc, type DisputeDoc,
  type ReportDoc, type AuditEntry, type AppDoc, type OrderDoc, type PayoutDoc,
  type AdminUser308, type DeletionReq308, type ContactMsg308, type AdminReview308,
  type CampaignForm308,
} from "@/lib/store";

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
.adm371-campform{padding-bottom:96px} /* i371 spacer only above campaign sticky save bar, not every form */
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
@media(min-width:1024px){.adm308-tabs{flex-wrap:wrap;overflow:visible;-webkit-mask-image:none;mask-image:none}}
@media(prefers-reduced-motion:reduce){.adm308-tab,.adm308-card{transition:none}.adm308-card:hover{transform:none}} /* i313 motion parity */
/* i322 receipt sheet: bottom sheet mobile, centred modal desktop */
.adm322-ovl{position:fixed;inset:0;z-index:90;background:rgba(24,10,54,.55);display:flex;align-items:flex-end;justify-content:center}
.adm322-sheet{background:#fff;color:inherit;width:100%;max-width:560px;max-height:94dvh;overflow-y:auto;border-radius:22px 22px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(42,16,101,.3)}
@media(min-width:720px){.adm322-ovl{align-items:center;padding:24px}.adm322-sheet{border-radius:22px;max-height:92dvh}}
html[data-theme="dark"] .adm322-sheet{background:#17142b;color:#f1f5f9}
.adm322-sheet h3{margin:0 0 4px;font-size:20px}
.adm322-copy{display:flex;gap:8px;align-items:stretch;margin:12px 0}
.adm322-copy code{flex:1;display:flex;align-items:center;font-size:18px;font-weight:800;letter-spacing:.04em;background:var(--canvas54,#faf9fc);border:1px dashed var(--purple,#6217ee);border-radius:12px;padding:12px 14px;overflow-wrap:anywhere}
html[data-theme="dark"] .adm322-copy code{background:#12101f}
.adm322-copy .btn{min-height:52px;flex:0 0 auto}
.adm322-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:12px}
@media(min-width:560px){.adm322-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.adm322-wide{grid-column:1/-1}}
.adm322-grid label{font-weight:700;font-size:14px;display:flex;flex-direction:column;gap:6px}
.adm322-grid input{min-height:52px;border:1px solid var(--border);border-radius:12px;padding:10px 12px;background:transparent;color:inherit}
.adm322-check{display:flex;gap:12px;align-items:flex-start;font-weight:700;font-size:15px;line-height:1.5;margin-top:14px;cursor:pointer}
.adm322-check input{width:26px;height:26px;flex:0 0 auto;accent-color:var(--purple,#6217ee)}
.adm322-warn{color:#b45309;font-weight:700;font-size:14px;line-height:1.5}
html[data-theme="dark"] .adm322-warn{color:#fbbf24}
.adm322-echo{font-size:17px;font-weight:800}
.adm322-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.adm322-acts .btn{flex:1 1 150px;min-height:54px;font-size:16px}
.adm322-acts .btn:disabled{opacity:.45}
/* i324 integrity/cooling/frozen/kill: same card pattern, mobile stacked */
.adm324-warn{background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:14px;padding:12px 14px;margin-top:10px;line-height:1.6;font-size:14px}
html[data-theme="dark"] .adm324-warn{background:#2a2110;border-color:#92600e;color:#fde68a}
.adm324-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-top:10px}
@media(min-width:720px){.adm324-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.adm324-cell{border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:10px 12px;min-width:0;overflow-wrap:anywhere}
html[data-theme="dark"] .adm324-cell{border-color:#2e2a45}
.adm324-cell b{display:block;font-size:17px}
.adm324-cell span{color:#475569;font-size:13px}
html[data-theme="dark"] .adm324-cell span{color:#b6c2d9}
.adm324-danger{border:2px solid #fecaca}
html[data-theme="dark"] .adm324-danger{border-color:#7f1d1d}
.adm324-killrow{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 0;border-top:1px solid var(--line,#e5e7eb)}
.adm324-killrow .btn{min-height:52px;flex:0 1 220px}
/* i329 (0.9+0.10) paginated queues + money-UX safety, admin-scoped only */
.adm308 .badge.red{background:#fef2f2;color:#b91c1c}
.adm308 .badge.blue{background:#eff6ff;color:#1d4ed8}
html[data-theme="dark"] .adm308 .badge.red{background:#2a1215;color:#fca5a5}
html[data-theme="dark"] .adm308 .badge.blue{background:#172554;color:#93c5fd}
html[data-theme="dark"] .adm308 .badge.green{background:#052e16;color:#86efac}
html[data-theme="dark"] .adm308 .badge.amber{background:#2a2110;color:#fcd34d}
html[data-theme="dark"] .adm308 .badge.gray{background:#1e293b;color:#cbd5e1}
.adm329-count{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 7px;margin-left:8px;border-radius:999px;background:#dc2626;color:#fff;font-size:13px;font-weight:900;vertical-align:2px}
.adm308-tab.on .adm329-count{background:#fff;color:#b91c1c}
.adm329-skel{border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:16px;margin-bottom:12px}
.adm329-skel i{display:block;height:16px;border-radius:8px;background:linear-gradient(90deg,#ede9fe,#f5f3ff,#ede9fe);margin-bottom:10px}
.adm329-skel i:last-child{width:55%;margin-bottom:0}
@media(prefers-reduced-motion:no-preference){.adm329-skel i{animation:adm329pulse 1.2s ease-in-out infinite}}
@keyframes adm329pulse{50%{opacity:.45}}
html[data-theme="dark"] .adm329-skel i{background:linear-gradient(90deg,#2e2a45,#3b3560,#2e2a45)}
.adm329-offline{background:#7f1d1d;color:#fff;border-radius:14px;padding:14px 16px;margin-bottom:14px;line-height:1.6;font-weight:700}
.adm329-webview{background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:14px;padding:14px 16px;margin-bottom:14px;line-height:1.6}
html[data-theme="dark"] .adm329-webview{background:#2a2110;border-color:#92600e;color:#fde68a}
.adm329-unconfirmed{background:#fffbeb;border:2px solid #f59e0b;color:#78350f;border-radius:14px;padding:16px;margin-bottom:14px;line-height:1.6}
html[data-theme="dark"] .adm329-unconfirmed{background:#2a2110;color:#fde68a}
.adm329-loadmore{display:flex;flex-direction:column;gap:8px;margin:14px 0}
.adm329-loadmore .btn{min-height:52px;font-size:16px;width:100%}
.adm329-dangerzone{margin-top:16px;padding-top:12px;border-top:1px dashed #fecaca}
.adm308 .btn.adm329-danger{background:#fff;border:2px solid #dc2626;color:#b91c1c;min-height:52px}
html[data-theme="dark"] .adm308 .btn.adm329-danger{background:#2a1215;color:#fca5a5}
.adm308-card.adm329-hit{outline:3px solid var(--purple,#6217ee);outline-offset:2px}
.adm329-linkbtn{min-width:44px;min-height:44px;border:1px solid var(--border);border-radius:10px;background:transparent;cursor:pointer;font-size:16px;vertical-align:middle;margin-left:6px}
.adm329-meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.adm329-meta .btn{min-height:48px}
@media(max-width:900px){.adm308{scroll-padding-bottom:190px}
 .adm371-campform{padding-bottom:170px}}
@media(min-width:1200px){.adm308 .panel{padding:32px}.adm308-card{padding:24px}
 .adm308-kpi b{font-size:32px}.adm308-tab{min-height:52px;font-size:16px}}
/* i338 (1.3+1.4) verdict strip, thumbnails, payout run — same card pattern */
.adm338-verdict{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
@media(min-width:720px){.adm338-verdict{grid-template-columns:repeat(4,minmax(0,1fr))}}
.adm338-cell{border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:10px 12px;min-width:0;overflow-wrap:anywhere}
html[data-theme="dark"] .adm338-cell{border-color:#2e2a45}
.adm338-cell b{display:block;font-size:16px}
.adm338-cell span{color:#475569;font-size:13px}
html[data-theme="dark"] .adm338-cell span{color:#b6c2d9}
.adm338-thumbs{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}
.adm338-thumb{width:128px;max-width:42vw}
.adm338-thumb img{width:100%;height:84px;object-fit:cover;border-radius:12px;border:1px solid var(--line,#e5e7eb);display:block}
.adm338-thumb span{font-size:12px;color:#475569;font-weight:700}
html[data-theme="dark"] .adm338-thumb span{color:#b6c2d9}
.adm338-broken{height:84px;border-radius:12px;border:2px dashed #f59e0b;background:#fffbeb;color:#92400e;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:13px;padding:8px}
html[data-theme="dark"] .adm338-broken{background:#2a2110;color:#fde68a}
.adm338-group{margin:18px 0 10px;font-size:17px}
.adm338-progress{height:14px;border-radius:999px;background:#ede9fe;overflow:hidden;margin:8px 0}
.adm338-progress i{display:block;height:100%;background:linear-gradient(90deg,var(--purple,#6217ee),var(--lime-dark,#65a30d));transition:width .3s}
html[data-theme="dark"] .adm338-progress{background:#2e2a45}
.adm338-check{display:flex;gap:10px;align-items:center;font-weight:700;font-size:15px;min-height:48px;cursor:pointer}
.adm338-check input{width:26px;height:26px;flex:0 0 auto;accent-color:var(--purple,#6217ee)}
.adm338-next{outline:3px solid var(--lime-dark,#65a30d);outline-offset:2px}
/* i339 (1.2) triage + age stripes/chips + safe bulk + compact rows:
   same card pattern, colour always paired with icon+text */
.adm339-stripe-fresh{border-left:6px solid var(--lime-dark,#65a30d)}
.adm339-stripe-waiting{border-left:6px solid #f59e0b}
.adm339-stripe-overdue{border-left:6px solid #ea580c}
.adm339-stripe-critical{border-left:6px solid #b91c1c}
.adm339-stripe-unknown{border-left:6px dashed #94a3b8}
.adm308 .badge.adm339-age-fresh{background:#f0fdf4;color:#15803d}
.adm308 .badge.adm339-age-waiting{background:#fffbeb;color:#b45309}
.adm308 .badge.adm339-age-overdue{background:#fff7ed;color:#c2410c}
.adm308 .badge.adm339-age-critical{background:#fef2f2;color:#b91c1c}
.adm308 .badge.adm339-age-unknown{background:#f1f5f9;color:#475569}
html[data-theme="dark"] .adm308 .badge.adm339-age-fresh{background:#052e16;color:#86efac}
html[data-theme="dark"] .adm308 .badge.adm339-age-waiting{background:#2a2110;color:#fcd34d}
html[data-theme="dark"] .adm308 .badge.adm339-age-overdue{background:#2a1a0c;color:#fdba74}
html[data-theme="dark"] .adm308 .badge.adm339-age-critical{background:#2a1215;color:#fca5a5}
html[data-theme="dark"] .adm308 .badge.adm339-age-unknown{background:#1e293b;color:#cbd5e1}
.adm339-row{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap}
.adm339-row-main{flex:1 1 220px;min-width:0;overflow-wrap:anywhere}
.adm339-check{width:28px;height:28px;flex:0 0 auto;accent-color:var(--purple,#6217ee);cursor:pointer;margin-top:2px}
.adm339-expand{min-height:48px;flex:0 0 auto}
.adm339-bulkbar{border:1px dashed var(--purple,#6217ee);border-radius:14px;padding:12px 14px;margin-bottom:12px}
.adm339-bulkbar .btn{min-height:48px}
.adm339-triage-row{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:transparent;border:0;border-top:1px solid var(--line,#e5e7eb);padding:12px 4px 12px 10px;cursor:pointer;font:inherit;color:inherit;min-height:56px}
.adm339-triage-row:hover{background:var(--canvas54,#faf9fc)}
html[data-theme="dark"] .adm339-triage-row{border-top-color:#2e2a45}
html[data-theme="dark"] .adm339-triage-row:hover{background:#1e1a38}
.adm339-reveal{min-height:44px;vertical-align:middle;margin-left:6px}

/* i371 glitchfix G1 visual: sticky offsets per real header/tabbar,
   badge wrap no clip, KPI clamp tabular, summary 48, pressed state,
   pay-sheet sticky footer, amber badge admin scope (dash-in77 pastel
   override must not wash out admin warning badges) */
.adm308{--adm371-hdr:64px;--adm371-tab:76px;scroll-padding-top:calc(var(--adm371-hdr) + env(safe-area-inset-top) + 140px)}
@media(min-width:901px){.adm308{--adm371-hdr:92px;--adm371-tab:0px}}
@media(pointer:coarse) and (max-height:500px){.adm308{--adm371-hdr:52px;--adm371-tab:68px}}
.adm308-tabs{top:calc(var(--adm371-hdr) + env(safe-area-inset-top))}
.adm371-result{position:sticky;top:calc(var(--adm371-hdr) + env(safe-area-inset-top) + 70px);z-index:7;margin-bottom:12px}
.adm308-card{scroll-margin-top:calc(var(--adm371-hdr) + env(safe-area-inset-top) + 140px)}
.adm308-sticky{bottom:calc(var(--adm371-tab) + env(safe-area-inset-bottom))}
.adm371-preview{position:sticky;bottom:calc(var(--adm371-tab) + env(safe-area-inset-bottom) + 8px);z-index:3}
@media(pointer:coarse) and (max-height:500px){.adm308{scroll-padding-bottom:170px}.adm371-campform{padding-bottom:150px}}
.adm308 .badge{max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:center;line-height:1.35;align-items:center;justify-content:center}
.adm308 .badge.amber{background:#fffbeb!important;color:#b45309!important}
html[data-theme="dark"] .adm308 .badge.amber{background:#2a2110!important;color:#fcd34d!important}
.adm308-kpi b{font-size:clamp(17px,5.2vw,24px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere;line-height:1.25}
@media(min-width:720px){.adm308-kpi b{font-size:clamp(20px,2.4vw,28px)}}
@media(min-width:1200px){.adm308-kpi b{font-size:clamp(24px,2.2vw,32px)}}
.adm308 summary{min-height:48px;display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:800;overflow-wrap:anywhere}
.adm308 .btn[aria-pressed="true"]{background:linear-gradient(135deg,var(--purple,#6217ee),var(--purple-deep,#4c1d95));color:#fff;border-color:transparent;box-shadow:0 6px 16px rgba(98,23,238,.25)}
html[data-theme="dark"] .adm308 .btn[aria-pressed="true"]{background:linear-gradient(135deg,var(--purple,#6217ee),var(--purple-deep,#4c1d95));color:#fff}
.adm322-acts{position:sticky;bottom:0;background:#fff;padding:12px 0 calc(4px + env(safe-area-inset-bottom));margin-top:18px;border-top:1px solid var(--border);z-index:2}
html[data-theme="dark"] .adm322-acts{background:#17142b;border-top-color:#2e2a45}
`;
const TABS308 = [ // i329 (0.10) money-first order, badges show waiting counts
  ["overview", "🏠 Overview"], ["payouts", "💰 Payouts"], ["orders", "🎬 Orders & Proof"],
  ["applications", "📨 Applications"], ["campaigns", "📣 Campaigns"], ["promoters", "👥 Promoters"],
  ["support", "🎧 Support"], ["more", "🧰 More"],
] as const;
type Tab308 = (typeof TABS308)[number][0];
const money308 = (cents: number) => (cents < 0 ? "-$" : "$") + (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // i334 shortfall sign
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
  "offline329": "You are offline — money buttons are locked until the connection returns. / আপনি অফলাইন — সংযোগ ফিরে না আসা পর্যন্ত টাকার বাটন বন্ধ আছে।",
  "firestore-timeout": "Network is slow — the change may still have saved. Refresh and check before retrying.",
  "payout-allocation-stale": "Balance doesn't cover this payout from approved orders — investigate, or mark it failed. It was NOT marked paid.",
  "amount-below-paid311": "Amount is below what was already paid out on this order — it cannot go lower.",
  "cap-unknown311": "Per-promoter cap is unknown (budget/slots missing on the order snapshot). Fix campaign budget/slots, or confirm the override.",
  "brief-changed-since-application": "Campaign terms changed since this promoter applied. Confirm to select under the updated terms.",
  "dispute-close-blocked311": "This order already has paid/available money — closing without release is blocked. Release earnings instead.",
  "campaign-status-invalid313": "That campaign status is not allowed.",
  "campaign-transition-invalid360": "That campaign status change is not allowed from its current status (closed/cancelled reopen as draft first; completed is final). / বর্তমান স্ট্যাটাস থেকে এই পরিবর্তন চলবে না।",
  "campaign-not-found": "Campaign no longer exists. Refreshing…",
  "application-not-found": "Application no longer exists. Refreshing…",
  "order-not-found": "Order no longer exists. Refreshing…",
  "dispute-not-found": "Dispute no longer exists. Refreshing…",
  "payout-not-found": "Payout no longer exists. Refreshing…",
  "ticket-not-found": "Ticket no longer exists. Refreshing…",
  "invalid-views-amount": "Counted views and amount must be real numbers, 0 or above (views a whole number).",
  "dispute-order-mismatch313": "Dispute and order do not match — refresh and check before deciding.",
  // i319 friendly bn/en errors (English / বাংলা)
  "payout-hold343": "⛔ Payout hold is ON for this promoter. / এই প্রমোটারের payout hold চালু।",
  "deletion-balance343": "⛔ Balance / pending payout / open dispute first. / আগে balance/payout/dispute মেটান।",
  "promoter-suspended-select319": "This promoter is suspended — unsuspend them before selecting. / এই প্রমোটার সাসপেন্ড করা আছেন — সিলেক্ট করার আগে আনসাসপেন্ড করুন।",
  "dispute-reason-required319": "Write the decision reason first (at least 3 characters). / আগে সিদ্ধান্তের কারণ লিখুন (কমপক্ষে ৩ অক্ষর)।",
  "dispute-amount-confirm-required319": "Confirm the amount at stake before deciding. / সিদ্ধান্তের আগে টাকার পরিমাণ নিশ্চিত করুন।",
  "dispute-amount-changed319": "The order amount changed since this screen loaded — refresh and confirm the new amount. / এই স্ক্রিন লোডের পর অর্ডারের টাকা বদলেছে — রিফ্রেশ করে নতুন পরিমাণ নিশ্চিত করুন।",
  "dispute-release-no-proof319": "No proof on this order — earnings cannot be released without proof. / এই অর্ডারে প্রমাণ নেই — প্রমাণ ছাড়া টাকা ছাড়া যাবে না।",
  "dispute-order-terminal319": "This order is already paid/closed — it cannot enter dispute again. / এই অর্ডার ইতিমধ্যে পেইড/বন্ধ — আবার ডিসপিউটে যাবে না।",
  "dispute-use-resolve319": "Use the dispute decision buttons (reason + amount required). / ডিসপিউটের সিদ্ধান্ত বাটন ব্যবহার করুন (কারণ + টাকা লাগবে)।",
  "ticket-status-admin-only319": "Only admin can mark a ticket answered/closed. / শুধু অ্যাডমিন টিকিট answered/closed করতে পারবেন।",
  "ticket-not-yours319": "That ticket belongs to another promoter. / এই টিকিট অন্য প্রমোটারের।",
  "admin-note-rules-pending319": "Views/amount saved, but the internal note was NOT saved (rules pending). / ভিউ/টাকা সেভ হয়েছে, কিন্তু ভেতরের নোট সেভ হয়নি।",
  "payout-receipt-required322": "Mark Paid needs the receipt sheet (TrxID + BDT + FX). / Mark Paid করতে রসিদ শিট লাগবে (TrxID + টাকা + FX রেট)।",
  "payout-receipt-rules-pending322": "Payment NOT recorded (rules pending) — retry later. Money state unchanged. / পেমেন্ট রেকর্ড হয়নি — পরে আবার চেষ্টা করুন। টাকার অবস্থা বদলায়নি।",
  "payout-duplicate-trxid322": "This TrxID is already recorded on this payout — check the receipt history, do not pay again. / এই TrxID ইতিমধ্যে এই পেআউটে রেকর্ড আছে — রসিদ হিস্ট্রি দেখুন, আবার পেমেন্ট করবেন না।",
  "payout-overpay322": "Amount is more than the remaining balance of this request. / এই রিকোয়েস্টের বাকি টাকার চেয়ে পরিমাণ বেশি।",
  "payout-amount-invalid322": "Enter a valid USD amount above $0. / $0-এর বেশি সঠিক USD পরিমাণ লিখুন।",
  "payout-not-payable322": "This payout is no longer payable. Refreshing… / এই পেআউট আর পেমেন্ট করা যাবে না। রিফ্রেশ হচ্ছে…",
  "receipt-trxid322": "TrxID is required (at least 8 characters). / TrxID লাগবে (কমপক্ষে ৮ অক্ষর)।",
  "receipt-paidat322": "Paid date/time is invalid. / পেমেন্টের তারিখ/সময় ঠিক নেই।",
  "receipt-bdt322": "Enter the BDT amount actually sent. / আসলে যত টাকা পাঠিয়েছেন তা লিখুন।",
  "receipt-fx322": "Enter the FX rate you actually got (৳ per $1). / আসলে যে FX রেট পেয়েছেন তা লিখুন (প্রতি $1 = কত ৳)।",
  "receipt-namematch322": "Tick the name-match check first. / আগে নাম-মিল চেকবক্সে টিক দিন।",
  "receipt-last3-322": "Last 3 digits do not match the account — re-check before paying. / শেষ ৩ ডিজিট অ্যাকাউন্টের সঙ্গে মিলছে না — পেমেন্টের আগে আবার দেখুন।",
  "receipt-method-mismatch322": "Receipt method must match the requested method. / রসিদের মেথড রিকোয়েস্টের মেথডের সঙ্গে মিলতে হবে।",
  "receipt-method322": "Method must be bKash, Nagad or Binance. / মেথড bKash, Nagad বা Binance হতে হবে।",
  "payout-receipts-full322": "Too many partial payments on this request — contact support path / investigate. / এই রিকোয়েস্টে অনেকগুলো আংশিক পেমেন্ট হয়ে গেছে — খতিয়ে দেখুন।",
  // i324 friendly bn/en errors (step3)
  "payout-integrity-mismatch324": "⛔ Payout integrity mismatch — declared gross / reservation counter does not match the recomputed orders+payouts. Payment is HARD-BLOCKED, no override. Investigate, or mark failed so the promoter can re-request. / পেআউটের হিসাব মিলছে না — ঘোষিত gross / রিজার্ভেশন কাউন্টার পুনঃহিসাবের সঙ্গে মেলে না। পেমেন্ট সম্পূর্ণ বন্ধ, কোনো override নেই। খতিয়ে দেখুন, অথবা failed করে দিন যাতে প্রমোটার আবার রিকোয়েস্ট করতে পারেন।",
  "payout-integrity-unverifiable324": "Ledger too large to recompute safely — payment blocked until checked. / হিসাব যাচাই করা যাচ্ছে না — যাচাই না হওয়া পর্যন্ত পেমেন্ট বন্ধ।",
  "wallet-cooling324": "🧊 Wallet changed less than 48 hours ago — withdraw/payment is cooling. Wait, or override with a written reason (audited). / ওয়ালেট ৪৮ ঘণ্টার মধ্যে বদলেছে — উত্তোলন/পেমেন্ট cooling-এ আছে। অপেক্ষা করুন, অথবা লিখিত কারণ দিয়ে override করুন (audit হবে)।",
  "wallet-account-mismatch324": "Payout account does not match the saved wallet for this method. / পেআউট অ্যাকাউন্ট সংরক্ষিত ওয়ালেটের সঙ্গে মিলছে না।",
  "promoter-suspended-withdraw324": "Suspended account cannot withdraw. / সাসপেন্ড করা অ্যাকাউন্ট উত্তোলন করতে পারে না।",
  "promoter-suspended-payout324": "This promoter is suspended — payment blocked. Unsuspend first if the money should go out. / এই প্রমোটার সাসপেন্ড করা — পেমেন্ট বন্ধ। টাকা পাঠাতে হলে আগে আনসাসপেন্ড করুন।",
  "account-suspended-wallet324": "Suspended account cannot change wallet. / সাসপেন্ড করা অ্যাকাউন্ট ওয়ালেট বদলাতে পারে না।",
  "kill-switch-applies324": "⛔ Kill switch: new applications are paused by the owner. / Kill switch: মালিক নতুন আবেদন বন্ধ রেখেছেন।",
  "kill-switch-withdraw324": "⛔ Kill switch: withdraws are paused by the owner. / Kill switch: মালিক উত্তোলন বন্ধ রেখেছেন।",
  "kill-switch-payouts324": "⛔ Kill switch: payouts are paused — turn it off in More → Danger zone to record a payment. / Kill switch: পেআউট বন্ধ আছে — পেমেন্ট রেকর্ড করতে More → Danger zone থেকে বন্ধ করুন।",
  "proof-correction-link324": "Correction link must be a public https link. / সংশোধনের লিংক public https হতে হবে।",
  "proof-correction-reason324": "Write the correction reason first (at least 3 characters). / আগে সংশোধনের কারণ লিখুন (কমপক্ষে ৩ অক্ষর)।",
  "admin-only324": "Owner admin only. / শুধু মালিক অ্যাডমিন।",
  "order-proof-locked311": "🔒 Proof is frozen (approved/paid/dispute) — it cannot be changed by the promoter. / প্রমাণ frozen (approved/paid/dispute) — প্রমোটার বদলাতে পারবেন না।",
  "deletion-not-requested313": "No pending deletion request for this promoter. Refreshing…",
  "campaign-idempotency-mismatch311": "This create form was already submitted with different details. Close and reopen the form to create another campaign.",
  // i334 friendly bn/en errors (1.1 brand money record)
  "funded-amount334": "Brand money amount must be a real USD amount above $0 (or clear all record fields). / ব্র্যান্ডের টাকার পরিমাণ $0-এর বেশি সঠিক USD হতে হবে (অথবা রেকর্ডের সব ঘর খালি করুন)।",
  "funded-date334": "Received date must be a real date, not in the future. / টাকা পাওয়ার তারিখ সঠিক হতে হবে, ভবিষ্যতের তারিখ নয়।",
  "funded-method334": "Write how the brand money arrived (method, e.g. bank / Binance / bKash). / ব্র্যান্ডের টাকা কীভাবে এসেছে লিখুন (method, যেমন bank / Binance / bKash)।",
  "funded-reference334": "Reference is too long (max 120 characters). / Reference বেশি লম্বা (সর্বোচ্চ ১২০ অক্ষর)।",
  "funded-record-rules-pending334": "Campaign saved, but the brand money record was NOT saved (rules pending) — edit and save the record again. / Campaign সেভ হয়েছে, কিন্তু ব্র্যান্ডের টাকার রেকর্ড সেভ হয়নি — edit করে আবার সেভ করুন।",
  // i338 friendly bn/en errors (1.3 proof verdict)
  "views-decreased338": "Counted views cannot go below the saved count — lower the amount instead if money must come down. / Counted views সেভ করা সংখ্যার নিচে নামানো যাবে না — টাকা কমাতে হলে amount কমান।",
  "views-parse338": "Could not read those views — type e.g. ১.৫ লাখ, 1.5M, 15 lakh or 1,500,000. / এই views পড়া যাচ্ছে না — যেমন ১.৫ লাখ, 1.5M, 15 lakh বা 1,500,000 লিখুন।",
  "approve-amount-zero362": "Approve is blocked at $0.00 — enter counted views and a real amount first. / $0-তে approve বন্ধ — আগে views ও টাকা লিখুন।",
  "ledger-sync-failed362": "Views/amount SAVED, but payout ledger sync failed — tap 🧮 Ledger sync on the payout/promoter before paying. / Views/টাকা সেভ হয়েছে, কিন্তু ledger sync হয়নি — পেমেন্টের আগে Ledger sync করুন।",
  "proof-not-frozen362": "Proof is not frozen yet — promoter can still change it; correction is only for frozen proof. / প্রমাণ এখনো frozen নয়।",
  "proof-correction-same362": "That is already the current proof link — nothing to correct. / এটাই বর্তমান প্রমাণ লিংক।",
  "announcement-expiry-past368": "Expiry date is in the past — pick today or a future date, or clear expiry. / মেয়াদের তারিখ পেরিয়ে গেছে — আজ বা ভবিষ্যতের তারিখ দিন, অথবা মেয়াদ খালি রাখুন।",
  "announcement-expiry-invalid368": "Expiry date is invalid. / মেয়াদের তারিখ ঠিক নেই।",
  "dispute-release-zero368": "Release is blocked at $0.00 — close without release instead. / $0 ছাড়া যাবে না — release ছাড়া close করুন।",
  "amount-frozen371": "⛔ Amount is frozen — this order is pending payment / reserved for a payout request. Use dispute/correction path, not amount edit. / টাকা frozen — pending payment/reserved অবস্থায় amount বদলানো যাবে না।",
  "contact-guest371": "Guest contact has no account — reply by email, no ticket can be created. / Guest-এর অ্যাকাউন্ট নেই — ইমেইলে উত্তর দিন।",
  "unfunded-override-required334": "This campaign is not fully funded by recorded brand money — selecting needs a written override reason (audited). / এই campaign-এ রেকর্ড করা ব্র্যান্ডের টাকায় পুরো funded নয় — সিলেক্ট করতে লিখিত override কারণ লাগবে (audit হবে)।",
};
const errText309 = (err: unknown) => ERR309[(err as Error)?.message || ""] || ((err as Error)?.message || "sync error — check connection/permissions");
// i338 (1.3) thumbnails: only image-like URLs (or a YouTube poster) are
// rendered as <img>; a Drive/Facebook page link is never shown as a
// "broken image" — it stays a plain link. Tap = open full size (zoom).
const imgLike338 = (url: string) =>
  /^https:\/\/[^\s]+\.(png|jpe?g|webp|gif|avif)(\?[^\s]*)?$/i.test(url.trim());
const ytThumb338 = (url: string) => {
  const c = canonicalProofUrl338(url);
  const id = c.startsWith("youtube.com/watch?v=") ? c.slice("youtube.com/watch?v=".length) : "";
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
};
function Thumb338({ src, href, label }: { src: string; href: string; label: string }) {
  const [broken338, setBroken338] = useState(false);
  if (!src) return null;
  return <div className="adm338-thumb">
    {broken338
      ? <div className="adm338-broken" role="img" aria-label={`${label} image broken`}>
          ⚠️ Image broken / ছবি ভাঙা</div>
      : <a href={safeHref309(href || src)} target="_blank" rel="noreferrer"
          aria-label={`${label} — open full size`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={label} loading="lazy" onError={() => setBroken338(true)} /></a>}
    <span>{label}</span>
  </div>;
}
const emptyForm308 = (): CampaignForm308 => ({
  title: "", brand: "", category: categories[0].name, desc: "", budget: 0,
  creatorsNeeded: 1, ratePerMillion: 0, platform: "Facebook · TikTok · YouTube",
  deadlineDate: "", funded: false, status: "draft",
  fundedRecord334: { amountUsd: "", receivedDate: "", method: "", reference: "" }, // i334
  assetPack: { logoLink: "", colour: "", tagline: "", donts: "" },
  rights: { ...DEFAULT_RIGHTS },
});

export default function P() {
  const { user, role } = useAuth();
  const isAdmin = role === "admin";
  const [tab, setTab] = useState<Tab308>("overview");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  // i362 inline result/error line: toast() is a global no-op (owner
  // removed toasts), so admin results MUST show here, sticky + dismiss.
  const [result362, setResult362] = useState<{ ok: boolean; text: string } | null>(null);
  const [offline329, setOffline329] = useState(false); // i329 (0.10)
  const [webview329, setWebview329] = useState(false);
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
  const [ann, setAnn] = useState<{ on: boolean; text: string; expiresAt342?: string; target342?: string }>({ on: false, text: "", expiresAt342: "", target342: "all" });
  const [auditFilter342, setAuditFilter342] = useState("all");
  const [backupMsg368, setBackupMsg368] = useState(""); // i368 inline backup truth, never toast-only
  const [preview342, setPreview342] = useState(false);
  const [lite343, setLite343] = useState(false); // i343 (2.5) auto on slow/save-data below
  const [kill324, setKill324] = useState<KillSwitch324>({ applies: false, withdraws: false, payouts: false }); // i324 (2.3)
  const [corr324, setCorr324] = useState<Record<string, { link: string; reason: string }>>({}); // i324 proof correction
  const [form, setForm] = useState<CampaignForm308>(emptyForm308());
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [revNotes362, setRevNotes362] = useState<Record<string, string>>({}); // i362 revision reason (promoter sees) ≠ internal note
  const [viewsIn, setViewsIn] = useState<Record<string, string>>({});
  const [fxIn338, setFxIn338] = useState<Record<string, string>>({}); // i338 (1.3) display-only taka echo rate, admin-entered, never saved
  // i338 (1.4) payout run mode: snapshot of pending ids at run start,
  // per-item checklist ticks (local only), CSV status/method filter.
  const [run338, setRun338] = useState(false);
  const [runIds338, setRunIds338] = useState<string[]>([]);
  const [check338, setCheck338] = useState<Record<string, { copied?: boolean; name?: boolean; amount?: boolean }>>({});
  const [csvFilter338, setCsvFilter338] = useState({ status: "all", method: "all" });
  const copyText338 = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text);
      setResult362({ ok: true, text: `${what} copied ✔ / কপি হয়েছে` }); }
    catch { setResult362({ ok: false, text: `Copy failed — long-press to copy manually / কপি হয়নি — নিজে কপি করুন: ${text}` }); }
  };
  const [amtIn, setAmtIn] = useState<Record<string, string>>({});
  const [reply, setReply] = useState<Record<string, string>>({});
  const [disputeReason319, setDisputeReason319] = useState<Record<string, string>>({}); // i319 required decision reason
  // i322 (0.3+0.4) receipt sheet state: one payout at a time, all
  // figures owner-entered (FX/BDT never invented or pre-filled).
  const [paySheet322, setPaySheet322] = useState<PayoutDoc | null>(null);
  const [preflight362, setPreflight362] = useState<{ ok: boolean;
    holds: Record<string, boolean>;
    ledgers: Record<string, { grossCents: number; heldCents: number } | null> } | null>(null); // i362
  const [payForm322, setPayForm322] = useState({ usd: "", fx: "", bdt: "", bdtTouched: false,
    trx: "", paidAt: "", nameMatch: false, last3: "", override324: "" }); // i324 cooling override reason
  const openPaySheet322 = (p: PayoutDoc) => {
    const now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    setPayForm322({ usd: (payoutRemainingCents322(p) / 100).toFixed(2), fx: "", bdt: "",
      bdtTouched: false, trx: "", paidAt: now.toISOString().slice(0, 16), nameMatch: false, last3: "", override324: "" });
    setPaySheet322(p);
  };
  // i324 (0.5) wallet age/cooling from the loaded promoter stamp;
  // the store transaction re-checks fresh — this is display + gating.
  const coolingOf324 = (ownerUid?: string) => {
    const u = users.find((x) => x.uid === ownerUid);
    return walletCooling324({ changedAtMs: u?.walletChangedAt324 ? Date.parse(u.walletChangedAt324) : null,
      firstAtMs: u?.walletFirstAt324 ? Date.parse(u.walletFirstAt324) : null,
      changeCount: u?.walletChangeCount324 ?? null, nowMs: Date.now() });
  };
  const ageText324 = (ms: number | null) => ms === null ? "unknown"
    : ms < 3600e3 ? `${Math.max(0, Math.floor(ms / 60e3))}m ago`
    : ms < 48 * 3600e3 ? `${Math.floor(ms / 3600e3)}h ago` : `${Math.floor(ms / 86400e3)}d ago`;
  const payCents322 = Math.round((Number(payForm322.usd) || 0) * 100);
  const fxNum322 = Number(payForm322.fx) || 0;
  const bdtPaisa322 = Math.round((Number(payForm322.bdt) || 0) * 100);
  const sheetErrs322 = paySheet322 ? validateReceipt322(
    { trxId: payForm322.trx, paidAt: payForm322.paidAt ? new Date(payForm322.paidAt).toISOString() : "",
      bdtPaisa: bdtPaisa322, fxRate: fxNum322, method: paySheet322.method,
      usdCents: payCents322, nameMatch: payForm322.nameMatch, accountLast3: payForm322.last3 },
    { method: paySheet322.method, account: paySheet322.account })
    .concat(payCents322 > payoutRemainingCents322(paySheet322) ? ["payout-overpay322"] : [])
    .concat(coolingOf324(paySheet322.ownerUid).cooling && payForm322.override324.trim().length < 3
      ? ["wallet-cooling324"] : []) // i324 override reason mandatory while cooling
    .concat(kill324.payouts ? ["kill-switch-payouts324"] : [])
    .concat(preflight362?.holds[paySheet322.ownerUid || ""] ? ["payout-hold343"] : []) // i362 preflight in sheet too
    .concat(users.find((x) => x.uid === paySheet322.ownerUid)?.suspended ? ["promoter-suspended-payout324"] : [])
    .concat(offline329 ? ["offline329"] : []) : []; // i324 kill switch; i329 offline lock
  const submitPaySheet322 = async () => {
    const p = paySheet322; if (!p || sheetErrs322.length) return;
    // i362 BDT vs USD×FX mismatch (>1%) needs an explicit confirm:
    // a mistyped FX/BDT must never silently become the receipt truth.
    const expectedBdt362 = Math.round(payCents322 * fxNum322);
    if (fxNum322 > 0 && bdtPaisa322 > 0 && expectedBdt362 > 0
        && Math.abs(bdtPaisa322 - expectedBdt362) / expectedBdt362 > 0.01
        && !window.confirm(`⚠️ BDT ${bdtEcho322(bdtPaisa322)} does not match ${money308(payCents322)} × FX ${fxNum322} = ${bdtEcho322(expectedBdt362)} (implied FX ${(bdtPaisa322 / payCents322).toFixed(2)}). Save this receipt anyway? / টাকা FX হিসাবের সঙ্গে মিলছে না — তবু সেভ করবেন?`)) return;
    const remaining = payoutRemainingCents322(p);
    const completes = payCents322 === remaining;
    let done322 = false;
    await act(completes ? "payout.paid" : "payout.partial", p.id, async () => {
      await recordPayoutPayment322(p.id, { trxId: payForm322.trx.trim(),
        paidAt: new Date(payForm322.paidAt).toISOString(), bdtPaisa: bdtPaisa322,
        fxRate: fxNum322, method: p.method, usdCents: payCents322,
        nameMatch: payForm322.nameMatch, accountLast3: payForm322.last3.trim() }, // i353 true tick
        { walletOverrideReason324: payForm322.override324.trim() }); // i324 audited override
      done322 = true;
    }, { uid: p.ownerUid || "", icon: "💰",
      text: completes ? `Payout sent: ${money308(payCents322)} to your ${p.method}. TrxID ${payForm322.trx.trim()}.`
        : `Partial payout sent: ${money308(payCents322)} to your ${p.method}. Remaining ${money308(remaining - payCents322)} is still payable. TrxID ${payForm322.trx.trim()}.`,
      href: "/dashboard/payment" },
      `${money308(payCents322)} ${p.method} ${maskAccount322(p.account)} Trx ${maskTrx322(payForm322.trx)} ${bdtEcho322(bdtPaisa322)} @${fxNum322}`); // i322 audit masked
    if (done322) { setPaySheet322(null);
      setCheck338((m) => { const n = { ...m }; delete n[p.id]; return n; }); } // i338 partial remainder needs fresh run checks
  };
  const [notifTo, setNotifTo] = useState("");
  // i329 (0.9+0.10) paginated queues + counts + URL/offline state.
  const [counts329, setCounts329] = useState<AdminCounts329 | null>(null);
  const [liab334, setLiab334] = useState<LiabilityBoard334 | null>(null); // i334 liability board
  const [money345, setMoney345] = useState<AdminMoney345 | null>(null); // i345 all amounts
  const [stale355, setStale355] = useState<string[]>([]); // i355 stale-on-failure visibly marked
  const fundInitialRef334 = useRef(JSON.stringify(emptyForm308().fundedRecord334));
  const fundKnownRef334 = useRef(true); // i334 false = record unreadable, empty form must not wipe it
  type PageMeta329 = { cursor: AdminCursor329 | null; hasMore: boolean;
    total: number | null; indexPending329?: boolean; legacy329?: boolean;
    loaded: boolean; loading: boolean };
  const [pageMeta329, setPageMeta329State] = useState<Record<string, PageMeta329>>({});
  const pageMetaRef329 = useRef<Record<string, PageMeta329>>({});
  const setPageMeta329 = (fn: (m: Record<string, PageMeta329>) => Record<string, PageMeta329>) => {
    pageMetaRef329.current = fn(pageMetaRef329.current);
    setPageMeta329State(pageMetaRef329.current);
  };
  const [loadedTabs329, setLoadedTabs329] = useState<string[]>([]);
  const [lookupFail371, setLookupFail371] = useState<string[]>([]); // i371 supporting-lookup failures, never swallowed
  const loadedTabsRef329 = useRef<Set<string>>(new Set());
  const loadersRef329 = useRef<Record<string, () => Promise<void>>>({});
  const queueSeqRef329 = useRef<Record<string, number>>({});
  const tabRef329 = useRef<Tab308>("overview");
  const [lastUpdated329, setLastUpdated329] = useState("");
  const [item329, setItem329] = useState("");
  const [unconfirmed329, setUnconfirmed329] = useState<
    { label: string; target: string; at: string; result: string } | null>(null);
  // i338 (1.3) duplicate proof links across the loaded orders (canonical)
  const dupMap338 = useMemo(() => duplicateProof338(orders.map((o) =>
    ({ id: o.id, proofLink: o.proofLink, liveLink: o.proof?.liveLink }))), [orders]);
  const trunc311 = Object.entries(pageMeta329)
    .filter(([, m]) => m.hasMore).map(([n]) => n); // i313 truncated queues never hard-block
  const tabReady329 = loadedTabs329.includes(tab);
  // i339 (1.2) triage feed + safe-bulk selection + compact-row expand
  // + payout account reveal (masked by default, reveal is deliberate).
  const [triage339, setTriage339] = useState<TriageRow339[]>([]);
  const [triageMeta339, setTriageMeta339] = useState<
    { loaded: boolean; loading: boolean; failed: string[]; approximate: boolean }>(
    { loaded: false, loading: false, failed: [], approximate: false });
  const triageSeqRef339 = useRef(0);
  const [sel339, setSel339] = useState<Record<string, string[]>>({});
  const [p360_341, setP360_341] = useState<Record<string, Promoter360_341 | "loading" | "error">>({});
  const dupFlags341 = useMemo(() => duplicateFlags341(users), [users]); // i341 warn-only
  const load360_341 = async (uid: string) => {
    setP360_341((m) => ({ ...m, [uid]: "loading" }));
    try { const d = await fetchPromoter360_341(uid);
      setP360_341((m) => ({ ...m, [uid]: d })); }
    catch { setP360_341((m) => ({ ...m, [uid]: "error" })); }
  };
  // i369 verification blind fix: approve/reject/bulk stay disabled
  // until the promoter's full doc (channels/socials/suspended) is
  // actually loaded — never decide from the queue row alone.
  const [verifyDoc369, setVerifyDoc369] = useState<Record<string, "loading" | "error" | "missing">>({});
  const [del360_369, setDel360_369] = useState<Record<string, Promoter360_341 | "loading" | "error">>({});
  const [exp339, setExp339] = useState<Record<string, boolean>>({});
  const [reveal339, setReveal339] = useState<Record<string, boolean>>({});
  const loadVerifyDoc369 = async (uid: string) => { // i369 one promoter doc
    setVerifyDoc369((m) => ({ ...m, [uid]: "loading" }));
    try { const found = await fetchAdminUsersByIds329([uid]);
      if (found.length) { upsert329(setUsers, found, (u) => u.uid);
        setVerifyDoc369((m) => { const n = { ...m }; delete n[uid]; return n; }); }
      else setVerifyDoc369((m) => ({ ...m, [uid]: "missing" })); }
    catch { setVerifyDoc369((m) => ({ ...m, [uid]: "error" })); }
  };
  const loadDelAmounts369 = async (uid: string) => { // i369 deletion amounts first
    setDel360_369((m) => ({ ...m, [uid]: "loading" }));
    try { const d = await fetchPromoter360_341(uid);
      setDel360_369((m) => ({ ...m, [uid]: d })); }
    catch { setDel360_369((m) => ({ ...m, [uid]: "error" })); }
  };
  const toggleSel339 = (queue: string, id: string, on: boolean) =>
    setSel339((m) => ({ ...m, [queue]: on
      ? [...new Set([...(m[queue] || []), id])]
      : (m[queue] || []).filter((x) => x !== id) }));
  const campKeyRef311 = useRef(""); const notifNonceRef311 = useRef(0);
  const newCampKey311 = () => { campKeyRef311.current = Date.now().toString(36) + Math.random().toString(36).slice(2, 12); };
  const [notifText, setNotifText] = useState("");

  // i329 (0.9) per-tab lazy load: opening admin reads counts + the
  // active tab's first pages only (≤150-read budget model in store),
  // never all 13 queues. Load more appends the next cursor page.
  const upsert329 = <T,>(setter: (fn: (prev: T[]) => T[]) => void,
    items: T[], key: (x: T) => string) =>
    setter((prev) => { const m = new Map(prev.map((x) => [key(x), x]));
      items.forEach((x) => m.set(key(x), x)); return [...m.values()]; });
  async function loadQueue329<T>(name: string, label: string,
    fetcher: (c: AdminCursor329 | null) => Promise<AdminPage329<T>>,
    setter: (fn: (prev: T[]) => T[]) => void, key: (x: T) => string,
    append = false, after?: (items: T[]) => Promise<void>) {
    const meta = pageMetaRef329.current[name];
    if (append && !meta?.cursor) return;
    const seq = (queueSeqRef329.current[name] = (queueSeqRef329.current[name] || 0) + 1);
    setPageMeta329((m) => ({ ...m, [name]: { cursor: m[name]?.cursor ?? null,
      hasMore: m[name]?.hasMore ?? false, total: m[name]?.total ?? null,
      loaded: m[name]?.loaded ?? false, loading: true } }));
    try {
      const page = await fetcher(append ? meta.cursor : null);
      if (queueSeqRef329.current[name] !== seq) return; // newer load wins
      setter((prev) => append ? mergeAdminPage329(prev, page.items, key) : page.items);
      setPageMeta329((m) => ({ ...m, [name]: { cursor: page.cursor,
        hasMore: page.hasMore, total: page.total ?? m[name]?.total ?? null,
        indexPending329: page.indexPending329, legacy329: page.legacy329,
        loaded: true, loading: false } }));
      setLoadErr309((prev) => prev.filter((x) => x !== label));
      if (after) { try { await after(page.items);
          setLookupFail371((prev) => prev.filter((x) => x !== label)); }
        catch { setLookupFail371((prev) => prev.includes(label) ? prev : [...prev, label]); } } // i371 banner + blind actions disabled
    } catch {
      if (queueSeqRef329.current[name] !== seq) return;
      setPageMeta329((m) => ({ ...m, [name]: { cursor: m[name]?.cursor ?? null,
        hasMore: m[name]?.hasMore ?? false, total: m[name]?.total ?? null,
        loaded: m[name]?.loaded ?? false, loading: false } }));
      setLoadErr309((prev) => prev.includes(label) ? prev : [...prev, label]); // i309 failure shown, never fake-empty
    }
  }
  const supportUsers329 = async (uids: string[]) => {
    const found = await fetchAdminUsersByIds329(uids);
    upsert329(setUsers, found, (u) => u.uid);
  };
  // i360 supporting campaign lookups live in their OWN map: they must
  // never pollute the campaigns queue list/counts (support rows only).
  const [supportCamps360, setSupportCamps360] = useState<Record<string, AdminCampaign>>({});
  const supportCamps329 = async (ids: string[]) => {
    const found = await fetchAdminCampaignsByIds329(ids);
    setSupportCamps360((m) => { const n = { ...m };
      found.forEach((c) => { n[c.id] = c; }); return n; });
  };
  const campOf360 = (id?: string) => camps.find((c) => c.id === id)
    || (id ? supportCamps360[id] : undefined);
  function loadTab329(tabId: Tab308, force = false): Promise<void> {
    if (!force && loadedTabsRef329.current.has(tabId)) return Promise.resolve();
    loadedTabsRef329.current.add(tabId);
    setLoadedTabs329([...loadedTabsRef329.current]);
    const runs371: Promise<void>[] = []; // i371 refresh awaits loaders
    const reg = (name: string, run: (append: boolean) => Promise<void>) => {
      loadersRef329.current[name] = () => run(true); runs371.push(run(false));
    };
    if (tabId === "overview") { // i339 (1.2) bounded triage feed only
      const seq339 = ++triageSeqRef339.current;
      setTriageMeta339((m) => ({ ...m, loading: true }));
      runs371.push(fetchAdminTriage339().then((r) => {
        if (triageSeqRef339.current !== seq339) return; // newer load wins
        setTriage339(r.rows);
        setTriageMeta339({ loaded: true, loading: false,
          failed: r.failed, approximate: r.approximate });
      }).catch(() => {
        if (triageSeqRef339.current !== seq339) return;
        setTriageMeta339({ loaded: true, loading: false,
          failed: ["all queues"], approximate: false }); // never fake-empty
      }));
    }
    if (tabId === "campaigns") {
      reg("campaigns", (a) => loadQueue329("campaigns", "campaigns",
        fetchAdminCampaigns, setCamps, (c) => c.id, a));
      reg("orders", (a) => loadQueue329("orders", "orders",
        fetchAdminOrders308, setOrders, (o) => o.id, a)); // i356 per-campaign order money
      reg("applications", (a) => loadQueue329("applications", "applications",
        fetchAdminApplications308, setApps, (x) => x.id, a,
        async (items) => { await supportUsers329(items.map((x) => x.creatorUid));
          await supportCamps329(items.map((x) => x.campaignId)); }));
    } else if (tabId === "applications") {
      reg("applications", (a) => loadQueue329("applications", "applications",
        fetchAdminApplications308, setApps, (x) => x.id, a,
        async (items) => { await supportUsers329(items.map((x) => x.creatorUid));
          await supportCamps329(items.map((x) => x.campaignId)); }));
    } else if (tabId === "orders") {
      reg("orders", (a) => loadQueue329("orders", "orders",
        fetchAdminOrders308, setOrders, (o) => o.id, a,
        async (items) => { await supportCamps329(items.map((o) => o.campaignId || ""));
          // i338 (1.3) legacy orders: expected views from application
          const need338 = items.filter((o) => !o.expectedViews338 && o.applicationId);
          if (need338.length) {
            const exp338 = await fetchAdminExpectedViews338(need338.map((o) => o.applicationId!));
            if (exp338.size) setOrders((prev) => prev.map((o) =>
              !o.expectedViews338 && o.applicationId && exp338.has(o.applicationId)
                ? { ...o, expectedViews338: exp338.get(o.applicationId) } : o));
          } }));
    } else if (tabId === "payouts") {
      reg("payouts", (a) => loadQueue329("payouts", "payouts",
        fetchAdminPayouts308, setPayouts, (x) => x.id, a,
        async (items) => { const owners362 = items
            .filter((x) => payoutStatus98(x.status) === "pending")
            .map((x) => x.ownerUid || "");
          await supportUsers329(owners362);
          setPreflight362(await fetchPayoutPreflight362(owners362)); })); // i362 hold+ledger preflight
      if (!pageMetaRef329.current.orders?.loaded)
        reg("orders", (a) => loadQueue329("orders", "orders",
          fetchAdminOrders308, setOrders, (o) => o.id, a)); // integrity display
    } else if (tabId === "promoters") {
      reg("verification queue", (a) => loadQueue329("verification queue", "verification queue",
        (c) => fetchPendingUsers(c, counts329?.pendingVerify), setPending, (u) => u.uid, a));
      reg("promoters", (a) => loadQueue329("promoters", "promoters",
        (c) => fetchAdminUsers308(c, counts329?.promoters), setUsers, (u) => u.uid, a));
    } else if (tabId === "support") {
      reg("tickets", (a) => loadQueue329("tickets", "tickets",
        fetchAdminTickets, setTickets, (t) => t.id, a,
        async (items) => { await supportUsers329(items.map((t) => t.ownerUid)); })); // i356 promoter names
      reg("contact inbox", (a) => loadQueue329("contact inbox", "contact inbox",
        fetchAdminContactMessages308, setContact, (m) => m.id, a));
    } else if (tabId === "more") {
      reg("disputes", (a) => loadQueue329("disputes", "disputes",
        fetchAdminDisputes, setDisputes, (d) => d.id, a,
        async (items) => { const found = await fetchAdminOrdersByIds329(
            items.map((d) => d.orderId)); // i368 resolved disputes load their order too
          upsert329(setOrders, found, (o) => o.id);
          await supportUsers329(items.map((d) => d.raisedBy)); // i368 promoter names
          await supportCamps329(found.map((o) => o.campaignId || "")); })); // i368 campaign names
      reg("reports", (a) => loadQueue329("reports", "reports",
        fetchAdminReports, setReports, (r) => r.id, a));
      // reviews + audit log load lazily when their panels open (budget)
      loadersRef329.current["reviews"] = () => loadQueue329("reviews", "reviews",
        fetchAdminReviews308, setReviews, (r) => r.id, true);
      loadersRef329.current["audit log"] = () => loadQueue329("audit log", "audit log",
        fetchAuditLogs, setAudit, (e) => e.id, true);
    }
    if (tabId === "promoters")
      loadersRef329.current["deletion requests"] = () =>
        loadQueue329("deletion requests", "deletion requests",
          fetchDeletionRequests308, setDeletions, (d) => d.uid, true);
    return Promise.allSettled(runs371).then(() => undefined); // i371
  }
  const refresh = useCallback(async (tabOverride?: Tab308) => {
    const seq309 = ++refreshSeq309.current; // i309 older refresh never overwrites newer
    const active = tabOverride || tabRef329.current;
    const [countsR, annR, killR, liabR, moneyR] = await Promise.allSettled([
      fetchAdminCounts329(), fetchAnnouncement(),
      fetchKillSwitch324(), fetchLiability334(), fetchAdminMoney345()]); // i334+i345 aggregates
    if (refreshSeq309.current !== seq309) return;
    if (countsR.status === "fulfilled") setCounts329(countsR.value);
    if (liabR.status === "fulfilled") setLiab334(liabR.value);
    if (moneyR.status === "fulfilled") setMoney345(moneyR.value);
    setStale355([liabR.status === "rejected" ? "liability" : "",
      moneyR.status === "rejected" ? "all-amounts" : "",
      countsR.status === "rejected" ? "counts" : ""].filter(Boolean)); // i355
    if (annR.status === "fulfilled" && annR.value) setAnn(annR.value);
    if (killR.status === "fulfilled") setKill324(killR.value);
    const failed: string[] = [];
    if (countsR.status === "rejected") failed.push("counts");
    if (killR.status === "rejected") failed.push("kill switch");
    setLoadErr309((prev) => [...new Set([...prev.filter((x) =>
      !["counts", "kill switch"].includes(x)), ...failed])]);
    // Other tabs go stale after a refresh/action; they reload on visit.
    const activeQueues329: Record<string, string[]> = {
      campaigns: ["campaigns", "applications", "orders"], applications: ["applications"],
      orders: ["orders"], payouts: ["payouts", "orders"],
      promoters: ["verification queue", "promoters", "deletion requests"],
      support: ["tickets", "contact inbox"],
      more: ["disputes", "reports", "reviews", "audit log"], overview: [] };
    setPageMeta329((m) => Object.fromEntries(Object.entries(m).map(([n, v]) =>
      [n, (activeQueues329[active] || []).includes(n)
        && !["reviews", "audit log", "deletion requests"].includes(n) // i371 lazy panels always reload on open
        ? v : { ...v, loaded: false }])));
    loadedTabsRef329.current = new Set([active]);
    setLoadedTabs329([active]);
    setReveal339({}); // i339 accounts re-mask on every refresh
    setSel339({}); // i339 bulk selection never survives a data refresh (bulk retain re-applies after)
    setP360_341({}); setDel360_369({}); setVerifyDoc369({}); // i371 360/verify caches never stale
    setSupportCamps360({}); setPreflight362(null); setLookupFail371([]);
    await loadTab329(active, true); // i371 last-updated only after queues actually loaded
    if (refreshSeq309.current !== seq309) return;
    setLastUpdated329(new Date().toLocaleTimeString("en-GB",
      { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const goTab329 = (id: Tab308, el?: HTMLElement | null) => {
    tabRef329.current = id; setTab(id); setQ(""); setItem329(""); // i313 search is per-section
    try { window.history.pushState(null, "", `?tab=${id}`); } catch {}
    el?.scrollIntoView({ block: "nearest", inline: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    loadTab329(id);
  };
  const copyItemLink329 = async (id: string) => {
    setItem329(id);
    const url = `${window.location.pathname}?tab=${tabRef329.current}&item=${encodeURIComponent(id)}`;
    try { window.history.pushState(null, "", url); } catch {}
    try { await navigator.clipboard.writeText(window.location.origin + url);
      setResult362({ ok: true, text: "Link copied ✔ / লিংক কপি হয়েছে" }); }
    catch { setResult362({ ok: false, text: "Copy failed — link is in the address bar / লিংক ঠিকানার বারে আছে" }); }
  };
  useEffect(() => {
    if (!isAdmin) return;
    const st = adminUrlState329(window.location.search,
      TABS308.map(([id]) => id)) as { tab: Tab308; item: string };
    tabRef329.current = st.tab; setTab(st.tab); setItem329(st.item);
    refresh(st.tab);
    const onPop = () => { // i329 back-history restores tab + item
      const s2 = adminUrlState329(window.location.search,
        TABS308.map(([id]) => id)) as { tab: Tab308; item: string };
      tabRef329.current = s2.tab; setTab(s2.tab); setItem329(s2.item);
      loadTab329(s2.tab);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);
  useEffect(() => { const c = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (c?.saveData || ["slow-2g", "2g", "3g"].includes(c?.effectiveType || "")) setLite343(true); }, []);
  useEffect(() => { // i329 offline strip + webview banner state
    const sync = () => setOffline329(!navigator.onLine);
    sync(); setWebview329(isWebviewUa329(navigator.userAgent));
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync); };
  }, []);
  useEffect(() => { // i329 ?item= highlight + scroll once its card exists
    if (!item329) return;
    const t = setTimeout(() => document.querySelector(
      `[id^="adm329-"][id$="-${CSS.escape(item329)}"]`) // i369 queue-prefixed ids
      ?.scrollIntoView({ block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 350);
    return () => clearTimeout(t);
  }, [item329, tab, lastUpdated329, loadedTabs329]);
  useEffect(() => { try { const a = JSON.parse(localStorage.getItem("bhuiyan-announcement") || "null"); if (a) setAnn(a); } catch {} }, []);

  async function act(label: string, target: string, fn: () => Promise<void>,
    notify?: { uid: string; icon: string; text: string; href?: string }, detail309 = "") {
    if (busyRef309.current) return; // i309 same-tick double click cannot duplicate writes
    if (offline329) { // i360 offline locks EVERY money/state action, not just payout/proof/dispute
      setResult362({ ok: false, text: "Failed: " + ERR309["offline329"] }); return; }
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
      // i362 result inline; audit-remote failure reported SEPARATELY
      // from the action result (action done, audit only local).
      setResult362({ ok: !notifyFailed309 && e.remoteOk362 !== false,
        text: "Done ✔ " + label
          + (notifyFailed309 ? " · ⚠️ promoter notification failed — tell them manually" : "")
          + (e.remoteOk362 === false ? " · ⚠️ audit log remote save failed (local copy kept) / audit সেভ হয়নি" : "") });
      if (/reject|revision/.test(label)) setNotes((m) => ({ ...m, [target]: "" })); // i313 extension/cancel never wipe a typed note
      if (label.startsWith("dispute.")) setDisputeReason319((m) => ({ ...m, [target]: "" })); // i319 reason consumed
      if (/proof\.approve|views\.update/.test(label)) {
        setViewsIn((m) => { const n = { ...m }; delete n[target]; return n; });
        setAmtIn((m) => { const n = { ...m }; delete n[target]; return n; });
      }
      await refresh();
    } catch (err) {
      setResult362({ ok: false, text: "Failed: " + errText309(err) }); // i362 inline error
      if ((err as Error)?.message === "firestore-timeout")
        setUnconfirmed329({ label, target, result: "",
          at: new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka" }) }); // i329 mid-write timeout: may have saved
      await refresh(); // i309 stale UI resyncs after a rejected transition
    } finally { busyRef309.current = false; setBusy(""); }
  }
  const confirm309 = (msg: string) => typeof window === "undefined" || window.confirm(msg); // i309 phone mis-tap guard
  const match = (o: unknown) => !q.trim() ||
    JSON.stringify(o).toLowerCase().includes(q.trim().toLowerCase());
  // i339 (1.2) triage tap: open the item's tab with ?tab=&item= sync.
  const goItem339 = (tabId: Tab308, id: string) => {
    tabRef329.current = tabId; setTab(tabId); setQ(""); setItem329(id);
    try { window.history.pushState(null, "",
      `?tab=${tabId}&item=${encodeURIComponent(id)}`); } catch {}
    loadTab329(tabId);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // i339 (1.2) SAFE BULK ONLY: verify / shortlist / processing, gated by
  // the store allowlist bulkSafe339. There is deliberately NO bulk path
  // to recordPayoutPayment322 (mark-paid), selectApplication239,
  // proof-approve, reject, mark-failed, suspend or dispute outcomes —
  // those stay one-by-one. Sequential, per-item audit, partial failures
  // reported by name, capped at BULK_CAP339, one refresh at the end.
  async function bulkAct339(action: BulkAction339, queue: string,
    items: { id: string; label: string }[],
    runOne: (id: string) => Promise<void>,
    notifyOne?: (id: string) => { uid: string; icon: string; text: string; href?: string }) {
    if (!bulkSafe339(action)) { // unreachable by type; runtime belt-and-braces
      setResult362({ ok: false, text: "Failed: bulk is only for verify/shortlist/processing / Bulk শুধু verify/shortlist/processing-এর জন্য" });
      return;
    }
    if (busyRef309.current || !items.length) return;
    if (offline329) { // i360 bulk state actions locked offline too
      setResult362({ ok: false, text: "Failed: " + ERR309["offline329"] }); return; }
    const capped339 = items.slice(0, BULK_CAP339);
    const names339 = capped339.slice(0, 8).map((x) => x.label).join(", ")
      + (capped339.length > 8 ? ` +${capped339.length - 8} more` : "");
    if (!confirm309(`Bulk ${action} ${capped339.length} item(s)?\n${names339}`
      + (items.length > BULK_CAP339
        ? `\nOnly the first ${BULK_CAP339} (oldest selected) run now; the rest stay selected in the queue.` : "")
      + `\n/ ${capped339.length}টি আইটেমে bulk ${action} করবেন?`)) return;
    busyRef309.current = true; setBusy("bulk339" + queue);
    let ok339 = 0; let auditFail362 = 0; const failed339: string[] = []; const failedIds371: string[] = []; // i362+i371
    try {
      for (const item of capped339) {
        try {
          await runOne(item.id);
          const notify = notifyOne?.(item.id);
          if (notify?.uid) { try {
            await createNotification308(notify.uid, notify.icon, notify.text,
              notify.href, `bulk339:${action}:${item.id}:${Date.now().toString(36)}${++notifNonceRef311.current}`);
          } catch { /* action done; notification failure noted in summary */ } }
          const e = await logAudit(user?.uid || "admin", user?.name || "Admin",
            `bulk.${action}339`, item.id, `bulk ${action} (${capped339.length} items)`);
          setAudit((prev) => [e, ...prev.filter((x) => x.id !== e.id)]);
          if (e.remoteOk362 === false) auditFail362++; // i362 separate
          ok339++;
        } catch (err) { failed339.push(`${item.label}: ${errText309(err)}`); failedIds371.push(item.id); }
      }
    } finally { busyRef309.current = false; setBusy(""); }
    const retained371 = [...items.slice(BULK_CAP339).map((x) => x.id), ...failedIds371]; // i371 >25 + failed stay selected
    setResult362({ ok: !failed339.length && !auditFail362, // i362 inline
      text: (failed339.length
        ? `Bulk ${action}: ${ok339} done, ${failed339.length} failed — ${failed339.slice(0, 3).join(" · ")}${failed339.length > 3 ? " …" : ""}`
        : `Done ✔ Bulk ${action}: ${ok339} item(s) / ${ok339}টি হয়ে গেছে`)
        + (retained371.length ? ` · ${retained371.length} retained selected / সিলেক্ট থাকল` : "")
        + (auditFail362 ? ` · ⚠️ audit remote save failed ×${auditFail362} (local copies kept)` : "") });
    await refresh();
    if (retained371.length) setSel339((m) => ({ ...m, [queue]: retained371 })); // i371 after refresh clear
  }
  // i339 (1.2) age chip + stripe: icon + text + colour together, SLA is
  // an internal aim (never a promise to promoters), unknown stays unknown.
  const AGE_BAND339: Record<string, string> = {
    fresh: "within aim / লক্ষ্যের মধ্যে", waiting: "waiting / অপেক্ষায়",
    overdue: "overdue / দেরি হয়েছে", critical: "critical / জরুরি",
    unknown: "age unknown / বয়স অজানা" };
  const stripe339 = (kind: TriageKind339, createdAt?: string) =>
    `adm339-stripe-${queueAge339(kind, createdAt, Date.now()).band}`;
  const AgeChip339 = ({ kind, createdAt }: { kind: TriageKind339; createdAt?: string }) => {
    const a = queueAge339(kind, createdAt, Date.now());
    return <span className={`badge adm339-age-${a.band}`}
      title={`Internal aim ${a.slaHours}h — not a promise to promoters / অভ্যন্তরীণ লক্ষ্য ${a.slaHours} ঘণ্টা`}>
      {a.band === "critical" ? "🔴" : a.band === "overdue" ? "🟠"
        : a.band === "waiting" ? "🟡" : a.band === "fresh" ? "🟢" : "⚪"}
      {" "}⏱ {a.ageMs === null ? AGE_BAND339.unknown
        : `${ageText339(a.ageMs)} old · ${AGE_BAND339[a.band]} (aim ${a.slaHours}h)`}
    </span>;
  };
  const TRIAGE_KIND339: Record<TriageKind339, string> = {
    payout: "💰 Payout / পেআউট", proof: "🎬 Proof / প্রমাণ",
    application: "📨 Application / আবেদন", dispute: "⚖️ Dispute / বিরোধ",
    ticket: "🎧 Ticket / টিকিট", verification: "✔ Verification / যাচাই",
    report: "🚩 Report / রিপোর্ট", contact: "✉️ Contact / যোগাযোগ" };
  // i338 (1.4) payout run derivations: pending grouped bKash->Nagad->
  // Binance oldest-first; progress counts snapshot ids that have left
  // pending. Run mode shows pending only, in run order.
  const runGroups338 = useMemo(() => payoutRunGroups338(payouts), [payouts]);
  const runFlat338 = runGroups338.flatMap((g) => g.items);
  const nextRunId338 = run338 ? runFlat338[0]?.id : undefined;
  const runDone338 = runIds338.filter((id) => {
    const p = payouts.find((x) => x.id === id);
    return !p || payoutStatus98(p.status) !== "pending";
  }).length;
  const displayPayouts338 = run338 ? runFlat338.filter(match) : payouts.filter(match);
  const appliedCount = useMemo(() => {
    const m = new Map<string, number>();
    apps.filter((a) => ["applied", "selected"].includes(a.status)) // i309 withdrawn/rejected are not waiting applicants
      .forEach((a) => m.set(a.campaignId, (m.get(a.campaignId) || 0) + 1));
    return m;
  }, [apps]);
  const liabFallback362 = (!liab334?.liability && (orders.length || payouts.length))
    ? liabilityFromDocs334(orders, payouts) : null;
  const liabShow362 = liab334?.liability || liabFallback362;
  const stats = useMemo(() => ({ // i329 KPI via count queries; loaded-page fallback
    promoters: counts329?.promoters ?? (users.length || null),
    liveCamps: counts329?.liveCamps ?? (camps.length ? camps.filter((c) => c.status === "live").length : null),
    pendingApps: counts329?.pendingApps ?? (apps.length ? apps.filter((a) => a.status === "applied").length : null),
    pendingProofs: counts329?.pendingProofs ?? (orders.length
      ? orders.filter((o) => /proof submitted|proof_submitted|submitted|under review/i.test(o.status)).length : null),
    pendingPayouts: payouts.filter((p) => payoutStatus98(p.status) === "pending"),
    pendingPayoutCount: counts329?.pendingPayouts
      ?? (payouts.length ? payouts.filter((p) => payoutStatus98(p.status) === "pending").length : null),
    pendingPayoutCents: counts329?.pendingPayoutCents
      ?? (payouts.length ? payouts.filter((p) => payoutStatus98(p.status) === "pending")
        .reduce((sum, p) => sum + payoutRemainingCents322(p), 0) : null),
    paidTotal: counts329?.paidCents
      ?? (payouts.length ? payouts.reduce((sum, p) => sum + payoutPaidCents322(p), 0) : null), // i322 partials sent count too
    openTickets: counts329?.openTickets ?? (tickets.length ? tickets.filter((t) => t.status === "open").length : null),
    openDisputes: counts329?.openDisputes ?? (disputes.length ? disputes.filter((d) => d.status === "open").length : null),
  }), [counts329, users, camps, apps, orders, payouts, tickets, disputes]);
  const kpi329 = (v: number | null) => v === null ? "—" : v.toLocaleString("en-US"); // i329 skeleton value, not fake-zero
  const kpiMoney329 = (v: number | null) => v === null ? "—" : money308(v);
  const tabBadge329 = (id: Tab308): number | null => {
    if (!counts329) return null;
    const sum = (a: number | null, b: number | null) =>
      a === null && b === null ? null : (a || 0) + (b || 0);
    switch (id) {
      case "payouts": return counts329.pendingPayouts;
      case "orders": return counts329.pendingProofs;
      case "applications": return counts329.pendingApps;
      case "campaigns": return counts329.draftCamps;
      case "promoters": return sum(counts329.pendingVerify, counts329.deletions); // i368 deletions badge
      case "support": return sum(counts329.openTickets, counts329.openContact);
      case "more": { const paused368 = [kill324.applies, kill324.withdraws, kill324.payouts]
          .filter(Boolean).length; // i368 kill-switch paused counts on More badge
        const base368 = sum(counts329.openDisputes, counts329.openReports);
        return base368 === null && !paused368 ? null : (base368 || 0) + paused368; }
      default: return null;
    }
  };
  // i329 (0.10) status badge: colour truth + icon + text together.
  const SB329 = ({ status }: { status: string }) => {
    const b = adminStatusBadge329(status);
    return <span className={`badge ${b.cls}`}>{b.icon} {status}</span>;
  };
  // i334 (1.1) funded truth chip: record vs budget, icon+text+amount.
  const FundedChip334 = ({ c }: { c: AdminCampaign }) => {
    const t = fundedTruth334({ budgetCents: c.budgetCents ?? Math.round((c.budget || 0) * 100),
      fundedFlag: c.funded, record: c.funding334, recordKnown: c.fundingKnown334 });
    if (t.state === "funded") return <span className="badge green">✔ Funded {money308(t.recordedCents)}
      {t.pct !== null && t.pct > 100 ? ` (${t.pct}%)` : ""} / Funded</span>;
    if (t.state === "partial") return <span className="badge amber">⏳ Partial {money308(t.recordedCents)}
      {" "}of {money308(t.budgetCents)} ({t.pct}%) · short {money308(t.shortfallCents)} / আংশিক</span>;
    if (t.state === "legacy") return <span className="badge amber">⚠️ Funded label only — no money record / শুধু লেবেল, টাকার রেকর্ড নেই</span>;
    if (t.state === "unknown") return <span className="badge gray">? Funding record unknown (rules pending) / রেকর্ড অজানা</span>;
    return <span className="badge red">⛔ Unfunded / Funded নয়</span>;
  };
  const ItemLink329 = ({ id }: { id: string }) => (
    <button type="button" className="adm329-linkbtn" aria-label="Copy link to this item / এই আইটেমের লিংক কপি"
      title="Copy link / লিংক কপি" onClick={() => copyItemLink329(id)}>🔗</button>);
  const QueueFooter329 = ({ name, count }: { name: string; count: number }) => {
    const m = pageMeta329[name];
    if (!m?.loaded && !m?.loading) return null;
    return <div className="adm329-loadmore">
      {m.total !== null && <p className="adm308-muted" role="status" style={{ margin: 0 }}>
        Showing {count.toLocaleString("en-US")} of {m.total.toLocaleString("en-US")}
        {m.hasMore ? " (Truncated: more below — Load more / আরও আছে)" : ""}
        {lastUpdated329 ? ` · Last updated ${lastUpdated329} (Asia/Dhaka)` : ""}</p>}
      {m.indexPending329 && <p className="adm308-muted" style={{ margin: 0 }}>
        ⚠️ Order approximate / ক্রম আনুমানিক।</p>}
      {m.legacy329 && <p className="adm308-muted" style={{ margin: 0 }}>
        ⚠️ Some legacy records have no date/status — fallback list shows all.
        / কিছু পুরনো রেকর্ডে তারিখ/স্ট্যাটাস নেই — fallback-এ সব দেখানো হচ্ছে।</p>}
      {m.hasMore && <button type="button" className="btn btn-purple" disabled={m.loading}
        onClick={() => loadersRef329.current[name]?.()}>
        {m.loading ? "Loading… / লোড হচ্ছে…" : "⬇ Load more / আরও দেখুন"}</button>}
    </div>;
  };
  const Skeleton329 = ({ name }: { name: string }) =>
    pageMeta329[name]?.loading && !pageMeta329[name]?.loaded
      ? <div aria-label="Loading queue / কিউ লোড হচ্ছে">
          {[0, 1, 2].map((i) => <div className="adm329-skel" key={i}><i /><i /><i /></div>)}
        </div> : null;

  if (!isAdmin) return ( // i264 non-admin never sees demo queue/actions
    <DashShell title="Admin" sub="Admin access only.">
      {isWebviewUa329(typeof navigator === "undefined" ? "" : navigator.userAgent) &&
        <div className="adm329-webview" role="alert">⚠️ You are inside an app browser (Facebook/Instagram) — Google sign-in often fails here. Open this page in Chrome. / আপনি অ্যাপের ভিতরের ব্রাউজারে আছেন — Google সাইন-ইন এখানে প্রায়ই ব্যর্থ হয়। Chrome-এ এই পেজ খুলুন।</div>}
      <div className="panel"><h3>No admin access</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>This account is not an admin, so no queues or actions are shown. Admin access is owner-only and cannot be requested or applied for.</p>
      </div>
    </DashShell>);

  const formDirty309 = showForm && !!(form.title.trim() || form.brand.trim() || form.desc.trim());
  const discardForm309 = () => !formDirty309 || confirm309("Discard the unsaved campaign form?");
  const saveCampaign = () => {
    // i334 brand money record: validate before any write; save after
    // the campaign (needs its id); unchanged record is never rewritten
    // (pre-rules-publish edits keep working), unreadable record with
    // empty fields is never wiped.
    const fr = form.fundedRecord334 || { amountUsd: "", receivedDate: "", method: "", reference: "" };
    const rec334 = { amountCents: fr.amountUsd.trim() === "" ? 0 : Math.round(Number(fr.amountUsd) * 100),
      receivedDate: fr.receivedDate, method: fr.method, reference: fr.reference };
    const recChanged334 = JSON.stringify(fr) !== fundInitialRef334.current;
    const today334 = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
    const truth334 = fundedTruth334({ budgetCents: Math.round((form.budget || 0) * 100),
      fundedFlag: form.funded, record: rec334.amountCents > 0 ? rec334 : null, recordKnown: true });
    // i334 a known record owns the flag: budget edits re-derive it, a
    // cleared record un-funds; manual flag only survives with no record.
    const formToSave334 = fundKnownRef334.current && (rec334.amountCents > 0 || recChanged334)
      ? { ...form, funded: truth334.state === "funded" } : form;
    return act(editId ? "campaign.update" : "campaign.create", editId || form.title, async () => {
      const errs = form.assetPack ? validateAssetPack(form.assetPack) : [];
      if (errs.length) throw new Error("Check logo link (public https) / colour / tagline length");
      if (recChanged334) { const fe = validateFundedRecord334(rec334, today334);
        if (fe.length) throw new Error(fe[0]); }
      let campId334 = editId || "";
      if (editId) {
        const cur = camps.find((c) => c.id === editId);
        await adminUpdateCampaign308(editId, formToSave334, cur?.selected || 0);
      } else { if (!campKeyRef311.current) newCampKey311();
        campId334 = await adminCreateCampaign308(formToSave334, campKeyRef311.current); }
      if (recChanged334) // i334 record + funded flip + audit, one tx in store
        await saveCampaignFunding334(user?.uid || "admin", campId334, rec334,
          Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
      newCampKey311(); // i311 regenerate after success
      fundInitialRef334.current = JSON.stringify(emptyForm308().fundedRecord334);
      fundKnownRef334.current = true;
      setShowForm(false); setEditId(null); setForm(emptyForm308());
    }, undefined, recChanged334
      ? `funded334 state ${truth334.state} recorded ${rec334.amountCents}c budget ${truth334.budgetCents}c`
      : "");
  };
  const editCampaign = (c: AdminCampaign, clone = false) => {
    if (!discardForm309()) return;
    if (clone) newCampKey311(); // i311 clone gets fresh idempotency key
    setForm({
      title: clone ? c.title + " (copy)" : c.title, brand: c.brand,
      category: c.category || categories[0].name, desc: c.desc || "",
      budget: c.budget || 0, creatorsNeeded: c.creatorsNeeded || 1,
      ratePerMillion: c.ratePerMillion || 0, platform: c.platform || "Facebook · TikTok · YouTube",
      deadlineDate: c.deadlineDate || "", funded: clone ? false : !!c.funded, // i334 clone never copies funded
      fundedRecord334: clone || !c.funding334
        ? { amountUsd: "", receivedDate: "", method: "", reference: "" }
        : { amountUsd: (c.funding334.amountCents / 100).toFixed(2),
            receivedDate: c.funding334.receivedDate, method: c.funding334.method,
            reference: c.funding334.reference },
      status: clone ? "draft" : c.status, killFeePct342: c.killFeePct342 || 0, // i360 edit/clone never wipes kill-fee
      assetPack: c.assetPack || { logoLink: "", colour: "", tagline: "", donts: "" },
      rights: c.rights || { ...DEFAULT_RIGHTS },
    });
    fundKnownRef334.current = clone ? true : c.fundingKnown334 !== false; // i334
    fundInitialRef334.current = JSON.stringify(clone || !c.funding334
      ? { amountUsd: "", receivedDate: "", method: "", reference: "" }
      : { amountUsd: (c.funding334.amountCents / 100).toFixed(2),
          receivedDate: c.funding334.receivedDate, method: c.funding334.method,
          reference: c.funding334.reference });
    setEditId(clone ? null : c.id); setShowForm(true); goTab329("campaigns");
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const downloadCsv308 = () => {
    // i338 (1.4) masked + filtered CSV: account/TrxID masked, formula-
    // injection safe, status x method filter (payoutCsv338 in store).
    const { csv, count } = payoutCsv338(payouts, csvFilter338);
    if (pageMeta329.payouts?.hasMore && !confirm309(
      `CSV covers the loaded ${payouts.length} of ${pageMeta329.payouts.total ?? "?"} requests (${count} after filter). Load more first for a fuller export, or continue with loaded only?`)) return; // i329 export scope honest
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `iftopia-payouts-${csvFilter338.status}-${csvFilter338.method}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    logAudit(user?.uid || "admin", user?.name || "Admin", "payout.csv-export", "payouts",
      `${count} rows filter=${csvFilter338.status}/${csvFilter338.method}`).catch(() => {}); // i309 exporting account details is audited
  };

  return (
    <DashShell title="Admin Control" sub="">
      <style>{CSS308}</style>
      <div className={`adm308 ${lite343 ? "adm343-lite" : ""}`}><style>{".adm343-lite *{animation:none!important;transition:none!important}.adm343-lite video{display:none!important}"}</style>
        <div style={{ marginBottom: 10, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-ghost" aria-pressed={lite343} onClick={() => setLite343(!lite343)}>Lite {lite343 ? "✔" : ""}</button>
        </div>
        {loadErr309.length > 0 && <div className="adm308-err" role="alert">
          ⚠️ Could not load: {loadErr309.join(", ")}. Those sections may be incomplete — this is a connection/permission problem, not an empty queue.
          {loadErr309.includes("contact inbox") && <> </>}
          <div className="adm308-acts"><button className="btn btn-ghost" onClick={() => refresh()}>↻ Retry loading</button></div>
        </div>}
        {lookupFail371.length > 0 && <div className="adm308-err" role="alert">
          ⚠️ Lookup failed: {lookupFail371.join(", ")} — names/holds/campaigns may be missing; blind money/bulk actions are disabled. Refresh. / Lookup ব্যর্থ — Refresh করুন।
          <div className="adm308-acts"><button className="btn btn-ghost" onClick={() => refresh()}>↻ Refresh / রিফ্রেশ</button></div></div>}
        {offline329 && <div className="adm329-offline" role="alert">
          📴 Offline — money buttons are locked until the connection returns. Do not pay from stale numbers.
          / অফলাইন — সংযোগ ফিরে না আসা পর্যন্ত টাকার বাটন বন্ধ। পুরনো হিসাব দেখে পেমেন্ট করবেন না।</div>}
        {webview329 && <div className="adm329-webview" role="alert">
          ⚠️ App browser (Facebook/Instagram) detected — sign-in, copy and CSV download can fail here. Open Admin in Chrome for money work.
          / অ্যাপ ব্রাউজার ধরা পড়েছে — সাইন-ইন, কপি ও CSV এখানে ব্যর্থ হতে পারে। টাকার কাজ Chrome-এ করুন।
          <div className="adm308-acts"><button className="btn btn-ghost" onClick={async () => {
            try { await navigator.clipboard.writeText(window.location.href);
              setResult362({ ok: true, text: "Admin link copied ✔ / অ্যাডমিন লিংক কপি হয়েছে" }); }
            catch { setResult362({ ok: false, text: "Copy failed — long-press the address bar / কপি হয়নি" }); } }}>
            📋 Copy admin link / লিংক কপি</button></div></div>}
        {unconfirmed329 && <div className="adm329-unconfirmed" role="alert">
          <b>⚠️ Unconfirmed action / অনিশ্চিত কাজ:</b> {unconfirmed329.label} · {unconfirmed329.target}
          {" "}timed out at {unconfirmed329.at} — it may already have saved. Do NOT pay again before rechecking.
          / সময় শেষ হয়ে গেছে — কাজটি সেভ হয়ে থাকতে পারে। যাচাই না করে আবার পেমেন্ট করবেন না।
          {unconfirmed329.result && <div><b>Recheck result / যাচাইয়ের ফল:</b> {unconfirmed329.result}</div>}
          <div className="adm308-acts">
            <button className="btn btn-purple" onClick={async () => {
              const colMap: Record<string, string> = { payout: "payoutRequests",
                order: "orders", application: "applications", campaign: "campaigns",
                dispute: "disputes", ticket: "tickets", verify: "creators",
                promoter: "users", report: "reports", contact: "contactMessages",
                review: "reviews", deletion: "users" };
              const col = colMap[unconfirmed329.label.split(".")[0]] || "";
              if (!col) { setUnconfirmed329({ ...unconfirmed329,
                result: "No direct recheck for this action — refresh the tab and look. / সরাসরি যাচাই নেই — ট্যাব রিফ্রেশ করে দেখুন।" }); return; }
              try { const r = await fetchAdminDoc329(col, unconfirmed329.target); // exactly 1 read
                setUnconfirmed329({ ...unconfirmed329, result: r.exists
                  ? `Record exists, status "${r.status}"${r.updatedAt ? `, updated ${r.updatedAt.slice(0, 16).replace("T", " ")}` : ""}. / রেকর্ড আছে, স্ট্যাটাস "${r.status}"।`
                  : "Record not found. / রেকর্ড পাওয়া যায়নি।" });
              } catch { setUnconfirmed329({ ...unconfirmed329,
                result: "Recheck failed (connection?) — try again. / যাচাই ব্যর্থ — আবার চেষ্টা করুন।" }); }
            }}>🔎 Recheck (1 read) / যাচাই করুন</button>
            <button className="btn btn-ghost" onClick={() => setUnconfirmed329(null)}>Dismiss / বাদ দিন</button>
          </div></div>}
        <nav className="adm308-tabs" aria-label="Admin sections">
          {TABS308.map(([id, label]) => { const n = tabBadge329(id); return (
            <button key={id} className={`adm308-tab ${tab === id ? "on" : ""}`}
              aria-pressed={tab === id}
              aria-label={n ? `${label}, ${n} waiting` : label}
              onClick={(e) => goTab329(id, e.currentTarget)}>{label}
              {!!n && <span className="adm329-count">{n > 99 ? "99+" : n}</span>}</button>
          ); })}
        </nav>
        <div className="adm329-meta">
          <span className="adm308-muted" role="status">
            {lastUpdated329 ? `Last updated / সর্বশেষ আপডেট: ${lastUpdated329} (Asia/Dhaka)` : "Loading counts… / হিসাব লোড হচ্ছে…"}</span>
          <button className="btn btn-ghost" onClick={() => refresh()}>↻ Refresh / রিফ্রেশ</button>
        </div>
        {result362 && <div role={result362.ok ? "status" : "alert"}
          className={(result362.ok ? "adm324-warn" : "adm308-err") + " adm371-result"}>
          {result362.ok ? "✔" : "⛔"} {result362.text}
          <button type="button" className="btn btn-ghost" style={{ marginLeft: 8, minHeight: 44 }}
            aria-label="Dismiss result / বাদ দিন" onClick={() => setResult362(null)}>✖</button>
        </div>}
        {tab !== "overview" && <>
        <input className="input" type="search" enterKeyHint="search" style={{ marginBottom: 14 }}
          placeholder={{ payouts: "🔎 Search payouts (method, holder, amount, status)…",
            orders: "🔎 Search orders & proof (promoter, campaign, status)…",
            applications: "🔎 Search applications (promoter, campaign, status)…",
            campaigns: "🔎 Search campaigns (title, brand, status)…",
            promoters: "🔎 Search promoters & verification (name, @username)…",
            support: "🔎 Search tickets & contact (subject, email)…",
            more: "🔎 Search disputes, reports, reviews, audit…",
            overview: "" }[tab]}
          aria-label={`Search ${tab}`} value={q} onChange={(e) => setQ(e.target.value)} />
        {q.trim() && trunc311.length > 0 && <p className="adm308-muted">
          ⚠️ Search: loaded records only. / সার্চ: শুধু লোড করা রেকর্ডে।</p>}
        </>}
        {!loaded && <p className="adm308-muted">Loading admin data…</p>}

        {tab === "overview" && <>
          <div className="adm308-kpis">
            <div className="adm308-kpi"><b>{kpi329(stats.promoters)}</b><span>Promoters</span></div>
            <div className="adm308-kpi"><b>{kpi329(stats.liveCamps)}</b><span>Live campaigns</span></div>
            <div className="adm308-kpi"><b>{kpi329(stats.pendingApps)}</b><span>Applications waiting</span></div>
            <div className="adm308-kpi"><b>{kpi329(stats.pendingProofs)}</b><span>Proofs to review</span></div>
            <div className="adm308-kpi"><b>{kpi329(stats.pendingPayoutCount)}</b><span>Payouts waiting</span></div>
            <div className="adm308-kpi"><b>{kpiMoney329(stats.pendingPayoutCents)}</b><span>Payout pending total</span></div>
            <div className="adm308-kpi"><b>{kpiMoney329(stats.paidTotal)}</b><span>Paid out (receipts recorded)</span></div>
            <div className="adm308-kpi"><b>{stats.openTickets === null && stats.openDisputes === null ? "—" : (stats.openTickets || 0) + (stats.openDisputes || 0)}</b><span>Open tickets + disputes</span></div>
          </div>
          {/* i339 (1.2) needs-me-now triage: oldest actionable items of
              every waiting queue, sorted age × recorded money. Tap a
              row to open it in its tab. SLA = internal aim only. */}
          <div className="panel"><h3>🚦 Needs-me-now triage / এখনই যা দরকার</h3>
            {triageMeta339.loading && !triageMeta339.loaded &&
              <p className="adm308-muted" role="status">Loading triage… / ট্রায়াজ লোড হচ্ছে…</p>}
            {triageMeta339.failed.length > 0 && <div className="adm308-err" role="alert">
              ⚠️ Triage could not load: {triageMeta339.failed.join(", ")}. Those queues may still have waiting items — open their tabs. This is a load problem, not an empty queue.
              / ট্রায়াজ লোড হয়নি: {triageMeta339.failed.join(", ")} — সেই ট্যাবগুলো খুলে দেখুন।</div>}
            {triageMeta339.approximate && <p className="adm308-muted">
              ⚠️ Triage order approximate / ক্রম আনুমানিক।</p>}
            {triageMeta339.loaded && !triage339.length && !triageMeta339.failed.length &&
              <p className="adm308-muted">🎉 Nothing waiting across the queues right now. / এখন কোনো কিউতে কিছু অপেক্ষা করছে না।</p>}
            {sortTriage339(triage339, Date.now()).slice(0, 12).map((r) => (
              <button type="button" key={r.kind + r.id}
                className={`adm339-triage-row ${stripe339(r.kind, r.createdAt)}`}
                aria-label={`Open ${TRIAGE_KIND339[r.kind]}: ${r.title}`}
                onClick={() => goItem339(r.tab as Tab308, r.id)}>
                <span className="adm339-row-main">
                  <b>{TRIAGE_KIND339[r.kind]}</b> · {r.title}
                  {r.moneyCents !== null && <> · <b>{money308(r.moneyCents)}</b></>}
                  <br /><small className="adm308-muted">{r.detail} · {r.status}
                    {r.createdAt ? ` · since ${r.createdAt.slice(0, 10)}` : " · no date on record / তারিখ নেই"}</small>
                </span>
                <AgeChip339 kind={r.kind} createdAt={r.createdAt} />
                <span aria-hidden="true">›</span>
              </button>
            ))}
            {triage339.length > 12 && <p className="adm308-muted">
              Top 12 of {triage339.length} / {triage339.length}টির মধ্যে প্রথম ১২টি</p>}
          </div>
          <div className="panel"><h3>💰 Liability board / দায়ের হিসাব</h3>
            <div className="adm308-kpis" style={{ marginBottom: 8 }}>
              <div className="adm308-kpi"><b>{liabShow362 ? money308(liabShow362.totalOwedCents) : "—"}</b>
                <span>Σ Owed total / মোট দায়</span></div>
              <div className="adm308-kpi"><b>{liabShow362 ? money308(liabShow362.availableCents) : "—"}</b>
                <span>Available, not yet requested / Available, এখনো রিকোয়েস্ট হয়নি</span></div>
              <div className="adm308-kpi"><b>{liabShow362 ? money308(liabShow362.pendingCents) : "—"}</b>
                <span>Pending (approved, not available) / Pending (approved)</span></div>
              <div className="adm308-kpi"><b>{liabShow362 ? money308(liabShow362.reservedCents) : "—"}</b>
                <span>Reserved (payout requested) / Reserved (পেআউট রিকোয়েস্ট)</span></div>
              <div className="adm308-kpi"><b>{liab334?.fundedRecordedCents != null ? money308(liab334.fundedRecordedCents) : "—"}</b>
                <span>Brand money recorded{liab334?.fundedRecords != null ? ` (${liab334.fundedRecords} records)` : ""} / রেকর্ড করা ব্র্যান্ডের টাকা</span></div>
              <div className="adm308-kpi"><b>{liab334?.coverageCents != null ? money308(liab334.coverageCents) : "—"}</b>
                <span>{liab334?.coverageCents != null && liab334.coverageCents < 0
                  ? "⚠️ Shortfall vs owed / দায়ের তুলনায় ঘাটতি" : "Coverage vs owed / দায়ের তুলনায় কভারেজ"}</span></div>
              <div className="adm308-kpi"><b>{liab334?.liveBudgetCents != null ? money308(liab334.liveBudgetCents) : "—"}</b>
                <span>Live + paused campaign budgets / Live + paused বাজেট</span></div>
              <div className="adm308-kpi"><b>{liabShow362 && liabShow362.disputedCents !== null ? money308(liabShow362.disputedCents) : "—"}</b>
                <span>Disputed (at stake, not in Σ owed) / Disputed (মোট দায়ে নেই)</span></div>
            </div>
            {!!liabShow362?.overReservedCents && <p className="adm324-warn" role="alert">
              ⚠️ Reserved exceeds available gross by {money308(liabShow362.overReservedCents)} — payout requests claim more than approved orders prove. Investigate before paying.
              / Reserved, available-এর চেয়ে {money308(liabShow362.overReservedCents)} বেশি — পেমেন্টের আগে খতিয়ে দেখুন।</p>}
            {(liab334 === null || liab334.liability === null
              || liab334.fundedRecordedCents === null) &&
              <p className="adm308-muted">
              {liab334 === null ? "Loading… / লোড হচ্ছে…"
                : liab334.liability === null ? (liabFallback362 ? "Loaded queue হিসাব / Loaded-queue figures (aggregate unavailable)" : "⚠️ Liability could not load — “—” = unknown, not $0. / হিসাব লোড হয়নি — “—” মানে অজানা, $0 নয়।")
                : "⚠️ Brand money record could not load. / ব্র্যান্ডের টাকার রেকর্ড লোড হয়নি।"}
              </p>}
          </div>
          <details className="panel"><summary style={{ fontWeight: 800, cursor: "pointer", minHeight: 48 }}>
            🧮 All amounts / সব হিসাব{money345?.owedTotal != null ? ` · Σ owed ${money308(money345.owedTotal)}` : ""}</summary>
            {stale355.length > 0 && <p className="adm324-warn" role="alert">⚠️ Stale / পুরনো হিসাব: {stale355.join(", ")} — refresh failed, numbers below may be old. / Refresh ব্যর্থ, নিচের হিসাব পুরনো হতে পারে।</p>}
            {([["Campaigns + brand money", [["Budget (all)", "budgetAll", 1], ["Budget live", "budgetLive", 1],
                ["Budget paused", "budgetPaused", 1], ["Budget draft", "budgetDraft", 1], ["Budget closed", "budgetClosed", 1],
                ["Brand money received", "funded", 1], ["Σ Owed total", "owedTotal", 1],
                ["Coverage vs Σ owed", "coverage", 1]]],
              ["Orders", [["Orders amount", "ordersAmount", 1], ["Orders paid", "ordersPaid", 1],
                ["Orders remaining", "ordersRemaining", 1],
                ["Available gross (incl. reserved)", "available", 1],
                ["Available unrequested", "availableUnrequested", 1],
                ["Pending (approved)", "pendingApproved", 1],
                ["Reserved (pending payout)", "reserved", 1], ["Counted views (all)", "ordersViews", 0]]],
              ["Payouts", [["Payout gross (all)", "payoutGross", 1], ["Payout paid", "payoutPaid", 1],
                ["Payout remaining (pending)", "payoutRemaining", 1], ["Failed payout gross", "payoutFailedGross", 1]]],
              ["By method", [["bKash pending", "bkashPending", 1], ["Nagad pending", "nagadPending", 1],
                ["Binance pending", "binancePending", 1], ["bKash gross (all)", "bkashGross", 1],
                ["Nagad gross (all)", "nagadGross", 1], ["Binance gross (all)", "binanceGross", 1]]],
              ["Counts", [["Campaigns", "campsAll", 0], ["Live", "campsLive", 0], ["Draft", "campsDraft", 0],
                ["Paused", "campsPaused", 0], ["Closed", "campsClosed", 0], ["Orders", "ordersAll", 0],
                ["Proof waiting", "proofWaiting", 0], ["Applied", "appliedApps", 0], ["Selected", "selectedApps", 0],
                ["Rejected", "rejectedApps", 0], ["Paid payouts", "payoutPaidCount", 0],
                ["Failed payouts", "payoutFailed", 0], ["Verified", "verified", 0], ["Public", "publicVisible", 0],
                ["Suspended", "suspended", 0]]],
            ] as [string, [string, string, number][]][]).map(([group, rows]) => (
              <div key={group}><h4 style={{ margin: "14px 0 8px" }}>{group}</h4>
                <div className="adm308-kpis" style={{ marginBottom: 8 }}>
                  {rows.map(([label, key, isMoney]) => (
                    <div className="adm308-kpi" key={key}><b>{!money345 || money345[key] === null || money345[key] === undefined
                      ? "—" : isMoney ? money308(money345[key]!) : money345[key]!.toLocaleString("en-US")}</b><span>{label}</span></div>))}
                </div></div>))}
          </details>
          <div className="adm308-acts">
            <button className="btn btn-purple" onClick={() => { if (!discardForm309()) return; newCampKey311(); setShowForm(true); setEditId(null); setForm(emptyForm308()); fundInitialRef334.current=JSON.stringify(emptyForm308().fundedRecord334); fundKnownRef334.current=true; goTab329("campaigns"); }}>＋ New Campaign</button>
            <button className="btn btn-ghost" onClick={() => refresh()}>↻ Refresh data</button>
          </div>
        </>}

        {tab === "campaigns" && <>
          <div className="panel"><h3>Campaign moderation</h3>
            {pageMeta329.applications?.hasMore && <p className="adm308-muted">⚠️ Applied counts: loaded applications only.</p>}
            <div className="adm308-acts">
              <button className="btn btn-purple" onClick={() => { if (showForm && !discardForm309()) return; if (!showForm) newCampKey311(); setShowForm(!showForm); setEditId(null); setForm(emptyForm308()); fundInitialRef334.current=JSON.stringify(emptyForm308().fundedRecord334); fundKnownRef334.current=true; }}>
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
                <label>Kill-fee %<input className="input" type="number" inputMode="decimal" min="0" max="100" value={form.killFeePct342 || ""} onChange={(e) => setForm({ ...form, killFeePct342: Number(e.target.value) })} placeholder="0" /></label>
                <label>Status<select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {/* i360 only legal transitions offered (store re-checks) */}
                  {[...new Set([form.status, ...(editId
                    ? ({ draft: ["live", "paused", "closed", "cancelled"], live: ["paused", "closed", "completed", "cancelled"],
                        paused: ["live", "closed", "completed", "cancelled"], closed: ["draft"],
                        completed: [], cancelled: ["draft"] } as Record<string, string[]>)[camps.find((c) => c.id === editId)?.status || "draft"] || []
                    : ["draft", "live", "paused"])])].map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
                <label>Funded label / Funded লেবেল
                  <select className="input" value={form.funded ? "yes" : "no"} onChange={(e) => setForm({ ...form, funded: e.target.value === "yes" })}>
                  <option value="no">Not funded yet</option><option value="yes">Funded ✔ (label only)</option></select></label>
                {/* i334 brand money record: admin-only, derives the real chip */}
                <div className="adm308-wide adm324-cell">
                  <b>🏦 Brand money record / ব্র্যান্ডের টাকার রেকর্ড</b>
                  {!fundKnownRef334.current && <p className="adm324-warn" role="alert">
                    ⚠️ Existing record could not load — leaving these fields empty will NOT erase it.
                    / আগের রেকর্ড লোড হয়নি — খালি রাখলে মুছবে না।</p>}
                  <div className="adm308-form">
                    <label>Amount received (USD) / পাওয়া টাকা (USD)
                      <input className="input" type="number" inputMode="decimal" min="0" step="0.01"
                        value={form.fundedRecord334?.amountUsd || ""} placeholder="0.00"
                        onChange={(e) => setForm({ ...form, fundedRecord334: { ...(form.fundedRecord334!), amountUsd: e.target.value } })} /></label>
                    <label>Received date / পাওয়ার তারিখ
                      <input className="input" type="date" value={form.fundedRecord334?.receivedDate || ""}
                        onChange={(e) => setForm({ ...form, fundedRecord334: { ...(form.fundedRecord334!), receivedDate: e.target.value } })} /></label>
                    <label>Method / মাধ্যম
                      <input className="input" value={form.fundedRecord334?.method || ""}
                        placeholder="Bank / Binance / bKash / cash"
                        onChange={(e) => setForm({ ...form, fundedRecord334: { ...(form.fundedRecord334!), method: e.target.value } })} /></label>
                    <label>Reference / রেফারেন্স
                      <input className="input" value={form.fundedRecord334?.reference || ""}
                        placeholder="TrxID / invoice / note"
                        onChange={(e) => setForm({ ...form, fundedRecord334: { ...(form.fundedRecord334!), reference: e.target.value } })} /></label>
                  </div>
                  <p style={{ margin: "10px 0 0" }}>
                    {(() => { const fr = form.fundedRecord334;
                      const cents = fr && fr.amountUsd.trim() !== "" && Number.isFinite(Number(fr.amountUsd))
                        ? Math.round(Number(fr.amountUsd) * 100) : 0;
                      const t = fundedTruth334({ budgetCents: Math.round((form.budget || 0) * 100),
                        fundedFlag: form.funded,
                        record: cents > 0 ? { amountCents: cents, receivedDate: fr!.receivedDate,
                          method: fr!.method, reference: fr!.reference } : null, recordKnown: true });
                      return <span className={`badge ${t.state === "funded" ? "green" : t.state === "unfunded" ? "red" : "amber"}`}>
                        {t.state === "funded" ? `✔ Funded ${money308(t.recordedCents)}`
                          : t.state === "partial" ? `⏳ Partial ${money308(t.recordedCents)} of ${money308(t.budgetCents)} (${t.pct}%) · short ${money308(t.shortfallCents)}`
                          : t.state === "legacy" ? "⚠️ Funded label only — no money record"
                          : "⛔ Unfunded / Funded নয়"}</span>; })()}
                  </p>
                </div>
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
              <div className="adm308-card adm371-preview">
                <b>{money308(Math.round((form.budget || 0) * 100))}</b> · {form.creatorsNeeded || 0} slots · cap {form.creatorsNeeded ? money308(Math.floor(Math.round((form.budget || 0) * 100) / form.creatorsNeeded)) : "—"} · {money308(Math.round((form.ratePerMillion || 0) * 100))}/1M · {form.deadlineDate || "—"}
                <div className="adm308-acts"><button type="button" className="btn btn-ghost" aria-pressed={preview342} onClick={() => setPreview342(!preview342)}>Preview / প্রিভিউ</button></div>
                {preview342 && <div style={{ marginTop: 8 }}><b>{form.title || "—"}</b> · {form.brand || "—"}<br /><span className="adm308-muted">{form.category} · {form.platform} · {form.deadlineDate || "—"}</span><p style={{ lineHeight: 1.6 }}>{form.desc || "—"}</p>{form.assetPack?.logoLink && <a href={safeHref309(form.assetPack.logoLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>Logo ↗</a>}</div>}
              </div>
              <h4 style={{ marginTop: 16 }}>Usage rights</h4>
              <div className="adm308-form adm371-campform">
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
          {camps.length > 0 && <p className="adm308-muted" role="status">
            🏦 Brand money recorded on loaded campaigns: {money308(camps.reduce((s, c) => s + (c.funding334?.amountCents || 0), 0))}
            {pageMeta329.campaigns?.hasMore
              ? ` — loaded ${camps.length} of ${pageMeta329.campaigns.total ?? "?"} campaigns only (truncated, Load more for the rest) / শুধু লোড করা campaign-এর হিসাব`
              : " — all campaigns loaded / সব campaign লোড হয়েছে"}
            {camps.some((c) => c.fundingKnown334 === false)
              ? " · ⚠️ some funding records could not load, sum may be incomplete" : ""}
          </p>}
          {camps.filter(match).map((c) => (
            <div className={`adm308-card ${item329 === c.id ? "adm329-hit" : ""}`} id={`adm329-camp-${c.id}`} key={c.id}>
              <b>{c.title}</b> <SB329 status={c.status} /> <FundedChip334 c={c} />
              {c.deadlineDate && (() => { const days369 = Math.round(
                  (Date.parse(c.deadlineDate) - Date.parse(todayDhaka314())) / 86400e3);
                return days369 < 0
                  ? <span className="badge red">⛔ Deadline passed {c.deadlineDate} ({-days369}d ago) / মেয়াদ শেষ</span>
                  : days369 === 0
                  ? <span className="badge amber">⚠️ Deadline today {c.deadlineDate} / আজই মেয়াদ শেষ</span>
                  : days369 <= 3
                  ? <span className="badge amber">⚠️ Deadline in {days369}d · {c.deadlineDate} / মেয়াদ কাছাকাছি</span>
                  : <span className="badge">Deadline {c.deadlineDate} ({days369}d left)</span>; })()}
              {c.assetPack?.logoLink && <div className="adm338-thumbs">
                <Thumb338 label="Brand logo / লোগো" href={c.assetPack.logoLink}
                  src={imgLike338(c.assetPack.logoLink) ? c.assetPack.logoLink : ""} />
                {!imgLike338(c.assetPack.logoLink) &&
                  <a href={safeHref309(c.assetPack.logoLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>Logo ↗</a>}
              </div>}
              <div className="adm308-muted">{c.brand} · {c.category} · {c.platform}<br />
                Budget {money308(c.budgetCents ?? Math.round(c.budget * 100))} · Rate {c.ratePerMillion ? money308(Math.round(c.ratePerMillion * 100)) : "—"}/1M views<br />
                {c.funding334 && c.funding334.amountCents > 0
                  ? <>🏦 Received {money308(c.funding334.amountCents)} · {c.funding334.receivedDate} · {c.funding334.method}
                      {c.funding334.reference ? ` · Ref ${c.funding334.reference}` : ""}<br /></>
                  : c.fundingKnown334 === false
                    ? <>🏦 Funding record unknown<br /></>
                    : <>🏦 No brand money record yet / এখনো টাকার রেকর্ড নেই<br /></>}
                Slots {c.selected || 0}/{c.creatorsNeeded || 0} selected · {appliedCount.get(c.id) || 0} applied<br />
                Cap / promoter {c.creatorsNeeded ? money308(Math.floor((c.budgetCents ?? Math.round(c.budget * 100)) / c.creatorsNeeded)) : "—"}
                {" "}· Committed {c.creatorsNeeded ? money308(Math.floor((c.budgetCents ?? Math.round(c.budget * 100)) / c.creatorsNeeded) * (c.selected || 0)) : "—"}
                {" "}· Budget left {money308((c.budgetCents ?? Math.round(c.budget * 100)) - (c.creatorsNeeded ? Math.floor((c.budgetCents ?? Math.round(c.budget * 100)) / c.creatorsNeeded) * (c.selected || 0) : 0))}
                {" "}· Kill-fee {c.killFeePct342 || 0}%<br />
                {(() => { const co356 = orders.filter((o) => o.campaignId === c.id);
                  const amt356 = co356.reduce((x, o) => x + centsOf250(o), 0);
                  const paid356 = co356.reduce((x, o) => x + (o.paidCents311 || 0), 0);
                  return <>Orders {co356.length} · Order amount {money308(amt356)} · Paid {money308(paid356)} · Remaining {money308(Math.max(0, amt356 - paid356))}{pageMeta329.orders?.hasMore ? " (loaded orders only)" : ""}</>; })()}
                {c.deadlineDate ? ` · Deadline ${c.deadlineDate}` : ""}</div>
              <div className="adm308-acts">
                <button className="btn btn-ghost" onClick={() => editCampaign(c)}>✏️ Edit</button>
                <button className="btn btn-ghost" onClick={() => editCampaign(c, true)}>📄 Clone</button>
                {["draft", "paused"].includes(c.status) && <button className="btn btn-lime" disabled={!!busy || offline329}
                  onClick={() => { if (confirm309(`Go live with "${c.title}"? Promoters will see it and can apply.`)) act("campaign.live", c.id, () => setCampaignStatus(c.id, "live")); }}>✔ Go live</button>}
                {c.status === "live" && <button className="btn btn-ghost" disabled={!!busy || offline329}
                  onClick={() => { if (confirm309(`Pause "${c.title}"? Selected: ${c.selected || 0}. Unpaid orders stay payable.`)) act("campaign.paused", c.id, () => setCampaignStatus(c.id, "paused")); }}>⏸ Pause</button>}
                {["draft", "live", "paused"].includes(c.status) && <button className="btn adm329-danger" disabled={!!busy || offline329}
                  onClick={() => { if (confirm309(`Close "${c.title}"? Selected: ${c.selected || 0}. Unpaid orders stay payable.`)) act("campaign.closed", c.id, () => setCampaignStatus(c.id, "closed")); }}>🗄 Close</button>}
                {["closed", "cancelled"].includes(c.status) && <button className="btn btn-ghost" disabled={!!busy || offline329}
                  onClick={() => { if (confirm309(`Reopen "${c.title}" as draft? It stays hidden until you go live again.`)) act("campaign.draft", c.id, () => setCampaignStatus(c.id, "draft")); }}>↩ Reopen as draft</button>}
              </div>
            </div>
          ))}
          <Skeleton329 name="campaigns" /><QueueFooter329 name="campaigns" count={camps.length} />
          {tabReady329 && q.trim() && camps.length > 0 && !camps.filter(match).length && <p className="adm308-muted">No campaigns match “{q}”.</p>}
          {tabReady329 && pageMeta329.campaigns?.loaded && !camps.length && <p className="adm308-muted">No campaigns yet.</p>}
        </>}

        {tab === "applications" && <div className="panel"><h3>Applications</h3>
          {/* i339 (1.2) safe bulk: shortlist ONLY — select/reject stay one-by-one */}
          {(() => { const eligible339 = oldestFirst339(apps.filter(match).filter((a) => // i360 visible-only: search-hidden rows never bulk-selected
              a.status === "applied" && !a.shortlisted308
              && !users.find((x) => x.uid === a.creatorUid)?.suspended));
            const chosen339 = eligible339.filter((a) => (sel339.applications || []).includes(a.id));
            return eligible339.length > 0 && <div className="adm339-bulkbar">
              <b>⭐ Bulk shortlist / একসঙ্গে shortlist</b>
              <span className="adm308-muted"> · {chosen339.length}/{eligible339.length} selected / সিলেক্ট করা</span>
              <div className="adm308-acts">
                <button className="btn btn-ghost" disabled={!!busy}
                  onClick={() => setSel339((m) => ({ ...m,
                    applications: eligible339.slice(0, BULK_CAP339).map((a) => a.id) }))}>
                  Select oldest {Math.min(BULK_CAP339, eligible339.length)} / পুরনো {Math.min(BULK_CAP339, eligible339.length)}টি সিলেক্ট</button>
                <button className="btn btn-purple" disabled={!!busy || !chosen339.length || lookupFail371.includes("applications")}
                  onClick={() => bulkAct339("shortlist", "applications",
                    chosen339.map((a) => ({ id: a.id,
                      label: `${users.find((x) => x.uid === a.creatorUid)?.name || a.creatorName || "Promoter"} — ${a.campaignTitle}` })),
                    (id) => shortlistApplication308(id, true))}>
                  ⭐ Shortlist selected ({chosen339.length}) / সিলেক্ট করা shortlist করুন</button>
                {!!chosen339.length && <button className="btn btn-ghost" disabled={!!busy}
                  onClick={() => setSel339((m) => ({ ...m, applications: [] }))}>Clear / বাদ দিন</button>}
              </div></div>; })()}
          {[...oldestFirst339(apps.filter((a) => a.status === "applied")),
            ...oldestFirst339(apps.filter((a) => a.status !== "applied"))]
            .filter(match).map((a) => {
            const u = users.find((x) => x.uid === a.creatorUid);
            const camp311 = campOf360(a.campaignId);
            const briefState311 = !a.briefVersion?.startsWith("bv2-") ? "legacy"
              : camp311 && a.briefVersion !== camp311.briefVersion ? "changed" : "current"; // i311
            const expKey339 = "app:" + a.id;
            const open339 = exp339[expKey339] ?? item329 === a.id; // i339 compact row, deep link opens
            const bulkOk339 = a.status === "applied" && !a.shortlisted308 && !u?.suspended;
            return <div className={`adm308-card ${item329 === a.id ? "adm329-hit" : ""} ${a.status === "applied" ? stripe339("application", a.createdAt) : ""}`} id={`adm329-app-${a.id}`} key={a.id}>
              <div className="adm339-row">
                {bulkOk339 && <input type="checkbox" className="adm339-check"
                  aria-label={`Select ${u?.name || a.creatorName || "promoter"} for bulk shortlist`}
                  checked={(sel339.applications || []).includes(a.id)}
                  onChange={(e) => toggleSel339("applications", a.id, e.target.checked)} />}
                <span className="adm339-row-main">
                  <b>{u?.name || a.creatorName || "Promoter"}</b> <SB329 status={a.status} /><ItemLink329 id={a.id} />
                  {a.status === "applied" && <> <AgeChip339 kind="application" createdAt={a.createdAt} /></>}
                  {u?.suspended && <span className="badge red">⛔ Suspended</span>}
                  {a.shortlisted308 && <span className="badge blue">⭐ shortlisted</span>}
                  {briefState311 === "changed" && <span className="badge amber"> ⚠️ terms changed since application</span>}
                  {briefState311 === "legacy" && <span className="badge gray"> brief version unknown (legacy)</span>}
                  {camp311 && <> <FundedChip334 c={camp311} /></>}
                  <br /><span className="adm308-muted">{a.campaignTitle}
                    {a.expectedViews ? ` · expected views ${a.expectedViews}` : ""}
                    {a.createdAt ? ` · applied ${a.createdAt.slice(0, 10)}` : ""}
                    {camp311 ? <><br />Budget {money308(camp311.budgetCents ?? Math.round(camp311.budget * 100))} · Rate {money308(Math.round((camp311.ratePerMillion || 0) * 100))}/1M · Cap {camp311.creatorsNeeded ? money308(Math.floor((camp311.budgetCents ?? Math.round(camp311.budget * 100)) / camp311.creatorsNeeded)) : "—"} · Slots {camp311.selected || 0}/{camp311.creatorsNeeded || 0}{camp311.funding334?.amountCents ? ` · Received ${money308(camp311.funding334.amountCents)}` : ""}</> : null}
                    {(() => { const expViews369 = parseViews338(String(a.expectedViews || "")) || 0;
                      const cap369 = camp311?.creatorsNeeded
                        ? Math.floor((camp311.budgetCents ?? Math.round(camp311.budget * 100)) / camp311.creatorsNeeded) : 0;
                      const raw369 = camp311?.ratePerMillion && expViews369
                        ? Math.round(expViews369 * camp311.ratePerMillion * 100 / 1e6) : null;
                      const capped369 = raw369 !== null && cap369 > 0 ? Math.min(raw369, cap369) : raw369;
                      return <><br />Quote <b>{a.quote > 0 ? money308(Math.round(a.quote * 100)) : "—"}</b>
                        {" "}· Followers <b>{u?.followers || "—"}</b>
                        {" "}· Expected earnings <b>{capped369 !== null ? money308(capped369) : "—"}</b>
                        {raw369 !== null && cap369 > 0 && raw369 > cap369
                          ? <> (uncapped {money308(raw369)}, cap {money308(cap369)})</> : null}
                        {expViews369 ? <> · expected views {expViews369.toLocaleString("en-US")}</> : null}</>; })()}
                  </span>
                </span>
                <button type="button" className="btn btn-ghost adm339-expand"
                  aria-expanded={open339}
                  aria-label={`${open339 ? "Hide" : "Show"} details for ${u?.name || a.creatorName || "promoter"}`}
                  onClick={() => setExp339((m) => ({ ...m, [expKey339]: !open339 }))}>
                  {open339 ? "▴ Hide / লুকান" : "▾ Details / বিস্তারিত"}</button>
              </div>
              {open339 && <>
              <div className="adm308-muted">Campaign: {a.campaignTitle}<br />
                {u ? `@${u.username} · ${u.category} · ${u.platforms.join(", ")} · ${u.verified ? "Verified ✔" : "Not verified"}` : a.creatorUid}
                {a.expectedViews ? <><br />Expected views: {a.expectedViews}</> : null}
                {a.pitch ? <><br />Pitch: {a.pitch}</> : null}
                {a.platformLink ? <><br /><a href={safeHref309(a.platformLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>Channel link ↗</a></> : null}
                {u && Object.entries(u.socials).filter(([, v]) => v).map(([k, v]) => (
                  <span key={k}> · <a href={safeHref309(v)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{k} ↗</a></span>))}
                {a.reason ? <><br />Reason: {a.reason}</> : null}
              </div>
              {a.status === "applied" && (() => {
                const selectBlock369: string | null = u?.suspended
                  ? "⛔ Suspended — Select disabled. / সাসপেন্ড করা — সিলেক্ট বন্ধ।"
                  : !camp311 ? "⏳ Campaign not loaded — Select disabled until known. / Campaign লোড হয়নি — সিলেক্ট বন্ধ।"
                  : camp311.status !== "live"
                    ? `⛔ Campaign ${camp311.status} — Select disabled (go live first). / Campaign ${camp311.status} — সিলেক্ট বন্ধ।`
                  : (camp311.creatorsNeeded || 0) > 0 && (camp311.selected || 0) >= (camp311.creatorsNeeded || 0)
                    ? `⛔ Slots full ${camp311.selected || 0}/${camp311.creatorsNeeded || 0} — Select disabled. / স্লট পূর্ণ — সিলেক্ট বন্ধ।`
                  : camp311.deadlineDate && camp311.deadlineDate < todayDhaka314()
                    ? `⛔ Deadline passed ${camp311.deadlineDate} — Select disabled. / মেয়াদ শেষ — সিলেক্ট বন্ধ।`
                  : null;
                return <>
                <input className="input" style={{ marginTop: 10 }} placeholder="Reject reason (optional)"
                  aria-label="Reject reason" value={notes[a.id] || ""}
                  onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} />
                <div className="adm308-acts">
                  <button className="btn btn-lime" disabled={!!busy || offline329 || !!selectBlock369}
                    title={selectBlock369 || undefined}
                    aria-disabled={!!selectBlock369} onClick={() => {
                    const camp314 = campOf360(a.campaignId);
                    // i334 warn + override with audited reason unless the
                    // recorded brand money fully funds the budget.
                    const truth334 = camp314 ? fundedTruth334({
                      budgetCents: camp314.budgetCents ?? Math.round((camp314.budget || 0) * 100),
                      fundedFlag: camp314.funded, record: camp314.funding334,
                      recordKnown: camp314.fundingKnown334 }) : null;
                    let unfundedReason334 = "";
                    if (!truth334 || truth334.state !== "funded") {
                      const why334 = !truth334 ? "Funding status is unknown (campaign not loaded)."
                        : truth334.state === "partial" ? `Only partially funded: ${money308(truth334.recordedCents)} of ${money308(truth334.budgetCents)} recorded, short ${money308(truth334.shortfallCents)}.`
                        : truth334.state === "legacy" ? "Funded label only — no brand money record."
                        : truth334.state === "unknown" ? "Funding record unknown."
                        : "This campaign is UNFUNDED — no brand money recorded.";
                      const typed334 = window.prompt(
                        `⚠️ ${why334}\nSelecting creates a real payout liability.\n`
                        + "Type the override reason to continue (audited) / Override-এর কারণ লিখুন (audit হবে):", "");
                      if (!typed334 || typed334.trim().length < 3) return;
                      unfundedReason334 = typed334.trim();
                    }
                    if (u && !u.verified && !confirm309("This promoter is not verified yet. Select anyway?")) return;
                    const override311 = briefState311 === "changed";
                    if (override311 && !confirm309("Campaign terms changed since this promoter applied. Select them under the UPDATED terms?")) return;
                    act("application.select" + (override311 ? ".brief-override" : "")
                      + (unfundedReason334 ? ".unfunded-override334" : ""), a.id,
                    async () => { await selectApplication239(user?.uid || "admin", a.id,
                      { overrideBrief311: override311, unfundedOverrideReason334: unfundedReason334 }); },
                    { uid: a.creatorUid, icon: "🎉", text: `You were selected for "${a.campaignTitle}"${override311 ? " under the updated campaign terms — please re-check the brief, rate and deadline" : ""}. Post the logo and submit proof from your order.`, href: "/dashboard/my-work?view=orders" });
                  }}>
                    ✔ Select promoter</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("application.shortlist", a.id,
                    () => shortlistApplication308(a.id, !a.shortlisted308))}>{a.shortlisted308 ? "☆ Unshortlist" : "⭐ Shortlist"}</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("application.reject", a.id,
                    () => rejectApplication308(a.id, notes[a.id] || ""),
                    { uid: a.creatorUid, icon: "📨", text: `Your application for "${a.campaignTitle}" was not selected this time.${notes[a.id]?.trim() ? " Reason: " + notes[a.id].trim() : ""} You may apply again or to other campaigns.`, href: "/dashboard/campaigns" })}>
                    Reject</button>
                </div>
                {selectBlock369 && <p className="adm308-muted" style={{ marginTop: 8 }}>{selectBlock369}</p>}
                </>; })()}
              </>}
            </div>;
          })}
          <Skeleton329 name="applications" /><QueueFooter329 name="applications" count={apps.length} />
          {tabReady329 && q.trim() && apps.length > 0 && !apps.filter(match).length && <p className="adm308-muted">No applications match “{q}”.</p>}
          {tabReady329 && pageMeta329.applications?.loaded && !apps.length && <p className="adm308-muted">No applications yet.</p>}
        </div>}

        {tab === "orders" && <div className="panel"><h3>Orders &amp; proof review</h3>
          {/* i368 orders totals: aggregate truth (all orders) + loaded-page sums, labelled */}
          <div className="adm308-kpis">
            <div className="adm308-kpi"><b>{money345?.ordersAll != null ? money345.ordersAll.toLocaleString("en-US") : "—"}</b><span>All orders / সব অর্ডার</span></div>
            <div className="adm308-kpi"><b>{money345?.ordersAmount != null ? money308(money345.ordersAmount) : "—"}</b><span>All orders amount / মোট টাকা</span></div>
            <div className="adm308-kpi"><b>{money345?.ordersPaid != null ? money308(money345.ordersPaid) : "—"}</b><span>All orders paid / পেইড</span></div>
            <div className="adm308-kpi"><b>{money345?.ordersRemaining != null ? money308(money345.ordersRemaining) : "—"}</b><span>All orders remaining / বাকি</span></div>
            <div className="adm308-kpi"><b>{money345?.proofWaiting != null ? money345.proofWaiting.toLocaleString("en-US") : "—"}</b><span>Proof waiting / প্রমাণ অপেক্ষায়</span></div>
            <div className="adm308-kpi"><b>{money345?.ordersViews != null ? money345.ordersViews.toLocaleString("en-US") : "—"}</b><span>Counted views (all) / মোট ভিউ</span></div>
            <div className="adm308-kpi"><b>{orders.length.toLocaleString("en-US")}{pageMeta329.orders?.total != null ? ` / ${pageMeta329.orders.total.toLocaleString("en-US")}` : ""}</b><span>Loaded orders{pageMeta329.orders?.hasMore ? " (truncated)" : ""} / লোড করা</span></div>
            <div className="adm308-kpi"><b>{money308(orders.reduce((s, o) => s + centsOf250(o), 0))}</b><span>Loaded amount / লোড করা টাকা</span></div>
            <div className="adm308-kpi"><b>{money308(orders.reduce((s, o) => s + (o.paidCents311 || 0), 0))}</b><span>Loaded paid / লোড করা পেইড</span></div>
            <div className="adm308-kpi"><b>{money308(orders.reduce((s, o) => s + Math.max(0, centsOf250(o) - (o.paidCents311 || 0)), 0))}</b><span>Loaded remaining / লোড করা বাকি</span></div>
          </div>
          {orders.filter(match).map((o) => {
            const camp = campOf360(o.campaignId);
            const cap = camp ? camp.budget / Math.max(1, camp.creatorsNeeded || 1) : 0;
            // i338 (1.3) lakh/Bangla-digit/M/comma parse; cleared input
            // keeps saved views (i309), unreadable input is an error,
            // never silently 0.
            const viewsRaw338 = viewsIn[o.id];
            const parsed338 = viewsRaw338 !== undefined && viewsRaw338.trim() !== ""
              ? parseViews338(viewsRaw338) : (o.countedViews || 0);
            const viewsParseErr338 = parsed338 === null;
            const views = parsed338 ?? (o.countedViews || 0);
            const capCents309 = o.capCents309 && o.capCents309 > 0 ? o.capCents309 : Math.floor(cap * 100);
            const suggested = o.ratePerMillion ? accruedFor(views, o.ratePerMillion, capCents309 > 0 ? capCents309 / 100 : cap) : 0;
            const amt = amtIn[o.id] !== undefined && amtIn[o.id] !== "" ? Number(amtIn[o.id])
              : suggested > 0 ? suggested : centsOf250(o) / 100; // i309 missing campaign/rate never zeroes a saved amount
            const paid = orderMoneyState98(o.status) === "paid";
            const paidCents311 = o.paidCents311 || 0;
            // i338 (1.3) verdict derivations (display + guards mirror store/rules)
            const dup338 = dupMap338.get(o.id) || [];
            const expected338 = o.expectedViews338
              || parseViews338(apps.find((a) => a.id === o.applicationId)?.expectedViews || "") || 0;
            const overExpected338 = viewsOverExpected338(views, expected338);
            const decreased338 = views < (o.countedViews || 0);
            const amtCents338 = Math.round(amt * 100);
            const overCap338 = capCents309 > 0 && amtCents338 > capCents309;
            const amtNoViews338 = amtCents338 > 0 && views === 0;
            const verdictBlock338 = viewsParseErr338 || decreased338 || overCap338 || amtNoViews338;
            const fx338 = Number(fxIn338[o.id]) || 0;
            const proofUrl338 = o.proof?.liveLink || o.proofLink || "";
            const logoUrl338 = o.logoLink338 || camp?.assetPack?.logoLink || "";
            const proofWaiting339 = /proof submitted|proof_submitted|submitted|under review/i.test(o.status);
            return <div className={`adm308-card ${item329 === o.id ? "adm329-hit" : ""} ${proofWaiting339 ? stripe339("proof", o.createdAt) : ""}`} id={`adm329-ord-${o.id}`} key={o.id}>
              <b>{o.campaignTitle || o.title}</b> <SB329 status={o.status} /><ItemLink329 id={o.id} />
              {proofWaiting339 && <> <AgeChip339 kind="proof" createdAt={o.createdAt} />
                <span className="adm308-muted"> (order age / অর্ডারের বয়স)</span></>}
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
              {/* i338 (1.3) one-glance verdict: proof + views + amount + cap */}
              <div className="adm338-verdict">
                <div className="adm338-cell"><span>Proof / প্রমাণ</span>
                  <b>{proofUrl338 ? "✔ Submitted" : "— Not yet"}</b>
                  <span>{o.proof ? `${o.proof.placement} · logo ${o.proof.logoSeconds}s` : proofUrl338 ? "live link below" : "waiting for promoter"}</span></div>
                <div className="adm338-cell"><span>Counted views / গণনা করা ভিউ</span>
                  <b>{viewsParseErr338 ? "⚠️ unreadable" : viewsEcho338(views)}</b>
                  <span>saved {viewsEcho338(o.countedViews || 0)}</span></div>
                <div className="adm338-cell"><span>Expected / আশা করা ভিউ</span>
                  <b>{expected338 > 0 ? viewsEcho338(expected338) : "unknown"}</b>
                  <span>{expected338 > 0 ? "promoter's own estimate" : "no estimate on record"}</span></div>
                <div className="adm338-cell"><span>Amount / টাকা · cap {capCents309 > 0 ? money308(capCents309) : "unknown"}</span>
                  <b>{money308(amtCents338)}{capCents309 > 0 ? ` (${Math.round(amtCents338 / capCents309 * 100)}% of cap)` : ""}</b>
                  <span>suggested ${suggested.toFixed(2)} · rate ${o.ratePerMillion ?? "—"}/1M
                    {fx338 > 0 ? ` · ≈ ${bdtEcho322(Math.round(amt * fx338 * 100))} @ your ৳${fx338}/$1 (display only)` : ""}</span></div>
              </div>
              <div className="adm338-thumbs">
                <Thumb338 label="Proof screenshot / প্রমাণ ছবি" href={o.proof?.screenshotLink || ""}
                  src={o.proof?.screenshotLink && imgLike338(o.proof.screenshotLink) ? o.proof.screenshotLink : ""} />
                <Thumb338 label="Live post / লাইভ পোস্ট" href={proofUrl338} src={ytThumb338(proofUrl338)} />
                <Thumb338 label="Brand logo / লোগো" href={logoUrl338}
                  src={logoUrl338 && imgLike338(logoUrl338) ? logoUrl338 : ""} />
              </div>
              {dup338.length > 0 && <div className="adm308-err" role="alert">
                ⚠️ <b>Duplicate proof link</b> — same post on {dup338.length} other loaded order(s): {dup338.join(", ")}.
                Check before approving; one post must not be paid twice.
                / একই প্রমাণ লিংক অন্য অর্ডারেও আছে — approve করার আগে যাচাই করুন, এক পোস্টে দুইবার টাকা নয়।
                {pageMeta329.orders?.hasMore ? " (checked loaded orders only / শুধু লোড করা অর্ডার যাচাই হয়েছে)" : ""}</div>}
              {overExpected338 && <div className="adm324-warn" role="alert">
                ⚠️ Counted views {viewsEcho338(views)} are <b>over 3× expected</b> {viewsEcho338(expected338)} — re-check the live post before approving.
                / Counted views আশা করা ভিউয়ের ৩ গুণের বেশি — approve করার আগে লাইভ পোস্ট আবার দেখুন।</div>}
              {viewsParseErr338 && <div className="adm308-err" role="alert">{ERR309["views-parse338"]}</div>}
              {decreased338 && <div className="adm308-err" role="alert">{ERR309["views-decreased338"]}</div>}
              {overCap338 && <div className="adm308-err" role="alert">
                ⛔ Amount {money308(amtCents338)} is above cap {money308(capCents309)} — lower it first.
                / টাকা cap-এর বেশি — আগে কমান।</div>}
              {amtNoViews338 && <div className="adm308-err" role="alert">{ERR309["amount-needs-views309"]}</div>}
              {proofFrozen324(o.status) && <span className="badge amber">🔒 Proof frozen / প্রমাণ frozen</span>}
              {(o.proofVersions324 || []).length > 0 && <details className="adm308-muted" style={{ marginTop: 8 }}>
                <summary style={{ cursor: "pointer", fontWeight: 800, minHeight: 48 }}>
                  Previous proof versions ({o.proofVersions324!.length}) / আগের প্রমাণ সংস্করণ</summary>
                {o.proofVersions324!.map((v, i) => <div key={i}>
                  v{i + 1}: <a href={safeHref309(v.link)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>link ↗</a>
                  {v.screenshot ? <> · <a href={safeHref309(v.screenshot)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>screenshot ↗</a></> : null}
                  {` · ${v.at.slice(0, 16).replace("T", " ")} · by ${v.by === "admin" ? "admin" : "promoter"}`}</div>)}
              </details>}
              {proofFrozen324(o.status) && <div className="adm308-form" style={{ marginTop: 8 }}>
                <label>Admin proof correction link (https) / সংশোধনের লিংক
                  <input className="input" value={corr324[o.id]?.link || ""} placeholder="https://…"
                    aria-label="Admin proof correction link"
                    onChange={(e) => setCorr324({ ...corr324, [o.id]: { link: e.target.value, reason: corr324[o.id]?.reason || "" } })} /></label>
                <label>Correction reason (audited) / কারণ (audit হবে)
                  <input className="input" value={corr324[o.id]?.reason || ""}
                    aria-label="Proof correction reason"
                    onChange={(e) => setCorr324({ ...corr324, [o.id]: { link: corr324[o.id]?.link || "", reason: e.target.value } })} /></label>
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy || !(corr324[o.id]?.link || "").trim()
                    || (corr324[o.id]?.reason || "").trim().length < 3}
                    onClick={() => { const dupCorr362 = orders.filter((x) => x.id !== o.id
                        && canonicalProofUrl338(x.proof?.liveLink || x.proofLink || "")
                          === canonicalProofUrl338(corr324[o.id].link.trim()));
                      if (dupCorr362.length && !confirm309(`⚠️ This correction link is already the proof on ${dupCorr362.length} other loaded order(s): ${dupCorr362.map((x) => x.id).join(", ")}. One post must not be paid twice. Correct anyway? / এই লিংক অন্য অর্ডারের প্রমাণ — তবু সংশোধন করবেন?`)) return; // i362 dup guard
                      if (!confirm309("Correct the frozen proof link? The old version stays in history and this is audited.")) return;
                      act("order.proof.correct324", o.id,
                        () => adminCorrectProof324(o.id, corr324[o.id].link, corr324[o.id].reason),
                        undefined, corr324[o.id].reason.trim().slice(0, 300)); }}>
                    🔒 Correct frozen proof / frozen প্রমাণ সংশোধন</button>
                </div>
              </div>}
              {o.viewLedger308?.length ? <div className="adm308-muted">
                View ledger: {o.viewLedger308.map((l) => `${l.date}: ${l.views.toLocaleString("en-US")}`).join(" · ")}</div> : null}
              {o.recount341 && <div className="adm308-muted">Recount: <b>{o.recount341.status}</b>{o.recount341.note ? ` · ${o.recount341.note}` : ""} · {o.recount341.at.slice(0, 10)}</div>}
              <div className="adm308-acts">
                {["open", "recount-ok", "views-adjusted", "fake-views-warning", "fake-views-strike"].map((st) =>
                  <button key={st} className="btn btn-ghost" disabled={!!busy || o.recount341?.status === st}
                    onClick={() => { const note = st === "open" ? "" : window.prompt(`Recount ${st} — note`); if (note === null) return; // i356 cancel = no penalty
                      act("order.recount." + st, o.id, () => setRecount341(o.id, st, note || ""), undefined, note || st); }}>{st}</button>)}
              </div>
              {o.adminNote && <div className="adm308-muted">Admin note: {o.adminNote}</div>}
              {o.extensions.filter((e) => e.status === "requested").map((e) => {
                const idx = o.extensions.indexOf(e);
                return <div key={idx} className="adm308-muted" style={{ marginTop: 8 }}>
                  ⏳ Extension requested to {e.newDate}: {e.reason}
                  <div className="adm308-acts">
                    <button className="btn btn-lime" disabled={!!busy} onClick={() => act("order.extension.confirm", o.id,
                      () => decideExtension308(o, idx, true),
                      { uid: o.creatorUid, icon: "⏳", text: `Deadline extended to ${e.newDate} for "${o.campaignTitle || o.title}".`, href: "/dashboard/my-work?view=orders" })}>Confirm extension</button>
                    <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("order.extension.decline", o.id,
                      () => decideExtension308(o, idx, false))}>Decline</button>
                  </div></div>;
              })}
              {o.cancelRequestStatus === "requested" && <div className="adm308-muted" style={{ marginTop: 8 }}>
                🚫 Promoter requested cancellation.
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("order.cancel.approve", o.id,
                    () => decideCancel308(o, true),
                    { uid: o.creatorUid, icon: "🚫", text: `Your order "${o.campaignTitle || o.title}" was cancelled.`, href: "/dashboard/my-work?view=orders" })}>Approve cancel</button>
                  <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("order.cancel.reject", o.id,
                    () => decideCancel308(o, false))}>Reject cancel</button>
                </div></div>}
              {!paid && <>
                <div className="adm308-form" style={{ marginTop: 12 }}>
                  <label>Counted views / গণনা করা ভিউ (১.৫ লাখ · 1.5M · 15 lakh · 1,500,000)
                    <input className="input" type="text" inputMode="text" autoComplete="off"
                      aria-label="Counted views, lakh Bangla digits or M allowed"
                      placeholder="১.৫ লাখ / 1.5M / 1,500,000"
                      value={viewsIn[o.id] ?? (o.countedViews || "")}
                      onChange={(e) => setViewsIn({ ...viewsIn, [o.id]: e.target.value })} />
                    <span className="adm308-muted">{viewsParseErr338 ? ERR309["views-parse338"]
                      : `= ${viewsEcho338(views)} views`}</span></label>
                  <label>Amount (USD) — suggested ${suggested.toFixed(2)} · cap {capCents309 > 0 ? money308(capCents309) : "unknown"}
                    <input className="input" type="number"
                      inputMode="decimal" min="0" step="0.01" placeholder={suggested.toFixed(2)}
                      value={amtIn[o.id] ?? ""} onChange={(e) => setAmtIn({ ...amtIn, [o.id]: e.target.value })} />
                    <span className="adm308-muted">{capCents309 > 0
                      ? `${money308(amtCents338)} of ${money308(capCents309)} cap · ${money308(Math.max(0, capCents309 - amtCents338))} cap left`
                      : "cap unknown — override confirm will ask"}</span></label>
                  <label>FX for ৳ echo only (৳ per $1, optional, not saved) / শুধু টাকা দেখার জন্য
                    <input className="input" type="number" inputMode="decimal" min="0" step="0.01"
                      placeholder="e.g. 122.50" aria-label="FX rate for taka echo only"
                      value={fxIn338[o.id] ?? ""} onChange={(e) => setFxIn338({ ...fxIn338, [o.id]: e.target.value })} />
                    <span className="adm308-muted">{fx338 > 0
                      ? `≈ ${bdtEcho322(Math.round(amt * fx338 * 100))} at your rate — display only, receipt FX is entered at payout`
                      : "—"}</span></label>
                  <label className="adm308-wide">Internal note (admin only, promoter never sees) / ভেতরের নোট<input className="input"
                    value={notes[o.id] || ""} onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })}
                    placeholder="e.g. views checked on live link" /></label>
                  <label className="adm308-wide">Revision reason (promoter sees this) / revision কারণ<input className="input"
                    value={revNotes362[o.id] || ""} onChange={(e) => setRevNotes362({ ...revNotes362, [o.id]: e.target.value })}
                    placeholder="e.g. logo too small, fix placement" /></label>
                </div>
                {!o.proofLink && !o.proof?.liveLink && <p className="adm308-muted">No proof submitted yet. / এখনো প্রমাণ জমা হয়নি।</p>}
                {amtCents338 <= 0 && (o.proofLink || o.proof?.liveLink) && <p className="adm308-muted">⛔ Approve blocked: amount is $0.00 — enter counted views / amount first. / টাকা $0 — আগে views/amount লিখুন।</p>}
                <div className="adm308-acts">
                  <button className="btn btn-lime" disabled={!!busy || offline329 || verdictBlock338 || amtCents338 <= 0 || (!o.proofLink && !o.proof?.liveLink)} title={offline329 ? ERR309["offline329"] : amtCents338 <= 0 ? ERR309["approve-amount-zero362"] : undefined} onClick={() => {
                    if (!Number.isFinite(views) || views < 0 || !Number.isFinite(amt) || amt < 0) { setResult362({ ok: false, text: "Failed: " + ERR309["invalid-views-amount"] }); return; } // i313 NaN never reaches store
                    if (dup338.length && !confirm309(`⚠️ Same proof link is on ${dup338.length} other order(s). Approve anyway? One post must not be paid twice. / একই প্রমাণ লিংক অন্য অর্ডারে আছে — তবু approve করবেন?`)) return; // i338 duplicate guard
                    if (overExpected338 && !confirm309(`⚠️ Counted views ${viewsEcho338(views)} are over 3x expected ${viewsEcho338(expected338)}. You re-checked the live post? Approve anyway? / ভিউ আশার ৩ গুণের বেশি — লাইভ পোস্ট আবার দেখেছেন?`)) return; // i338 >3x guard
                    if (paidCents311 > 0 && Math.round(amt * 100) > centsOf250(o) && !confirm309(`This order already paid out ${money308(paidCents311)}. Increase its amount to ${money308(Math.round(amt * 100))}?`)) return;
                    if (suggested > 0 && Math.abs(amt - suggested) > Math.max(0.01, suggested * 0.1) && !confirm309(`Amount $${amt.toFixed(2)} differs from views×rate suggestion $${suggested.toFixed(2)}. Continue?`)) return; // i314 extra-zero typo guard
                    const capOverride311 = capCents309 <= 0 && amt > 0;
                    if (capOverride311 && !confirm309("Per-promoter cap is UNKNOWN for this order. Approve this amount anyway (override)?")) return;
                    act("order.proof.approve" + (capOverride311 ? ".cap-override" : ""), o.id,
                    () => setCountedViews308(o, Math.floor(views), Math.round(amt * 100), notes[o.id] || "", true, capCents309, capOverride311),
                    { uid: o.creatorUid, icon: "✅", text: `Proof approved for "${o.campaignTitle || o.title}" — ${money308(Math.round(amt * 100))} is now in your available balance.`, href: "/dashboard/payment" }, `${Math.floor(views)} views, ${money308(Math.round(amt * 100))}`); }}>
                    ✔ Approve {money308(amtCents338)} · {viewsEcho338(views)} views</button>
                  <button className="btn btn-ghost" disabled={!!busy || verdictBlock338} onClick={() => {
                    if (!Number.isFinite(views) || views < 0 || !Number.isFinite(amt) || amt < 0) { setResult362({ ok: false, text: "Failed: " + ERR309["invalid-views-amount"] }); return; } // i313
                    if (overExpected338 && !confirm309(`⚠️ Counted views ${viewsEcho338(views)} are over 3x expected ${viewsEcho338(expected338)}. Save anyway? / ভিউ আশার ৩ গুণের বেশি — তবু সেভ করবেন?`)) return; // i338 >3x guard
                    if (paidCents311 > 0 && Math.round(amt * 100) > centsOf250(o) && !confirm309(`This order already paid out ${money308(paidCents311)}. Increase its amount to ${money308(Math.round(amt * 100))}?`)) return;
                    if (suggested > 0 && Math.abs(amt - suggested) > Math.max(0.01, suggested * 0.1) && !confirm309(`Amount $${amt.toFixed(2)} differs from views×rate suggestion $${suggested.toFixed(2)}. Continue?`)) return; // i314 extra-zero typo guard
                    const capOverride311 = capCents309 <= 0 && amt > 0;
                    if (capOverride311 && !confirm309("Per-promoter cap is UNKNOWN for this order. Save this amount anyway (override)?")) return;
                    act("order.views.update" + (capOverride311 ? ".cap-override" : ""), o.id,
                    () => setCountedViews308(o, Math.floor(views), Math.round(amt * 100), notes[o.id] || "", false, capCents309, capOverride311));
                  }}>
                    Save views only</button>
                  <button className="btn btn-ghost" disabled={!!busy || offline329 || (!o.proofLink && !o.proof?.liveLink) || (revNotes362[o.id] || "").trim().length < 3}
                    title={(revNotes362[o.id] || "").trim().length < 3 ? "Write the revision reason first (promoter sees it) / আগে revision কারণ লিখুন" : undefined}
                    onClick={() => act("order.revision", o.id,
                    () => requestRevision308(o.id, revNotes362[o.id] || ""),
                    { uid: o.creatorUid, icon: "🔁", text: `Revision requested for "${o.campaignTitle || o.title}": ${revNotes362[o.id] || ""}`, href: "/dashboard/my-work?view=orders" })}>
                    🔁 Request revision</button>
                </div></>}
              {paid && <p className="adm308-muted">Paid — views/amount locked.</p>}
            </div>;
          })}
          <Skeleton329 name="orders" /><QueueFooter329 name="orders" count={orders.length} />
          {tabReady329 && q.trim() && orders.length > 0 && !orders.filter(match).length && <p className="adm308-muted">No orders match “{q}”.</p>}
          {tabReady329 && pageMeta329.orders?.loaded && !orders.length && <p className="adm308-muted">No orders yet.</p>}
        </div>}

        {tab === "payouts" && <div className="panel"><h3>Payout requests</h3>
          <div className="adm308-kpis">
            <div className="adm308-kpi"><b>{kpi329(stats.pendingPayoutCount)}</b><span>Waiting</span></div>
            <div className="adm308-kpi"><b>{kpiMoney329(stats.pendingPayoutCents)}</b><span>Pending total</span></div>
            <div className="adm308-kpi"><b>{kpiMoney329(stats.paidTotal)}</b><span>Paid (receipts recorded)</span></div>
            <div className="adm308-kpi"><b>{kpi329(pageMeta329.payouts?.total ?? (payouts.length || null))}</b><span>All requests</span></div>
            {/* i368 failed + method pending/paid (aggregates, all requests) */}
            <div className="adm308-kpi"><b>{money345?.payoutFailed != null ? money345.payoutFailed.toLocaleString("en-US") : "—"}</b><span>Failed payouts / Failed সংখ্যা</span></div>
            <div className="adm308-kpi"><b>{money345?.payoutFailedGross != null ? money308(money345.payoutFailedGross) : "—"}</b><span>Failed gross / Failed মোট</span></div>
            <div className="adm308-kpi"><b>{money345?.payoutFailedPaid != null ? money308(money345.payoutFailedPaid) : "—"}</b><span>Failed: already sent / Failed-এ পাঠানো</span></div>
            <div className="adm308-kpi"><b>{money345?.payoutFailedReturned != null ? money308(money345.payoutFailedReturned) : "—"}</b><span>Failed: returned / ফেরত গেছে</span></div>
            <div className="adm308-kpi"><b>{money345?.bkashPending != null ? money308(money345.bkashPending) : "—"}</b><span>bKash pending</span></div>
            <div className="adm308-kpi"><b>{money345?.nagadPending != null ? money308(money345.nagadPending) : "—"}</b><span>Nagad pending</span></div>
            <div className="adm308-kpi"><b>{money345?.binancePending != null ? money308(money345.binancePending) : "—"}</b><span>Binance pending</span></div>
            <div className="adm308-kpi"><b>{money345?.bkashPaid != null ? money308(money345.bkashPaid) : "—"}</b><span>bKash paid</span></div>
            <div className="adm308-kpi"><b>{money345?.nagadPaid != null ? money308(money345.nagadPaid) : "—"}</b><span>Nagad paid</span></div>
            <div className="adm308-kpi"><b>{money345?.binancePaid != null ? money308(money345.binancePaid) : "—"}</b><span>Binance paid</span></div>
            {/* i368 BDT paid from loaded receipts only (nested receipts cannot aggregate) */}
            <div className="adm308-kpi"><b>{bdtEcho322(payouts.reduce((s, p) => s + (p.receipts322 || []).reduce((x, r) => x + r.bdtPaisa, 0), 0))}</b>
              <span>BDT paid, loaded receipts ({payouts.length}{pageMeta329.payouts?.total != null ? `/${pageMeta329.payouts.total}` : ""}{pageMeta329.payouts?.hasMore ? ", truncated — Load more" : ""}) / টাকা পেইড (লোড করা রসিদ)</span></div>
          </div>
          <div className="adm308-acts" style={{ marginBottom: 12 }}>
            {!run338
              ? <button className="btn btn-lime" disabled={!runFlat338.length} onClick={() => {
                  setQ(""); setCheck338({}); setRunIds338(runFlat338.map((x) => x.id)); setRun338(true);
                }}>▶ Payout run / পেআউট রান ({runFlat338.length} waiting · bKash → Nagad → Binance)</button>
              : <button className="btn btn-ghost" onClick={() => setRun338(false)}>✖ Exit run / রান বন্ধ</button>}
            <label className="adm308-muted">CSV status
              <select className="input" aria-label="CSV status filter" value={csvFilter338.status}
                onChange={(e) => setCsvFilter338({ ...csvFilter338, status: e.target.value })}>
                <option value="all">All</option><option value="pending">Pending</option>
                <option value="paid">Paid</option><option value="failed">Failed</option></select></label>
            <label className="adm308-muted">CSV method
              <select className="input" aria-label="CSV method filter" value={csvFilter338.method}
                onChange={(e) => setCsvFilter338({ ...csvFilter338, method: e.target.value })}>
                <option value="all">All</option><option value="bKash">bKash</option>
                <option value="Nagad">Nagad</option><option value="Binance">Binance</option></select></label>
            <button className="btn btn-ghost" onClick={downloadCsv308}>⬇ Export CSV masked ({payoutCsv338(payouts, csvFilter338).count} rows{pageMeta329.payouts?.total ? ` · loaded ${payouts.length} of ${pageMeta329.payouts.total}` : ""})</button>
          </div>
          {run338 && <div className="adm308-card">
            <b>▶ Payout run / পেআউট রান — {runDone338}/{runIds338.length} done</b>
            <div className="adm338-progress" role="progressbar" aria-valuenow={runDone338}
              aria-valuemin={0} aria-valuemax={runIds338.length}>
              <i style={{ width: `${runIds338.length ? Math.round(runDone338 / runIds338.length * 100) : 100}%` }} /></div>
            <div className="adm308-muted">
              {runGroups338.length
                ? runGroups338.map((g) => `${g.method}: ${g.items.length} waiting · ${money308(g.remainingCents)}`).join(" · ")
                : "🎉 Nothing waiting — run complete. / কিছু বাকি নেই — রান শেষ।"}
              {pageMeta329.payouts?.hasMore ? <><br />⚠️ More requests are not loaded yet — Load more below, then restart the run to include them. / আরও রিকোয়েস্ট লোড হয়নি — Load more করে রান আবার শুরু করুন।</> : null}
            </div>
            <div className="adm308-acts">
              {nextRunId338 && <button className="btn btn-lime" onClick={() =>
                document.getElementById("adm329-pay-" + nextRunId338) // i369
                  ?.scrollIntoView({ block: "center", behavior: "smooth" })}>▶ Go to next / পরেরটায় যান</button>}
              <button className="btn btn-ghost" onClick={async () => {
                const text338 = payoutRunSummary338(payouts, runDone338, runIds338.length);
                try { if (navigator.share) { await navigator.share({ text: text338 }); return; } throw new Error("no-share"); }
                catch { copyText338(text338, "Run summary (masked)"); }
              }}>📤 Share / copy summary (masked)</button>
            </div>
          </div>}
          {/* i339 (1.2) safe bulk: processing ONLY — recording payment
              (mark-paid) is NEVER bulk; every payment keeps its own
              TrxID receipt sheet, one by one. */}
          {!run338 && (() => { const eligible339 = oldestFirst339(payouts.filter(match).filter((p) => // i371 search-hidden never bulk-eligible
              payoutStatus98(p.status) === "pending"
              && p.status.toLowerCase() !== "processing"));
            const chosen339 = eligible339.filter((p) => (sel339.payouts || []).includes(p.id));
            return eligible339.length > 0 && <div className="adm339-bulkbar">
              <b>⏳ Bulk processing / একসঙ্গে processing</b>
              <span className="adm308-muted"> · {chosen339.length}/{eligible339.length} selected / সিলেক্ট করা</span>
              <div className="adm308-acts">
                <button className="btn btn-ghost" disabled={!!busy || offline329}
                  onClick={() => setSel339((m) => ({ ...m,
                    payouts: eligible339.slice(0, BULK_CAP339).map((p) => p.id) }))}>
                  Select oldest {Math.min(BULK_CAP339, eligible339.length)} / পুরনো {Math.min(BULK_CAP339, eligible339.length)}টি সিলেক্ট</button>
                <button className="btn btn-purple" disabled={!!busy || offline329 || !chosen339.length}
                  onClick={() => bulkAct339("processing", "payouts",
                    chosen339.map((p) => ({ id: p.id,
                      label: `${money308(payoutRemainingCents322(p))} ${p.method} ${maskAccount322(p.account)}` })),
                    (id) => updatePayoutStatus98(id, "processing"))}>
                  ⏳ Mark processing ({chosen339.length}) / processing করুন</button>
                {!!chosen339.length && <button className="btn btn-ghost" disabled={!!busy}
                  onClick={() => setSel339((m) => ({ ...m, payouts: [] }))}>Clear / বাদ দিন</button>}
              </div></div>; })()}
          {displayPayouts338.map((p, idx338) => {
            const st = payoutStatus98(p.status);
            const u = users.find((x) => x.uid === p.ownerUid);
            const paid322 = payoutPaidCents322(p), remain322 = payoutRemainingCents322(p);
            // i324 (0.1) declared vs recomputed integrity from loaded
            // orders+payouts+counter; truncated queues never hard-block
            // the button (the store transaction recomputes fresh).
            const integ324 = payoutIntegrity324({ declaredGrossCents: p.grossCents234,
              counterCents: u?.payoutReservedCents234,
              orders: orders.filter((o) => o.creatorUid === p.ownerUid),
              payouts: payouts.filter((x) => x.ownerUid === p.ownerUid),
              thisRemainingCents: st === "pending" ? remain322 : 0 });
            const gross311 = integ324.recomputedGrossCents, held311 = integ324.heldCents;
            const avail311 = integ324.availableCents;
            const truncated324 = trunc311.includes("orders") || trunc311.includes("payouts");
            const mismatch324 = st === "pending" && integ324.mismatch && !truncated324; // i324 hard block, no override
            const over311 = mismatch324;
            const cool324 = coolingOf324(p.ownerUid); // i324 (0.5)
            const changedBeforeWithdraw324 = !!(u?.walletChangedAt324 && p.createdAt
              && u.walletChangedAt324 > p.createdAt);
            const savedNum324 = u?.walletNums324?.[p.method] || "";
            const accountDiffers324 = !!savedNum324
              && savedNum324.replace(/\s+/g, "") !== p.account.replace(/\s+/g, "");
            // i338 (1.4) run checklist: copy + name + amount ticks gate
            // opening the receipt sheet in run mode (sheet itself, with
            // TrxID/name-match/last-3, can never be skipped).
            const chk338 = check338[p.id] || {};
            const chkDone338 = !run338 || !!(chk338.copied && chk338.name && chk338.amount);
            const group338 = runGroups338.find((g) => g.method === (p.method || "Unknown"));
            // i362 preflight: hold / suspended / integrity disable Pay
            // WITH the reason on the card; cooling warns (override in
            // sheet); unknown preflight is shown, never faked clean.
            const hold362 = preflight362?.holds[p.ownerUid || ""];
            const ledger362 = preflight362?.ledgers[p.ownerUid || ""];
            const preflightBlock362: string[] = st !== "pending" ? [] : [
              ...(hold362 ? ["⛔ Payout hold ON / payout hold চালু"] : []),
              ...(u?.suspended ? ["⛔ Promoter suspended / সাসপেন্ড করা"] : []),
              ...(mismatch324 ? ["⛔ Integrity mismatch / হিসাব মিলছে না"] : []),
              ...(kill324.payouts ? ["⛔ Kill switch: payouts paused / পেআউট বন্ধ"] : []),
              ...(offline329 ? ["📴 Offline / অফলাইন"] : []),
              ...(lookupFail371.includes("payouts") ? ["⚠️ Lookup failed — refresh / Lookup ব্যর্থ"] : []), // i371 no blind pay
              ...(run338 && !chkDone338 ? ["⏳ Run checklist ticks pending / checklist বাকি"] : [])];
            const showGroup338 = run338 && (idx338 === 0
              || (displayPayouts338[idx338 - 1].method || "Unknown") !== (p.method || "Unknown"));
            return <div key={p.id}>
              {showGroup338 && <h4 className="adm338-group">{p.method || "Unknown"} — {group338?.items.length ?? 0} waiting · {money308(group338?.remainingCents ?? 0)} remaining / বাকি</h4>}
            <div className={`adm308-card ${item329 === p.id ? "adm329-hit" : ""} ${run338 && p.id === nextRunId338 ? "adm338-next" : ""} ${st === "pending" ? stripe339("payout", p.createdAt) : ""}`} id={`adm329-pay-${p.id}`}>
              {!run338 && st === "pending" && p.status.toLowerCase() !== "processing" &&
                <input type="checkbox" className="adm339-check" style={{ marginRight: 8 }}
                  aria-label={`Select payout ${money308(remain322)} ${p.method} ${maskAccount322(p.account)} for bulk processing`}
                  checked={(sel339.payouts || []).includes(p.id)}
                  onChange={(e) => toggleSel339("payouts", p.id, e.target.checked)} />}
              <b>{money308(centsOf250(p))}</b> <SB329 status={p.status} /><ItemLink329 id={p.id} />
              {st === "pending" && <> <AgeChip339 kind="payout" createdAt={p.createdAt} /></>}
              {run338 && p.id === nextRunId338 && <span className="badge green">▶ Next / পরেরটা</span>}
              {paid322 > 0 && st !== "paid" && <span className="badge amber">আংশিক পেইড · Partially paid</span>}
              {u?.suspended && <span className="badge red">⛔ Suspended / সাসপেন্ড</span>}
              {cool324.cooling && <span className="badge amber">🧊 Wallet changed {ageText324(cool324.ageMs)} — cooling 48h / ওয়ালেট বদলেছে, cooling চলছে</span>}
              {!cool324.cooling && u?.walletChangedAt324 && <span className="badge">Wallet changed {ageText324(cool324.ageMs)}</span>}
              {changedBeforeWithdraw324 && <span className="badge amber">⚠️ Wallet changed after this request / রিকোয়েস্টের পর ওয়ালেট বদলেছে</span>}
              {accountDiffers324 && <span className="badge amber">⚠️ Account differs from current saved wallet / সংরক্ষিত ওয়ালেট থেকে আলাদা</span>}
              {/* i339 (1.2) account masked by default in every row;
                  reveal is a deliberate tap (audited), copy still works
                  masked, and the receipt sheet shows it at pay moment. */}
              <div className="adm308-muted">{p.method} · {reveal339[p.id]
                ? groupAccount322(p.account)
                : `${maskAccount322(p.account)} (masked / masked আছে)`}
                <button type="button" className="btn btn-ghost adm339-reveal"
                  aria-pressed={!!reveal339[p.id]}
                  aria-label={`${reveal339[p.id] ? "Hide" : "Reveal"} ${p.method} account ${maskAccount322(p.account)}`}
                  onClick={() => { const next339 = !reveal339[p.id];
                    setReveal339((m) => ({ ...m, [p.id]: next339 }));
                    if (next339) logAudit(user?.uid || "admin", user?.name || "Admin",
                      "payout.account-reveal339", p.id,
                      `${p.method} ${maskAccount322(p.account)}`).catch(() => {}); }}>
                  {reveal339[p.id] ? "🙈 Hide / লুকান" : "👁 Reveal / দেখুন"}</button>
                <button type="button" className="btn btn-ghost adm339-reveal"
                  aria-label={`Copy ${p.method} account ${maskAccount322(p.account)}`}
                  onClick={() => copyText338(p.account, `${p.method} account`)}>
                  📋 Copy / কপি</button>
                {p.holderName ? ` · ${p.holderName}` : ""}
                <br />Promoter: {u ? `${u.name} (@${u.username})` : p.ownerUid}
                {p.reference ? ` · Ref ${p.reference}` : ""}{p.createdAt ? ` · ${p.createdAt.slice(0, 10)}` : ""}
                {paid322 > 0 && <><br /><b>Paid so far / এখন পর্যন্ত পেইড: {money308(paid322)} · Remaining / বাকি: {money308(remain322)}</b></>}
              </div>
              <div className="adm324-grid">
                <div className="adm324-cell"><span>Declared gross (request snapshot) / ঘোষিত gross</span>
                  <b>{integ324.declaredGrossCents === null ? "— (legacy)" : money308(integ324.declaredGrossCents)}</b></div>
                <div className="adm324-cell"><span>Recomputed gross (orders) / পুনঃহিসাব gross</span>
                  <b>{money308(gross311)}</b></div>
                <div className="adm324-cell"><span>Held+paid payouts · counter {integ324.counterCents === null ? "—" : money308(integ324.counterCents)}</span>
                  <b>{money308(held311)}</b></div>
                <div className="adm324-cell"><span>Recomputed available for remainder / বাকির জন্য available</span>
                  <b>{money308(avail311)}</b></div>
                <div className="adm324-cell"><span>Ledger gross (anchor) / ledger gross</span>
                  <b>{!preflight362 ? "…" : !preflight362.ok ? "unknown" : ledger362 ? money308(ledger362.grossCents) : "— none"}</b></div>
                <div className="adm324-cell"><span>Ledger held (anchor) / ledger held</span>
                  <b>{!preflight362 ? "…" : !preflight362.ok ? "unknown" : ledger362 ? money308(ledger362.heldCents) : "— none"}</b></div>
              </div>
              {st === "pending" && preflight362 && !preflight362.ok &&
                <div className="adm324-warn">⚠️ Preflight (hold/ledger) could not load — unknown, not clean. Payment transaction still re-checks hold/integrity. / Preflight লোড হয়নি — অজানা।</div>}
              {preflightBlock362.length > 0 &&
                <div className="adm308-err" role="alert" style={{ marginTop: 10 }}>
                  Pay disabled / পেমেন্ট বন্ধ: {preflightBlock362.join(" · ")}</div>}
              {st === "pending" && cool324.cooling &&
                <div className="adm324-warn">🧊 Cooling 48h — Pay opens the sheet, override reason required there. / Cooling চলছে — sheet-এ override কারণ লাগবে।</div>}
              {mismatch324 && <div className="adm308-err" role="alert" style={{ marginTop: 10 }}>
                ⛔ <b>Integrity mismatch — payment HARD-BLOCKED, no override.</b> {integ324.reasons.join(" · ")}
                {integ324.counterDriftCents !== null && integ324.counterDriftCents !== 0
                  ? ` · counter drift ${money308(Math.abs(integ324.counterDriftCents))}` : ""}
                <br />Investigate, or mark failed so the promoter can re-request. / হিসাব মিলছে না — পেমেন্ট সম্পূর্ণ বন্ধ, override নেই। খতিয়ে দেখুন অথবা failed করুন।</div>}
              {st === "pending" && integ324.mismatch && truncated324 &&
                <div className="adm324-warn">⚠️ Queue truncated — integrity rechecked inside the payment transaction. / কিউ truncated — পেমেন্টের সময় আবার যাচাই হবে।</div>}
              <div className="adm308-muted">
                {(p.receipts322 || []).map((r, i) => <span key={i}><br />🧾 Receipt {i + 1}: TrxID {r.trxId} · {money308(r.usdCents)} · {bdtEcho322(r.bdtPaisa)} @ FX {r.fxRate} · {r.method} · {r.paidAt.slice(0, 16).replace("T", " ")}</span>)}
                {st === "paid" && !(p.receipts322 || []).length && <><br />🧾 Receipt not recorded (paid before the receipt system) / রসিদ রেকর্ড নেই (রসিদ সিস্টেমের আগে পেইড)</>}
              </div>
              {run338 && st === "pending" && <div style={{ marginTop: 10 }}>
                <div className="adm308-acts" style={{ marginTop: 0 }}>
                  <button className="btn btn-ghost" onClick={() => {
                    copyText338(p.account, `${p.method} account`);
                    setCheck338({ ...check338, [p.id]: { ...chk338, copied: true } });
                  }}>📋 Copy account {maskAccount322(p.account)}</button>
                  <button className="btn btn-ghost" onClick={() =>
                    copyText338((remain322 / 100).toFixed(2), "USD amount")}>
                    📋 Copy amount {money308(remain322)}</button>
                </div>
                <label className="adm338-check"><input type="checkbox" checked={!!chk338.copied}
                  onChange={(e) => setCheck338({ ...check338, [p.id]: { ...chk338, copied: e.target.checked } })} />
                  Account copied / অ্যাকাউন্ট কপি হয়েছে</label>
                <label className="adm338-check"><input type="checkbox" checked={!!chk338.name}
                  onChange={(e) => setCheck338({ ...check338, [p.id]: { ...chk338, name: e.target.checked } })} />
                  Holder name checked in {p.method} app{p.holderName ? `: ${p.holderName}` : ""} / অ্যাপে নাম মিলিয়েছি</label>
                <label className="adm338-check"><input type="checkbox" checked={!!chk338.amount}
                  onChange={(e) => setCheck338({ ...check338, [p.id]: { ...chk338, amount: e.target.checked } })} />
                  Amount checked: {money308(remain322)} remaining / টাকার পরিমাণ মিলিয়েছি</label>
              </div>}
              {st === "pending" && <div className="adm308-acts">
                <button className="btn btn-lime" disabled={!!busy || preflightBlock362.length > 0} title={preflightBlock362.join(" · ") || undefined} onClick={() => openPaySheet322(p)}>
                  ✔ {paid322 > 0 ? `Pay remaining ${money308(remain322)} / বাকি পেমেন্ট` : `Record payment ${money308(remain322)} / পেমেন্ট রেকর্ড`}</button>
                <button className="btn btn-ghost" disabled={!!busy || offline329 || !p.ownerUid}
                  onClick={() => act("promoter.ledger-sync353", p.ownerUid || "", async () => {
                    await syncPayoutLedger353(p.ownerUid || "");
                    setPreflight362(await fetchPayoutPreflight362([p.ownerUid || ""])); })}>🧮 Ledger sync</button>
                {p.status.toLowerCase() !== "processing" && <button className="btn btn-ghost" disabled={!!busy || offline329} onClick={() => act("payout.processing", p.id,
                  () => updatePayoutStatus98(p.id, "processing"))}>Processing</button>}
                <button className="btn adm329-danger" style={{ flexBasis: "100%", marginTop: 12 }}
                  disabled={!!busy || offline329} onClick={() => { if (!confirm309(paid322 > 0
                    ? `Mark FAILED? Only the unpaid remainder ${money308(remain322)} returns to the promoter balance. ${money308(paid322)} already sent stays paid. This cannot be undone.`
                    : "Mark this payout FAILED? The amount returns to the promoter balance and this cannot be undone.")) return; act("payout.failed", p.id,
                  () => updatePayoutStatus98(p.id, "failed"),
                  { uid: p.ownerUid || "", icon: "⚠️", text: paid322 > 0
                      ? `Your ${p.method} payout could not be completed in full. ${money308(paid322)} was already sent; the remaining ${money308(remain322)} returned to your balance.`
                      : `Your ${p.method} payout could not be completed and the amount returned to your balance. Check your payout details and request again.`, href: "/dashboard/payment" },
                  `${money308(remain322)} returned ${p.method}${paid322 > 0 ? ` (${money308(paid322)} already sent)` : ""}`); }}>
                  ⚠️ Mark failed — returns {money308(remain322)} / failed করুন</button>
              </div>}
            </div></div>;
          })}
          <Skeleton329 name="payouts" /><QueueFooter329 name="payouts" count={payouts.length} />
          {tabReady329 && q.trim() && payouts.length > 0 && !payouts.filter(match).length && <p className="adm308-muted">No payouts match “{q}”.</p>}
          {tabReady329 && pageMeta329.payouts?.loaded && !payouts.length && <p className="adm308-muted">No payout requests yet.</p>}
        </div>}

        {tab === "promoters" && <>
          <div className="panel"><h3>Verification queue</h3>
            {/* i339 (1.2) safe bulk: verify ONLY — reject/revoke stay one-by-one */}
            {(() => { const eligible339 = oldestFirst339(pending.filter(match).filter((u) => { // i369 known doc only, never self; i371 search-filtered
                const full369 = users.find((x) => x.uid === u.uid);
                return !!full369 && !full369.suspended && u.uid !== user?.uid; }));
              const unknown369 = pending.filter((u) => !users.find((x) => x.uid === u.uid)
                && verifyDoc369[u.uid] !== "missing");
              const chosen339 = eligible339.filter((u) => (sel339.verification || []).includes(u.uid));
              return (eligible339.length > 0 || unknown369.length > 0) && <div className="adm339-bulkbar">
                <b>✔ Bulk verify / একসঙ্গে verify</b>
                {unknown369.length > 0 && <span className="adm308-muted"> · {unknown369.length} profile(s) not loaded — load before deciding / প্রোফাইল লোড হয়নি</span>}
                {unknown369.length > 0 && <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy}
                    onClick={async () => { const uids369 = unknown369.map((u) => u.uid);
                      uids369.forEach((id) => setVerifyDoc369((m) => ({ ...m, [id]: "loading" })));
                      try { const found = await fetchAdminUsersByIds329(uids369);
                        upsert329(setUsers, found, (u) => u.uid);
                        setVerifyDoc369((m) => { const n = { ...m };
                          uids369.forEach((id) => { if (found.some((f) => f.uid === id)) delete n[id];
                            else n[id] = "missing"; }); return n; }); }
                      catch { setVerifyDoc369((m) => { const n = { ...m };
                        uids369.forEach((id) => { n[id] = "error"; }); return n; }); } }}>
                    ⬇ Load profiles ({unknown369.length}) / প্রোফাইল লোড করুন</button></div>}
                <span className="adm308-muted"> · {chosen339.length}/{eligible339.length} selected / সিলেক্ট করা</span>
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => setSel339((m) => ({ ...m,
                      verification: eligible339.slice(0, BULK_CAP339).map((u) => u.uid) }))}>
                    Select oldest {Math.min(BULK_CAP339, eligible339.length)} / পুরনো {Math.min(BULK_CAP339, eligible339.length)}টি সিলেক্ট</button>
                  <button className="btn btn-lime" disabled={!!busy || !chosen339.length || lookupFail371.includes("verification queue")}
                    onClick={() => bulkAct339("verify", "verification",
                      chosen339.map((u) => ({ id: u.uid, label: `${u.name} (@${u.username})` })),
                      (id) => setVerification(id, true),
                      (id) => ({ uid: id, icon: "✔",
                        text: "Your promoter profile is verified ✔. You can apply to campaigns now.",
                        href: "/dashboard/campaigns" }))}>
                    ✔ Verify selected ({chosen339.length}) / সিলেক্ট করা verify করুন</button>
                  {!!chosen339.length && <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => setSel339((m) => ({ ...m, verification: [] }))}>Clear / বাদ দিন</button>}
                </div></div>; })()}
            {oldestFirst339(pending.filter(match)).map((u) => { const full313 = users.find((x) => x.uid === u.uid);
              const expKey339 = "verify:" + u.uid;
              const open339 = exp339[expKey339] ?? item329 === u.uid;
              return (
              <div className={`adm308-card ${item329 === u.uid ? "adm329-hit" : ""} ${stripe339("verification", u.createdAt)}`} id={`adm329-verify-${u.uid}`} key={u.uid}>
                <div className="adm339-row">
                  {full313 && !full313.suspended && u.uid !== user?.uid && <input type="checkbox" className="adm339-check"
                    aria-label={`Select ${u.name} for bulk verify`}
                    checked={(sel339.verification || []).includes(u.uid)}
                    onChange={(e) => toggleSel339("verification", u.uid, e.target.checked)} />}
                  <span className="adm339-row-main">
                    <b>{u.name}</b> <SB329 status={u.status} /> <AgeChip339 kind="verification" createdAt={u.createdAt} />
                    {full313?.suspended && <span className="badge red">⛔ Suspended</span>}
                    <br /><span className="adm308-muted">@{u.username} · {u.category} · {u.location}</span>
                  </span>
                  <button type="button" className="btn btn-ghost adm339-expand"
                    aria-expanded={open339}
                    aria-label={`${open339 ? "Hide" : "Show"} details for ${u.name}`}
                    onClick={() => { setExp339((m) => ({ ...m, [expKey339]: !open339 }));
                      if (!open339 && !full313 && verifyDoc369[u.uid] !== "loading")
                        loadVerifyDoc369(u.uid); }}> {/* i369 fetch doc on open */}
                    {open339 ? "▴ Hide / লুকান" : "▾ Details / বিস্তারিত"}</button>
                </div>
                {open339 && <>
                <div className="adm308-muted">@{u.username} · {u.category} · {u.location}
                  {full313?.platforms?.length ? <> · {full313.platforms.join(", ")}</> : null}
                  {full313 && Object.entries(full313.socials).filter(([, v]) => v).map(([k, v]) => (
                    <span key={k}> · <a href={safeHref309(v)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{k} ↗</a></span>))}
                  {full313?.bio ? <><br />{full313.bio}</> : null}
                  {u.appeal314 ? <><br />Appeal: {u.appeal314}</> : null}
                  {full313 ? <><br />Followers: {full313.followers}</> : null}
                  {!full313 && verifyDoc369[u.uid] === "loading" && <><br />⏳ Loading promoter profile… / প্রোফাইল লোড হচ্ছে…</>}
                  {!full313 && verifyDoc369[u.uid] === "missing" && <><br />⛔ Promoter profile doc not found — approve/reject disabled. / প্রোফাইল পাওয়া যায়নি — সিদ্ধান্ত বন্ধ।</>}
                  {!full313 && verifyDoc369[u.uid] === "error" && <><br />⚠️ Profile load failed — retry before deciding. / লোড ব্যর্থ — আবার চেষ্টা করুন।</>}
                  {!full313 && !verifyDoc369[u.uid] && <><br />Profile not loaded yet — decision disabled until loaded. / প্রোফাইল লোড না হলে সিদ্ধান্ত বন্ধ।</>}
                </div>
                {u.uid === user?.uid
                  ? <p className="adm308-muted">You / আপনি — self verification hidden.</p>
                  : <div className="adm308-acts">
                  {!full313 && verifyDoc369[u.uid] !== "loading" && verifyDoc369[u.uid] !== "missing" &&
                    <button className="btn btn-ghost" onClick={() => loadVerifyDoc369(u.uid)}>⬇ Load profile / প্রোফাইল লোড</button>}
                  <button className="btn btn-lime" disabled={!!busy || !full313 || full313.suspended}
                    title={!full313 ? "Load the promoter profile first / আগে প্রোফাইল লোড করুন" : full313.suspended ? "Suspended / সাসপেন্ড করা" : undefined}
                    onClick={() => act("verify.approve", u.uid,
                    () => setVerification(u.uid, true),
                    { uid: u.uid, icon: "✔", text: "Your promoter profile is verified ✔. You can apply to campaigns now.", href: "/dashboard/campaigns" })}>
                    ✔ Approve</button>
                  <button className="btn btn-ghost" disabled={!!busy || !full313}
                    title={!full313 ? "Load the promoter profile first / আগে প্রোফাইল লোড করুন" : undefined}
                    onClick={() => act("verify.reject", u.uid,
                    () => setVerification(u.uid, false),
                    { uid: u.uid, icon: "📨", text: "Verification was not approved. Complete your profile and channel links, then request again.", href: "/dashboard/profile" })}>
                    Reject</button>
                </div>}
                </>}
              </div>
            ); })}
            <Skeleton329 name="verification queue" /><QueueFooter329 name="verification queue" count={pending.length} />
            {tabReady329 && pageMeta329["verification queue"]?.loaded && !pending.length && <p className="adm308-muted">No promoters waiting for verification right now. 🎉</p>}
          </div>
          <div className="panel"><h3>All promoters ({users.length})</h3>
            {users.filter(match).map((u) => (
              <div className={`adm308-card ${item329 === u.uid ? "adm329-hit" : ""}`} id={`adm329-user-${u.uid}`} key={u.uid}>
                <b>{u.name}</b> {u.verified && <span className="badge green">✔ verified</span>}
                {u.suspended && <span className="badge red">⛔ Suspended</span>}
                {coolingOf324(u.uid).cooling && <span className="badge amber">🧊 Wallet cooling 48h (changed {ageText324(coolingOf324(u.uid).ageMs)})</span>}
                {!coolingOf324(u.uid).cooling && u.walletChangedAt324 &&
                  <span className="badge">Wallet changed {ageText324(coolingOf324(u.uid).ageMs)}</span>}
                <span className={`badge ${u.publicVisible ? "green" : "gray"}`}>{u.publicVisible ? "✔ public" : "🗄 hidden"}</span>
                <div className="adm308-muted">@{u.username} · {u.category} · {u.location} · {u.platforms.join(", ")}
                  {u.bio ? <><br />{u.bio}</> : null}
                  {Object.entries(u.socials).filter(([, v]) => v).map(([k, v]) => (
                    <span key={k}> · <a href={safeHref309(v)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{k} ↗</a></span>))}
                </div>
                {(dupFlags341.get(u.uid) || []).map((f) => <span key={f} className="badge amber">{f}</span>)}
                <div className="adm308-acts">
                  <button className="btn btn-ghost" disabled={p360_341[u.uid] === "loading"}
                    onClick={() => p360_341[u.uid] && p360_341[u.uid] !== "error"
                      ? setP360_341((m) => { const n = { ...m }; delete n[u.uid]; return n; })
                      : load360_341(u.uid)}>360°</button>
                  {u.uid !== user?.uid && <button className="btn btn-ghost" disabled={!!busy || (!u.publicVisible && (!u.verified || u.suspended))} title={!u.publicVisible && u.suspended ? "Suspended — unsuspend first" : !u.publicVisible && !u.verified ? "Verify first" : undefined} onClick={() => act(
                    u.publicVisible ? "promoter.hide" : "promoter.show", u.uid,
                    () => setPublicVisible308(u.uid, !u.publicVisible))}>
                    {u.publicVisible ? "🙈 Hide from public" : "👀 Show publicly"}</button>}
                  {!u.suspended && u.uid !== user?.uid && <button className="btn adm329-danger" disabled={!!busy} onClick={() => { const reason341 = window.prompt(`Suspend ${u.name} — reason / কারণ`)?.trim(); if (!reason341) return; act("promoter.suspend", u.uid,
                    () => setSuspendedAtomic368(u.uid, true, reason341), // i368 flag+unpublish+reason, one batch
                    { uid: u.uid, icon: "⛔", text: "Your promoter account has been suspended. You cannot apply to new campaigns right now. Contact support if you think this is a mistake.", href: "/dashboard/support" }); }}>⛔ Suspend</button>}
                  {u.suspended && u.uid !== user?.uid && <button className="btn btn-lime" disabled={!!busy} onClick={() => { if (!confirm309(`Unsuspend ${u.name}? They can apply to campaigns again. Their profile stays hidden until you show it publicly.`)) return; act("promoter.unsuspend", u.uid,
                    () => setSuspendedAtomic368(u.uid, false), // i368 clears stale suspend reason
                    { uid: u.uid, icon: "✔", text: "Your suspension has been lifted. You can apply to campaigns again.", href: "/dashboard/campaigns" }); }}>✔ Unsuspend</button>}
                  {!u.verified && u.uid !== user?.uid && <button className="btn btn-lime" disabled={!!busy} onClick={() => act("verify.approve", u.uid,
                    () => setVerification(u.uid, true),
                    { uid: u.uid, icon: "✔", text: "Your promoter profile is verified.", href: "/dashboard/campaigns" })}>✔ Verify</button>}
                  {u.verified && u.uid !== user?.uid && <button className="btn adm329-danger" disabled={!!busy} onClick={() => { if (!confirm309(`Revoke verification for ${u.name}? Their profile will also be hidden.`)) return; act("verify.revoke", u.uid,
                    () => setVerification(u.uid, false),
                    { uid: u.uid, icon: "📨", text: "Your verification badge was removed. Complete your profile and channel links, then request verification again.", href: "/dashboard/profile" }); }}>Revoke verification</button>}
                  {u.uid !== user?.uid && <button className="btn btn-ghost" onClick={() => { setNotifTo(u.uid); goTab329("more"); }}>🔔 Notify</button>}
                  {u.uid === user?.uid && <span className="badge">You / আপনি</span>}
                </div>
                {p360_341[u.uid] === "loading" && <p className="adm308-muted">…</p>}
                {p360_341[u.uid] === "error" && <p className="adm308-muted">⚠️ 360° load failed / লোড হয়নি</p>}
                {p360_341[u.uid] && p360_341[u.uid] !== "loading" && p360_341[u.uid] !== "error" && (() => {
                  const d = p360_341[u.uid] as Promoter360_341; const adm = d.admin;
                  // i368 Available formula = available-orders gross (amount
                  // minus already-paid slice) minus reserved remainder;
                  // partial payments count in Paid, never double-subtracted.
                  const paid = d.payouts.reduce((a, x) => a + x.paidCents322, 0);
                  const bdtPaid368 = d.payouts.reduce((a, x) => a + x.bdtPaisa, 0);
                  const availGross368 = d.orders.filter((o) => orderMoneyState311(o.status) === "available")
                    .reduce((a, o) => a + Math.max(0, o.amountCents - o.paidCents311), 0);
                  const reserved368 = d.payouts.filter((x) => payoutStatus98(x.status) === "pending")
                    .reduce((a, x) => a + Math.max(0, x.amountCents - x.paidCents322), 0);
                  const pending368 = d.orders.filter((o) => orderMoneyState311(o.status) === "pending")
                    .reduce((a, o) => a + Math.max(0, o.amountCents - o.paidCents311), 0);
                  const partial368 = [d.applications, d.orders, d.payouts, d.disputes, d.tickets]
                    .some((x) => x.length >= 20); // i368 bounded 20/collection
                  return <div className="adm308-muted" style={{ marginTop: 8, lineHeight: 1.7 }}>
                    {partial368 && <><span className="badge amber">⚠️ Partial — latest 20 per list only / আংশিক — প্রতি তালিকায় সর্বশেষ ২০টি</span><br /></>}
                    Applications {d.applications.length} · Orders {d.orders.length} · Payouts {d.payouts.length} ({money308(paid)} paid{bdtPaid368 ? ` · ${bdtEcho322(bdtPaid368)}` : ""}) · Disputes {d.disputes.length} · Tickets {d.tickets.length}
                    <br />Available gross {money308(availGross368)} · Reserved {money308(reserved368)}
                    {" "}· <b>Available (unrequested) {money308(availGross368 - reserved368)}</b>
                    {" "}· Pending (approved) {money308(pending368)}
                    {" "}· Views {d.orders.reduce((a, o) => a + o.countedViews, 0).toLocaleString("en-US")}
                    {adm?.strikes341 ? <> · ⚠️ Strikes {adm.strikes341}</> : null}
                    {adm?.lastWarning341 ? <><br />⚠️ {adm.lastWarning341}</> : null}
                    {adm?.suspendReason341 ? <><br />⛔ {adm.suspendReason341}</> : null}
                    <br />{adm?.ownershipVerified341 ? "✔ Channel ownership" : adm?.ownershipCode341 ? `Ownership code: ${adm.ownershipCode341}` : "Channel ownership: —"}
                    <div className="adm308-acts">
                      {!adm?.ownershipVerified341 && <button className="btn btn-ghost" disabled={!!busy} onClick={() => {
                        const code356 = adm?.ownershipCode341 || newOwnershipCode341(); // i356 code generated BEFORE notify
                        act("promoter.ownership-code", u.uid, async () => {
                        await setPromoterAdmin341(u.uid, { ownershipCode341: code356, ownershipVerified341: false });
                        await load360_341(u.uid); }, { uid: u.uid, icon: "🔑", text: `Channel ownership check: put this code in your channel bio/about, then tell Support: ${code356}`, href: "/dashboard/support" }); }}>🔑 Ownership code</button>}
                      {!adm?.ownershipVerified341 && adm?.ownershipCode341 && <button className="btn btn-lime" disabled={!!busy} onClick={() => { if (!confirm309(`Code ${adm.ownershipCode341} seen on ${u.name}'s channel?`)) return;
                        act("promoter.ownership-verified", u.uid, async () => { await setPromoterAdmin341(u.uid, { ownershipVerified341: true }); await load360_341(u.uid); },
                        { uid: u.uid, icon: "✔", text: "Channel ownership verified ✔", href: "/dashboard/profile" }); }}>✔ Code seen</button>}
                      <button className="btn btn-ghost" disabled={!!busy} onClick={() => { const reason = window.prompt(`Warning / সতর্কবার্তা — ${u.name}`)?.trim(); if (!reason) return;
                        act("promoter.warn", u.uid, async () => { await setPromoterAdmin341(u.uid, { strikes341: (adm?.strikes341 || 0) + 1, lastWarning341: reason.slice(0, 500) }); await load360_341(u.uid); },
                        { uid: u.uid, icon: "⚠️", text: `Warning: ${reason}`, href: "/dashboard/support" }, reason); }}>⚠️ Warn</button>
                      <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("promoter.ledger-sync353", u.uid, async () => {
                        await syncPayoutLedger353(u.uid); await load360_341(u.uid); })}>🧮 Ledger sync</button>
                      <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("promoter.payout-hold", u.uid, async () => {
                        await setPromoterAdmin341(u.uid, { payoutHold343: !adm?.payoutHold343 }); await load360_341(u.uid); })}>
                        {adm?.payoutHold343 ? "✔ Payout hold OFF" : "⛔ Payout hold"}</button>
                    </div>
                    {d.orders.slice(0, 5).map((o) => <div key={o.id}>Order {o.id.slice(0, 8)} · {o.status} · {money308(o.amountCents)} · {o.countedViews.toLocaleString("en-US")} views</div>)}
                    {d.payouts.slice(0, 5).map((x) => <div key={x.id}>Payout {x.id.slice(0, 8)} · {x.status} · {money308(x.amountCents)}{x.paidCents322 ? ` · paid ${money308(x.paidCents322)}` : ""}{x.bdtPaisa ? ` · ${bdtEcho322(x.bdtPaisa)}` : ""} · {x.method}</div>)}
                  </div>; })()}
              </div>
            ))}
            <Skeleton329 name="promoters" /><QueueFooter329 name="promoters" count={users.length} />
            {tabReady329 && q.trim() && users.length > 0 && !users.filter(match).length && <p className="adm308-muted">No promoters match “{q}”.</p>}
          {tabReady329 && pageMeta329.promoters?.loaded && !users.length && <p className="adm308-muted">No promoter profiles yet.</p>}
          </div>
          <details className="panel" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open
              ) // i371 lazy panel reloads fresh on every open
              loadQueue329("deletion requests", "deletion requests",
                fetchDeletionRequests308, setDeletions, (d) => d.uid); }}>
            <summary style={{ fontWeight: 800, cursor: "pointer", minHeight: 48 }}>
              Account deletion requests{counts329?.deletions ? ` (${counts329.deletions} waiting)` : ""}</summary>
            {deletions.map((d) => { const dd369 = del360_369[d.uid];
              const ready369 = !!dd369 && dd369 !== "loading" && dd369 !== "error";
              const avail369 = ready369 ? (dd369 as Promoter360_341).orders
                .filter((o) => orderMoneyState311(o.status) === "available")
                .reduce((a, o) => a + Math.max(0, o.amountCents - o.paidCents311), 0) : 0;
              const reserved369 = ready369 ? (dd369 as Promoter360_341).payouts
                .filter((x) => payoutStatus98(x.status) === "pending")
                .reduce((a, x) => a + Math.max(0, x.amountCents - x.paidCents322), 0) : 0;
              const paid369 = ready369 ? (dd369 as Promoter360_341).payouts
                .reduce((a, x) => a + x.paidCents322, 0) : 0;
              const openDisp369 = ready369 ? (dd369 as Promoter360_341).disputes
                .filter((x) => x.status === "open").length : 0;
              const partial369 = ready369 && [(dd369 as Promoter360_341).orders,
                (dd369 as Promoter360_341).payouts].some((x) => x.length >= 20);
              return (
              <div className={`adm308-card ${item329 === d.uid ? "adm329-hit" : ""}`} id={`adm329-del-${d.uid}`} key={d.uid}>
                <b>{users.find((u) => u.uid === d.uid)?.name || d.uid}</b>
                <div className="adm308-muted">{d.reason} · {d.at.slice(0, 10)}<br />
                  Login deletion: Firebase Console → Authentication.
                  {ready369 && <><br />Available gross <b>{money308(avail369)}</b> · Reserved <b>{money308(reserved369)}</b>
                    {" "}· Available (unrequested) <b>{money308(avail369 - reserved369)}</b>
                    {" "}· Paid <b>{money308(paid369)}</b> · Open disputes <b>{openDisp369}</b>
                    {partial369 ? " · ⚠️ Partial (latest 20) / আংশিক" : ""}</>}
                  {dd369 === "loading" && <><br />⏳ Loading amounts… / হিসাব লোড হচ্ছে…</>}
                  {dd369 === "error" && <><br />⚠️ Amounts load failed — retry. / হিসাব লোড ব্যর্থ।</>}
                </div>
                {d.uid === user?.uid
                  ? <p className="adm308-muted">You / আপনি — self deletion hidden.</p>
                  : <div className="adm308-acts">
                  {!ready369 && <button className="btn btn-ghost" disabled={dd369 === "loading"}
                    onClick={() => loadDelAmounts369(d.uid)}>💰 Load amounts / হিসাব দেখুন</button>}
                  <button className="btn btn-ghost" disabled={!!busy || !ready369}
                    title={!ready369 ? "Load amounts first / আগে হিসাব দেখুন" : undefined}
                    onClick={() => { if (!confirm309(
                      `Mark deletion handled for ${users.find((u) => u.uid === d.uid)?.name || d.uid}?
`
                      + `Available (unrequested) ${money308(avail369 - reserved369)} · Reserved ${money308(reserved369)} · Paid ${money308(paid369)} · Open disputes ${openDisp369}`
                      + `${partial369 ? " (partial, latest 20)" : ""}
Profile will be hidden. Login deletion stays in Firebase Console.`)) return;
                      act("deletion.handled", d.uid, () => markDeletionHandled308(d.uid),
                        undefined, `avail ${money308(avail369 - reserved369)} reserved ${money308(reserved369)} paid ${money308(paid369)} disputes ${openDisp369}`); }}>
                    ✔ Mark handled</button>
                </div>}
              </div>
            ); })}
            <Skeleton329 name="deletion requests" /><QueueFooter329 name="deletion requests" count={deletions.length} />
            {pageMeta329["deletion requests"]?.loaded && !deletions.length && <p className="adm308-muted">No deletion requests.</p>}
          </details>
        </>}

        {tab === "support" && <>
          <div className="panel"><h3>🎧 Support ticket queue</h3>
            {[...oldestFirst339(tickets.filter((t) => t.status === "open")),
              ...oldestFirst339(tickets.filter((t) => t.status !== "open"))]
              .filter(match).map((tk) => {
              const expKey339 = "ticket:" + tk.id;
              const open339 = exp339[expKey339] ?? item329 === tk.id;
              return (
              <div className={`adm308-card ${item329 === tk.id ? "adm329-hit" : ""} ${tk.status === "open" ? stripe339("ticket", tk.createdAt) : ""}`} id={`adm329-ticket-${tk.id}`} key={tk.id}>
                <div className="adm339-row">
                  <span className="adm339-row-main">
                    <b>{tk.subject}</b> <SB329 status={tk.status} /><ItemLink329 id={tk.id} />
                    {tk.status === "open" && <> <AgeChip339 kind="ticket" createdAt={tk.createdAt} /></>}
                    <br /><span className="adm308-muted">{users.find((x) => x.uid === tk.ownerUid)?.name || tk.ownerUid.slice(0, 8)} · {tk.category} · ref {tk.id.slice(0, 8)}
                      {tk.createdAt ? ` · ${tk.createdAt.slice(0, 10)}` : ""}</span>
                  </span>
                  <button type="button" className="btn btn-ghost adm339-expand"
                    aria-expanded={open339}
                    aria-label={`${open339 ? "Hide" : "Show"} ticket ${tk.subject}`}
                    onClick={() => setExp339((m) => ({ ...m, [expKey339]: !open339 }))}>
                    {open339 ? "▴ Hide / লুকান" : "▾ Details / বিস্তারিত"}</button>
                </div>
                {open339 && <>
                <div className="adm308-muted">{tk.category} · ref {tk.id.slice(0, 8)}</div>
                <p style={{ lineHeight: 1.6 }}>{tk.body}</p>
                {tk.replies.map((r, i) => <div key={i} className="ok" style={{ marginTop: 8 }}><b>{r.from}:</b> {r.text}</div>)}
                <div className="adm308-acts">{SUPPORT_MACROS342.map((m) => <button key={m} type="button" className="btn btn-ghost"
                  onClick={() => setReply({ ...reply, [tk.id]: (reply[tk.id]?.trim() // i369 macro appends, never overwrites typed text
                    ? reply[tk.id].replace(/\s+$/, "") + "\n" + m : m) })}>{m.split(" / ")[0].slice(0, 28)}…</button>)}</div>
                <textarea className="input" style={{ marginTop: 10 }} rows={3} placeholder="Reply as Support…"
                  aria-label={"Reply to " + tk.subject} value={reply[tk.id] || ""}
                  onChange={(e) => setReply({ ...reply, [tk.id]: e.target.value })} />
                <div className="adm308-acts">
                  <button className="btn btn-purple" disabled={!!busy || !(reply[tk.id] || "").trim()} onClick={() => act("ticket.reply", tk.id, async () => {
                    const text = (reply[tk.id] || "").trim(); if (!text) throw new Error("Write a reply first");
                    await replyTicket(tk.id, "Support", text, "answered"); // i313 atomic
                    setReply({ ...reply, [tk.id]: "" });
                  }, { uid: tk.ownerUid, icon: "🎧", text: `Support replied to "${tk.subject}".`, href: "/dashboard/support" })}>Reply</button>
                  {tk.status !== "closed" && <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("ticket.closed", tk.id,
                    () => setTicketStatus(tk.id, "closed"))}>Close</button>}
                  {tk.status === "closed" && <button className="btn btn-ghost" disabled={!!busy} onClick={() => act("ticket.open", tk.id,
                    () => setTicketStatus(tk.id, "open"))}>Reopen</button>}
                </div>
                </>}
              </div>
              ); })}
            <Skeleton329 name="tickets" /><QueueFooter329 name="tickets" count={tickets.length} />
            {tabReady329 && q.trim() && tickets.length > 0 && !tickets.filter(match).length && <p className="adm308-muted">No tickets match “{q}”.</p>}
          {tabReady329 && pageMeta329.tickets?.loaded && !tickets.length && <p className="adm308-muted">No support tickets yet.</p>}
          </div>
          <div className="panel"><h3>✉️ Contact inbox</h3>
            {[...oldestFirst339(contact.filter((m) => m.status === "open")),
              ...oldestFirst339(contact.filter((m) => m.status !== "open"))]
              .filter(match).map((m) => (
              <div className={`adm308-card ${item329 === m.id ? "adm329-hit" : ""} ${m.status === "open" ? stripe339("contact", m.createdAt) : ""}`} id={`adm329-contact-${m.id}`} key={m.id}>
                <b>{m.topic || "Contact"}</b> <SB329 status={m.status} />
                {m.status === "open" && <> <AgeChip339 kind="contact" createdAt={m.createdAt} /></>}
                <div className="adm308-muted">{m.email}{m.reference ? ` · ref ${m.reference}` : ""}</div>
                <p style={{ lineHeight: 1.6 }}>{m.message}</p>
                <div className="adm308-acts">
                  {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email) && <a className="btn btn-ghost" href={`mailto:${encodeURIComponent(m.email)}`}>Reply by email</a>}
                  {m.senderUid && m.senderUid !== "guest" && m.status !== "closed" && <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => act("contact.to-ticket", m.id, async () => { await contactToTicket342(m); })}>🎧 Ticket</button>}
                  {(!m.senderUid || m.senderUid === "guest") && <span className="badge amber">Guest — email only / Guest, ইমেইল</span>}
                  {m.status !== "closed" && <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => act("contact.closed", m.id, () => setContactStatus308(m.id, "closed"))}>Mark closed</button>}
                  {m.status === "closed" && <button className="btn btn-ghost" disabled={!!busy}
                    onClick={() => act("contact.open", m.id, () => setContactStatus308(m.id, "open"))}>Reopen</button>}
                </div>
              </div>
            ))}
            <Skeleton329 name="contact inbox" /><QueueFooter329 name="contact inbox" count={contact.length} />
            {tabReady329 && q.trim() && contact.length > 0 && !contact.filter(match).length && <p className="adm308-muted">No contact messages match “{q}”.</p>}
          {tabReady329 && pageMeta329["contact inbox"]?.loaded && !contact.length && <p className="adm308-muted">No contact messages yet.</p>}
          </div>
        </>}

        {tab === "more" && <>
          <div className="panel"><h3>⚖️ Dispute queue</h3>
            {[...oldestFirst339(disputes.filter((d) => d.status === "open")),
              ...oldestFirst339(disputes.filter((d) => d.status !== "open"))]
              .filter(match).map((d) => {
              const o319 = orders.find((x) => x.id === d.orderId);
              const cents319 = o319 ? centsOf250(o319) : 0;
              const proof319 = !!(o319 && (o319.proofLink || o319.proof?.liveLink));
              const reason319 = (disputeReason319[d.id] || "").trim();
              const reasonOk319 = reason319.length >= 3;
              return <div className={`adm308-card ${item329 === d.id ? "adm329-hit" : ""} ${d.status === "open" ? stripe339("dispute", d.createdAt) : ""}`} id={`adm329-dispute-${d.id}`} key={d.id}>
                <b>{d.reason}</b> <SB329 status={d.status} /><ItemLink329 id={d.id} />
                {d.status === "open" && <> <AgeChip339 kind="dispute" createdAt={d.createdAt} /></>}
                <div className="adm308-muted">Promoter: <b>{users.find((x) => x.uid === d.raisedBy)?.name || d.raisedBy.slice(0, 12)}</b>
                  {" "}· Campaign: <b>{o319?.campaignTitle || campOf360(o319?.campaignId)?.title || "—"}</b>
                  {o319 ? <> · Remaining: <b>{money308(Math.max(0, cents319 - (o319.paidCents311 || 0)))}</b></> : null}
                  <br />Order {d.orderId.slice(0, 12)} · {d.detail}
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
                  <div className="adm308-acts">
                    <button className="btn btn-lime" disabled={!!busy || offline329 || !reasonOk319 || !o319 || !proof319 || cents319 - (o319?.paidCents311 || 0) <= 0} // i371 remaining only
                      title={cents319 - (o319?.paidCents311 || 0) <= 0 ? "Release blocked at $0.00 remaining — close without release / $0 ছাড়া যাবে না" : !proof319 ? "No proof submitted — release is blocked / প্রমাণ নেই — টাকা ছাড়া বন্ধ" : undefined}
                      onClick={() => { if (!confirm309(`Release remaining ${money308(Math.max(0, cents319 - (o319?.paidCents311 || 0)))} to the promoter?\nReason: ${reason319}`)) return; act("dispute.release-promoter", d.id,
                      () => resolveDispute308(d.id, d.orderId, true, { reason319, confirmedAmountCents319: cents319 }),
                      { uid: d.raisedBy, icon: "⚖️", text: `Your dispute was resolved and ${money308(Math.max(0, cents319 - (o319?.paidCents311 || 0)))} was released to your balance. Reason: ${reason319}`, href: "/dashboard/payment" },
                      `${money308(cents319)} · ${reason319}`); }}>
                      Release {money308(cents319)} to promoter</button>
                  </div>
                  {!proof319 && o319 && <p className="adm308-muted" style={{ marginTop: 6 }}>Release is blocked: no proof submitted on this order. / টাকা ছাড়া বন্ধ আছে: এই অর্ডারে প্রমাণ জমা হয়নি।</p>}
                  {o319 && cents319 <= 0 && <p className="adm308-muted" style={{ marginTop: 6 }}>⛔ Release blocked: amount is $0.00 — close without release instead. / টাকা $0 — release ছাড়া close করুন।</p>}
                  <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px dashed var(--line,#ddd)" }}>
                    <p className="adm308-muted" style={{ margin: "0 0 8px" }}>⚠️ Danger zone / বিপদ এলাকা</p>
                    <button className="btn adm329-danger" style={{ marginTop: 12 }} disabled={!!busy || offline329 || !reasonOk319 || !o319}
                      onClick={() => { if (!confirm309(`Close this dispute WITHOUT releasing ${money308(cents319)}? The order will be cancelled.\nReason: ${reason319}`)) return; act("dispute.close-no-release", d.id,
                      () => resolveDispute308(d.id, d.orderId, false, { reason319, confirmedAmountCents319: cents319 }),
                      { uid: d.raisedBy, icon: "⚖️", text: `Your dispute was closed without release (${money308(cents319)} not released). Reason: ${reason319} Contact support if you think this is a mistake.`, href: "/dashboard/support" },
                      `${money308(cents319)} · ${reason319}`); }}>⚠️ Close without release {money308(cents319)}</button>
                  </div>
                </>}
              </div>;
            })}
            <Skeleton329 name="disputes" /><QueueFooter329 name="disputes" count={disputes.length} />
            {tabReady329 && q.trim() && disputes.length > 0 && !disputes.filter(match).length && <p className="adm308-muted">No disputes match “{q}”.</p>}
          {tabReady329 && pageMeta329.disputes?.loaded && !disputes.length && <p className="adm308-muted">No disputes.</p>}
          </div>
          <div className="panel"><h3>🚩 Guest reports queue</h3>
            {[...oldestFirst339(reports.filter((r) => ["open", "under-review"].includes(r.status))),
              ...oldestFirst339(reports.filter((r) => !["open", "under-review"].includes(r.status)))]
              .filter(match).map((r) => (
              <div className={`adm308-card ${item329 === r.id ? "adm329-hit" : ""} ${["open", "under-review"].includes(r.status) ? stripe339("report", r.createdAt) : ""}`} id={`adm329-report-${r.id}`} key={r.id}>
                <b>{r.reason}</b> <SB329 status={r.status} />
                {["open", "under-review"].includes(r.status) && <> <AgeChip339 kind="report" createdAt={r.createdAt} /></>}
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
            <Skeleton329 name="reports" /><QueueFooter329 name="reports" count={reports.length} />
            {tabReady329 && q.trim() && reports.length > 0 && !reports.filter(match).length && <p className="adm308-muted">No reports match “{q}”.</p>}
          {tabReady329 && pageMeta329.reports?.loaded && !reports.length && <p className="adm308-muted">No guest reports yet.</p>}
          </div>
          <details className="panel" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open
              ) // i371 lazy panel reloads fresh on every open
              loadQueue329("reviews", "reviews", fetchAdminReviews308, setReviews, (r) => r.id); }}>
            <summary style={{ fontWeight: 800, cursor: "pointer", minHeight: 48 }}>
              ⭐ Reviews moderation</summary>
            {reviews.filter(match).map((r) => (
              <div className={`adm308-card ${item329 === r.id ? "adm329-hit" : ""}`} id={`adm329-review-${r.id}`} key={r.id}>
                <b>{"★".repeat(Math.max(1, Math.min(5, r.stars)))}</b> {r.name}
                <div className="adm308-muted">@{r.creatorUsername} · {r.when}<br />{r.text}</div>
                <div className="adm308-acts">
                  <button className="btn adm329-danger" disabled={!!busy}
                    onClick={() => { if (confirm309("Delete this review permanently?")) act("review.delete", r.id, () => deleteReview308(r.id)); }}>🗑 Delete review</button>
                </div>
              </div>
            ))}
            <Skeleton329 name="reviews" /><QueueFooter329 name="reviews" count={reviews.length} />
            {tabReady329 && q.trim() && reviews.length > 0 && !reviews.filter(match).length && <p className="adm308-muted">No reviews match “{q}”.</p>}
          {pageMeta329.reviews?.loaded && !reviews.length && <p className="adm308-muted">No reviews yet.</p>}
          </details>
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
            {pageMeta329.promoters?.hasMore && <p className="adm308-muted">
              ⚠️ Loaded promoters only. / শুধু লোড করা প্রমোটার।</p>}
            <div className="adm308-acts">
              <button className="btn btn-purple" disabled={!!busy || !notifTo || !notifText.trim()}
                onClick={() => act("notification.manual", notifTo, async () => {
                  await createNotification308(notifTo, "🔔", notifText, "/dashboard",
                    `manual-${Date.now().toString(36)}-${++notifNonceRef311.current}`); // i311 repeatable = nonce key
                  setNotifText("");
                })}>Send notification</button>
            </div>
          </div>
          <div className="panel adm324-danger"><h3>⛔ Danger zone — kill switch / জরুরি বন্ধ</h3>
            {([["applies", "New applications / নতুন আবেদন", "Promoters cannot apply to campaigns"],
               ["withdraws", "Withdraw requests / উত্তোলন রিকোয়েস্ট", "Promoters cannot request a payout"],
               ["payouts", "Record payouts / পেআউট রেকর্ড", "You cannot record a payment"]] as const).map(([k, label, desc]) => (
              <div className="adm324-killrow" key={k}>
                <div><b>{label}</b> <span className={kill324[k] ? "badge red" : "badge green"}>
                  {kill324[k] ? "⛔ PAUSED / বন্ধ" : "✔ Open / চালু"}</span>
                  <div className="adm308-muted">{desc}</div></div>
                <button className={kill324[k] ? "btn btn-lime" : "btn btn-ghost"} disabled={!!busy}
                  aria-pressed={kill324[k]}
                  onClick={() => { const next324 = { ...kill324, [k]: !kill324[k] };
                    if (!kill324[k] && !confirm309(`PAUSE ${label}? This takes effect immediately.`)) return;
                    act(`kill.${k}.${next324[k] ? "pause" : "open"}324`, "siteConfig",
                      async () => { await saveKillSwitch324(next324); setKill324(next324); }); }}>
                  {kill324[k] ? "✔ Reopen / আবার চালু" : "⛔ Pause / বন্ধ করুন"}</button>
              </div>))}
          </div>
          <div className="panel"><h3>📣 Announcement banner</h3>
            <input className="input" placeholder="Banner text…" aria-label="Announcement text"
              value={ann.text} onChange={(e) => setAnn({ ...ann, text: e.target.value })} />
            <div className="adm308-form" style={{ marginTop: 8 }}>
              <label>Expiry (Asia/Dhaka)<input className="input" type="date" min={todayDhaka314()} value={ann.expiresAt342 || ""} onChange={(e) => setAnn({ ...ann, expiresAt342: e.target.value })} /></label>
              <label>Target<select className="input" value={ann.target342 || "all"} onChange={(e) => setAnn({ ...ann, target342: e.target.value })}>
                <option value="all">All</option><option value="promoters">Promoters</option><option value="verified">Verified</option></select></label>
            </div>
            {ann.text.trim() && <div className="adm308-card" style={{ marginTop: 8 }}>📣 {ann.text.trim()}</div>}
            <div className="adm308-acts">
              <button className="btn btn-purple" disabled={!!busy || !ann.text.trim() || (!!ann.expiresAt342 && ann.expiresAt342 < todayDhaka314())}
                title={ann.expiresAt342 && ann.expiresAt342 < todayDhaka314() ? ERR309["announcement-expiry-past368"] : undefined}
                onClick={() => act("announcement.on", "siteConfig", async () => {
                const v = { on: true, text: ann.text.trim().slice(0, 300), expiresAt342: ann.expiresAt342 || "", target342: ann.target342 || "all" };
                await saveAnnouncement(true, v.text, v); // i309 remote first; local only after success
                setAnn(v); try { localStorage.setItem("bhuiyan-announcement", JSON.stringify(v)); } catch {}
              })}>Turn on</button>
              <button className="btn btn-ghost" disabled={!!busy || !ann.on} onClick={() => act("announcement.off", "siteConfig", async () => {
                const v = { ...ann, on: false };
                await saveAnnouncement(false, v.text, v);
                setAnn(v); try { localStorage.setItem("bhuiyan-announcement", JSON.stringify(v)); } catch {}
              })}>Turn off</button>
            </div>
            {!!ann.expiresAt342 && ann.expiresAt342 < todayDhaka314() &&
              <p className="adm324-warn" role="alert">⛔ {ERR309["announcement-expiry-past368"]}</p>}
            <p className="adm308-muted">Status: <b>{ann.on ? "ON" : "OFF"}</b>{ann.text ? ` · “${ann.text}”` : ""}
              {" "}· Target: {ann.target342 || "all"} · Expiry: {ann.expiresAt342 || "—"}</p>
          </div>
          <details className="panel" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open
              ) // i371 lazy panel reloads fresh on every open
              loadQueue329("audit log", "audit log", fetchAuditLogs, setAudit, (x) => x.id); }}>
            <summary style={{ fontWeight: 800, cursor: "pointer", minHeight: 48 }}>
              🧾 Admin audit log</summary>
            {(() => { const rows369 = audit.filter((e) => (auditFilter342 === "all" || e.action.includes(auditFilter342))
                && (!q.trim() || (e.action + " " + e.target + " " + (e.detail || "") + " " + e.actor)
                  .toLowerCase().includes(q.trim().toLowerCase()))); // i369 filter AND search, CSV = shown rows
              return <div className="adm308-acts">
              {["all", "payout", "campaign", "application", "order", "promoter", "verify", "dispute",
                "ticket", "contact", "report", "review", "notification", "kill", "announcement",
                "backup", "deletion", "bulk"].map((f) =>
              <button key={f} className="btn btn-ghost" aria-pressed={auditFilter342 === f} onClick={() => setAuditFilter342(f)}>{f}</button>)}
              <button className="btn btn-ghost" disabled={!rows369.length} onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([auditCsv368(rows369)], { type: "text/csv;charset=utf-8" })); // i369 header+escaping
                a.download = `iftopia-audit-${auditFilter342}.csv`; a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 4000); }}>⬇ CSV ({rows369.length})</button>
              <span className="adm308-muted">{rows369.length} of {audit.length} loaded{pageMeta329["audit log"]?.hasMore ? " (truncated — Load more)" : ""}</span>
              </div>; })()}
            {audit.filter((e) => (auditFilter342 === "all" || e.action.includes(auditFilter342)) && (!q.trim() || (e.action + " " + e.target + " " + (e.detail || "")).toLowerCase().includes(q.trim().toLowerCase()))).map((e) => ( // i356 filter AND search
              <div className={`adm308-card ${item329 === e.id ? "adm329-hit" : ""}`} id={`adm329-audit-${e.id}`} key={e.id}>
                <b>{e.action}</b> · {e.target}{e.detail ? ` · ${e.detail}` : ""}
                <div className="adm308-muted">{e.actor} · {e.when ? new Date(e.when).toLocaleString("en-GB") : ""}</div>
              </div>
            ))}
            <Skeleton329 name="audit log" /><QueueFooter329 name="audit log" count={audit.length} />
            {pageMeta329["audit log"]?.loaded && !audit.length && <p className="adm308-muted">No admin actions recorded yet.</p>}
          </details>
          <div className="panel"><h3>💾 Backup · Reconciliation</h3>
            {backupMsg368 && <p className="adm324-warn" role="status">{backupMsg368}</p>}
            <div className="adm308-muted">{(() => { const r = reconcile343(payouts, orders);
              const full356 = money345?.payoutPaid != null && money345?.ordersPaid != null;
              const payLoaded369 = !!pageMeta329.payouts?.loaded, ordLoaded369 = !!pageMeta329.orders?.loaded;
              return <>{full356
                ? <>All payouts paid {money308(money345!.payoutPaid!)} · orders paid {money308(money345!.ordersPaid!)} · drift <b>{money308(money345!.payoutPaid! - money345!.ordersPaid!)}</b><br /></>
                : <>⚠️ Full totals unknown (aggregate unavailable) — “—” is unknown, not $0. Refresh. / পূর্ণ হিসাব অজানা — $0 নয়।<br /></>}
                {payLoaded369
                  ? <>Loaded payouts ({payouts.length}{pageMeta329.payouts?.total != null ? `/${pageMeta329.payouts.total}` : ""}{pageMeta329.payouts?.hasMore ? ", truncated" : ""}) gross {money308(r.gross)} · paid {money308(r.paid)} · held {money308(r.held)}</>
                  : <>Loaded payouts: — not loaded yet (open Payouts tab) / এখনো লোড হয়নি</>}
                {" · "}
                {ordLoaded369
                  ? <>loaded orders ({orders.length}{pageMeta329.orders?.total != null ? `/${pageMeta329.orders.total}` : ""}{pageMeta329.orders?.hasMore ? ", truncated" : ""}) paid {money308(r.orderPaid)}{payLoaded369 ? <> · loaded drift {money308(r.drift)}</> : null}</>
                  : <>loaded orders: — not loaded yet (open Orders tab) / এখনো লোড হয়নি</>}
              </>; })()}</div>
            <div className="adm308-acts">
              <button className="btn btn-purple" disabled={!!busy} onClick={() => act("admin.backup", "backup", async () => {
                const b = await exportAdminBackup343();
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([JSON.stringify(b, null, 1)], { type: "application/json" }));
                a.download = `iftopia-backup-${b.at.slice(0, 10)}.json`; a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 4000);
                // i368 inline truth stays on screen (toast is a no-op)
                setBackupMsg368(`💾 ${Object.entries(b.counts).map(([k, v]) => `${k} ${v}`).join(" · ")}`
                  + (b.truncated.length ? ` · ⚠️ Truncated at 500 / ৫০০-তে কাটা: ${b.truncated.join(", ")}` : "")
                  + (b.failed.length ? ` · ⛔ Failed / ব্যর্থ: ${b.failed.join(", ")}` : ""));
              })}>💾 Backup JSON</button>
            </div>
          </div>
        </>}
        {paySheet322 && <div className="adm322-ovl" role="dialog" aria-modal="true"
            aria-label="Record payout payment with receipt"
            onClick={(e) => { if (e.target === e.currentTarget && !busy) setPaySheet322(null); }}>
          <div className="adm322-sheet">
            <h3>🧾 Record payment / পেমেন্ট রেকর্ড</h3>
            <p className="adm308-muted">{paySheet322.method} · {paySheet322.holderName || "—"} · Request {money308(centsOf250(paySheet322))}
              {payoutPaidCents322(paySheet322) > 0 && <> · Paid so far {money308(payoutPaidCents322(paySheet322))} · <b>Remaining {money308(payoutRemainingCents322(paySheet322))}</b></>}
              <br /></p>
            <div className="adm322-copy">
              <code>{groupAccount322(paySheet322.account)}</code>
              <button type="button" className="btn btn-ghost" aria-label={`Copy ${paySheet322.method} account number`}
                onClick={async () => { try { await navigator.clipboard.writeText(paySheet322.account.replace(/\s+/g, "")); setResult362({ ok: true, text: "Account copied ✔ / অ্যাকাউন্ট কপি হয়েছে" }); }
                  catch { setResult362({ ok: false, text: "Copy failed — long-press the number / কপি হয়নি — নম্বরে চেপে ধরুন" }); } }}>📋 Copy</button>
            </div>
            <div className="adm322-grid">
              <label>USD amount sent / পাঠানো USD
                <input inputMode="decimal" type="number" min="0" step="0.01" value={payForm322.usd}
                  aria-label="USD amount sent"
                  onChange={(e) => { const usd = e.target.value;
                    setPayForm322((f) => ({ ...f, usd,
                      bdt: f.bdtTouched ? f.bdt : (fxNum322 > 0 && Number(usd) > 0 ? (Number(usd) * fxNum322).toFixed(2) : f.bdt) })); }} />
                <span className="adm308-muted">Remaining {money308(payoutRemainingCents322(paySheet322))} — less = partial payment / কম হলে আংশিক পেমেন্ট</span>
              </label>
              <label>FX rate ৳ per $1 / FX রেট
                <input inputMode="decimal" type="number" min="0" step="0.01" value={payForm322.fx}
                  aria-label="FX rate taka per dollar" placeholder="Rate you actually got / আসল রেট"
                  onChange={(e) => { const fx = e.target.value;
                    setPayForm322((f) => ({ ...f, fx,
                      bdt: f.bdtTouched ? f.bdt : (Number(fx) > 0 && Number(f.usd) > 0 ? (Number(f.usd) * Number(fx)).toFixed(2) : f.bdt) })); }} />
              </label>
              <label>BDT amount sent / পাঠানো টাকা (৳)
                <input inputMode="decimal" type="number" min="0" step="0.01" value={payForm322.bdt}
                  aria-label="BDT amount sent"
                  onChange={(e) => setPayForm322((f) => ({ ...f, bdt: e.target.value, bdtTouched: true }))} />
                {bdtPaisa322 > 0 && <span className="adm322-echo">{bdtEcho322(bdtPaisa322)}
                  {payCents322 > 0 && <> · implied FX {(bdtPaisa322 / payCents322).toFixed(2)} ৳/$</>}</span>}
                {!payForm322.bdtTouched && bdtPaisa322 > 0 && <span className="adm308-muted"></span>}
              </label>
              <label>TrxID / লেনদেন আইডি
                <input type="text" autoCapitalize="characters" autoCorrect="off" value={payForm322.trx}
                  aria-label="Transaction ID" placeholder={paySheet322.method === "Binance" ? "Tx hash / order ID" : "e.g. from SMS / app history"}
                  onChange={(e) => setPayForm322((f) => ({ ...f, trx: e.target.value }))} />
                {payForm322.trx.trim().length >= 8 && trxWarn322(paySheet322.method, payForm322.trx) &&
                  <span className="adm322-warn">⚠️ Format looks unusual for {paySheet322.method} ({paySheet322.method === "Binance" ? "free-text, min 8" : "8–12 letters/numbers"}) — double-check, you can still save. / ফরম্যাট অস্বাভাবিক — যাচাই করুন, তবু সেভ করা যাবে।</span>}
              </label>
              <label>Paid date &amp; time / পেমেন্টের সময়
                <input type="datetime-local" value={payForm322.paidAt} aria-label="Paid date and time"
                  onChange={(e) => setPayForm322((f) => ({ ...f, paidAt: e.target.value }))} />
              </label>
              <label>Re-enter last 3 of account / অ্যাকাউন্টের শেষ ৩ ডিজিট
                <input type="text" inputMode="text" maxLength={3} value={payForm322.last3}
                  aria-label="Re-enter last 3 characters of account"
                  onChange={(e) => setPayForm322((f) => ({ ...f, last3: e.target.value }))} />
              </label>
            </div>
            {offline329 && <div className="adm329-offline" role="alert" style={{ marginTop: 12 }}>
              📴 Offline — saving this receipt is locked. / অফলাইন — রসিদ সেভ বন্ধ আছে।</div>}
            {kill324.payouts && <div className="adm308-err" role="alert" style={{ marginTop: 12 }}>
              ⛔ Kill switch: payouts are paused. Reopen in More → Danger zone first. / পেআউট বন্ধ আছে — আগে More → Danger zone থেকে চালু করুন।</div>}
            {coolingOf324(paySheet322.ownerUid).cooling && <div className="adm324-warn" role="alert">
              🧊 <b>Wallet changed {ageText324(coolingOf324(paySheet322.ownerUid).ageMs)} — 48h cooling.</b>
              Payment is blocked unless you override with a written reason (audited). / ওয়ালেট সম্প্রতি বদলেছে — কারণ লিখে override না করলে পেমেন্ট বন্ধ।
              <label style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10, fontWeight: 700 }}>
                Override reason (required, audited) / Override-এর কারণ (বাধ্যতামূলক, audit হবে)
                <input className="input" value={payForm322.override324} aria-label="Wallet cooling override reason"
                  placeholder="e.g. promoter confirmed on call / ফোনে নিশ্চিত করেছেন"
                  onChange={(e) => setPayForm322((f) => ({ ...f, override324: e.target.value }))} />
              </label></div>}
            <label className="adm322-check">
              <input type="checkbox" checked={payForm322.nameMatch}
                onChange={(e) => setPayForm322((f) => ({ ...f, nameMatch: e.target.checked }))} />
              <span>{paySheet322.method === "Binance"
                ? "UID / email matched in the Binance app before sending / পাঠানোর আগে Binance অ্যাপে UID/ইমেইল মিলিয়েছি"
                : `Holder name matched in the ${paySheet322.method} app before sending / পাঠানোর আগে ${paySheet322.method} অ্যাপে নাম মিলিয়েছি`}</span>
            </label>
            {sheetErrs322.length > 0 && (payForm322.trx.trim() !== "" || payForm322.fx !== "" || payForm322.last3 !== "") &&
              <p className="adm322-warn" role="alert">{errText309(new Error(sheetErrs322[0]))}</p>}
            <div className="adm322-acts">
              <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => setPaySheet322(null)}>Cancel / বাতিল</button>
              <button type="button" className="btn btn-lime" disabled={!!busy || sheetErrs322.length > 0} onClick={submitPaySheet322}>
                ✔ {payCents322 === payoutRemainingCents322(paySheet322)
                  ? `Save receipt · Mark paid ${money308(payCents322)}`
                  : `Save receipt · Partial ${money308(payCents322)} of ${money308(payoutRemainingCents322(paySheet322))}`}</button>
            </div>
          </div>
        </div>}
      </div>
    </DashShell>
  );
}
