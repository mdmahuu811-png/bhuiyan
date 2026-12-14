"use client";
// Iteration 77 My Orders — separate sidebar page (Ajgubi pattern):
// icon-tile header, count tabs Active/Pending Payment/Completed/
// Cancelled, dashed empty, proof submit. Own status only, $ amounts.
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { demoOrders } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders, updateOrder, type OrderDoc } from "@/lib/store";
import { toast } from "@/components/widgets";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, IconHead74 } from "@/components/ajgubi74";
type Work = { id: string; title: string; status: string; amount: number; due: string };
const bucket = (s: string) =>
  /cancel/i.test(s) ? "cancelled" : /paid|complete/i.test(s) ? "completed" :
  /approved|pending payment/i.test(s) ? "pendingpay" : "active";
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [real, setReal] = useState<OrderDoc[] | null>(null);
  const [tab, setTab] = useState("active");
  const [links, setLinks] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<string[]>([]);
  useEffect(() => { if (user) fetchMyOrders(user.uid).then(setReal); }, [user]);
  const live = !!user;
  const work: Work[] = live
    ? (real ?? []).map((o) => ({ id: o.id, title: o.title, status: o.status, amount: o.amount, due: o.deliveryDate || "" }))
    : demoOrders.map((o) => ({ id: o.id, title: o.title, status: sent.includes(o.id) ? "proof_submitted" : o.status, amount: o.amount, due: o.due }));
  const shown = work.filter((x) => bucket(x.status) === tab);
  const count = (b: string) => work.filter((x) => bucket(x.status) === b).length;
  return (
    <DashShell title={t("myOrders")} sub={t("ordersSub77")}>
      <IconHead74 icon="bag" title={t("myOrders")} sub={t("ordersSub77")} />
      <div className="tabs74"><SegTabs74 label={t("myOrders")} value={tab} onChange={setTab} tabs={[
        { id: "active", label: t("active74"), icon: "bag", count: count("active") },
        { id: "pendingpay", label: t("pendingPayment77"), icon: "clock", count: count("pendingpay") },
        { id: "completed", label: t("completed74"), icon: "check", count: count("completed") },
        { id: "cancelled", label: t("cancelled77"), icon: "x", count: count("cancelled") },
      ]} /></div>
      {shown.length ? <section className="card74">
        {shown.map((x) => (
          <div className="row74" key={x.id}>
            <span style={{ flex: 1, minWidth: 220 }}><b>{x.title}</b><br />
              <small style={{ color: "var(--gray)" }}>{x.id.slice(0, 8)}{x.due ? ` · ${x.due}` : ""}{live ? "" : " (demo)"}</small></span>
            <b>${x.amount.toLocaleString("en-US")}</b>
            <span className={badgeCls(x.status)}>{x.status}</span>
            {bucket(x.status) === "active" && (
              <span className="filter74" style={{ width: "100%" }}>
                <span className="search74"><LineIcon name="send" size={17} />
                  <input value={links[x.id] || ""} onChange={(e) => setLinks({ ...links, [x.id]: e.target.value })} placeholder={t("proofLink74")} aria-label={t("proofLink74")} /></span>
                <button type="button" className="btn btn-purple btn74" disabled={sent.includes(x.id)} onClick={async () => {
                  const link = (links[x.id] || "").trim();
                  if (!/^https?:\/\/\S+\.\S+/.test(link)) { toast(t("proofLink74")); return; }
                  if (live) {
                    try { await updateOrder(x.id, { proofLink: link, status: "proof_submitted" }); }
                    catch { toast(t("loadErr83")); return; }
                    setReal((rows) => (rows ?? []).map((o) => o.id === x.id ? { ...o, proofLink: link, status: "proof_submitted" } : o));
                  }
                  setSent([...sent, x.id]); toast(t("proofSent74"));
                }}><LineIcon name="upload" size={17} />{sent.includes(x.id) ? t("proofPending74") : t("submitProof74")}</button>
              </span>)}
          </div>))}
      </section> : <Empty74 icon="bag" title={t("noOrders77")} sub={t("noOrdersSub77")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />}
    </DashShell>
  );
}
