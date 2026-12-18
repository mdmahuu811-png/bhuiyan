"use client";
// i333 Batch2 (owner one-by-one): Earnings + Payment Overview merged into
// Payment (owner lock name Payment, not Money). Overview|Methods
// segmented tabs inside; Overview owns balance + payout history +
// payout modal (idempotency state untouched), Methods owns payout
// destinations (masked, hide/show). Duplicate balance/history and
// cross-links removed. Instruction removal is a later batch.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { SegTabs74 } from "@/components/ajgubi74";
import { EarningsView333 } from "@/components/earnings333";
import { WalletView333 } from "@/components/wallet333";

export default function P() {
  const { t } = useLang();
  const [view333, setView333] = useState<"overview" | "methods">(() => { // i397 ?view=methods first frame, no Overview flash
    try { const sp = new URLSearchParams(window.location.search);
      if (sp.get("payout") !== "1" && (sp.get("view") === "methods" || window.location.hash === "#methods")) return "methods";
    } catch {} return "overview"; });
  useEffect(() => {
    const read333 = () => {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("payout") === "1") setView333("overview"); // payout deep link opens modal in Overview
      else if (sp.get("view") === "methods" || window.location.hash === "#methods") setView333("methods");
      else setView333("overview");
    };
    read333();
    window.addEventListener("popstate", read333);
    return () => window.removeEventListener("popstate", read333);
  }, []);
  const open333 = (id: string) => {
    if (id !== "overview" && id !== "methods") return;
    setView333(id);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("view", id);
      u.searchParams.delete("payout");
      window.history.pushState(null, "", u);
    } catch {}
  };
  return (
    <DashShell title="" sub="">
      {/* i356 duplicate top heading removed */}
      <div className="tabs74 apps128-tabs">
        <SegTabs74 label={t("payment333")} value={view333} onChange={open333} tabs={[
          { id: "overview", label: t("overview333"), icon: "chart" },
          { id: "methods", label: t("methods333"), icon: "wallet" },
        ]} />
      </div>
      {view333 === "overview"
        ? <EarningsView333 embedded333 />
        : <WalletView333 embedded333 />}
    </DashShell>
  );
}
