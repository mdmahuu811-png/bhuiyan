"use client";
// i332 Batch1 (owner one-by-one): My Work + My Work merged
// into My Work. Applications|Orders segmented tabs inside, each view
// keeps its own sub-tabs (?atab= / ?otab=, no ?tab= collision),
// selected application deduped against its order, order detail route
// unchanged. Payment merge + instruction removal are later batches.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { SegTabs74 } from "@/components/ajgubi74";
import { ApplicationsView332 } from "@/components/applications332";
import { OrdersView332 } from "@/components/orders332";

export default function P() {
  const { t } = useLang();
  const [view332, setView332] = useState<"applications" | "orders">(() => { // i397 deep link opens right tab first frame
    try { const sp = new URLSearchParams(window.location.search);
      if (sp.get("view") === "orders" || sp.get("q") || sp.get("otab")) return "orders";
    } catch {} return "applications"; });
  useEffect(() => {
    const read332 = () => {
      const sp = new URLSearchParams(window.location.search);
      const v = sp.get("view");
      if (v === "orders" || v === "applications") setView332(v);
      else if (sp.get("q") || sp.get("otab")) setView332("orders"); // old order deep links
      else if (sp.get("atab")) setView332("applications");
    };
    read332();
    window.addEventListener("popstate", read332);
    return () => window.removeEventListener("popstate", read332);
  }, []);
  const open332 = (id: string) => {
    if (id !== "applications" && id !== "orders") return;
    setView332(id);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("view", id);
      window.history.pushState(null, "", u);
    } catch {}
  };
  return (
    <DashShell title="" sub="">
      {/* i356 duplicate top heading removed */}
      <div className="tabs74 apps128-tabs">
        <SegTabs74 label={t("myWork332")} value={view332} onChange={open332} tabs={[
          { id: "applications", label: t("myApplications"), icon: "briefcase" },
          { id: "orders", label: t("myOrders"), icon: "bag" },
        ]} />
      </div>
      {view332 === "applications"
        ? <ApplicationsView332 embedded332 />
        : <OrdersView332 embedded332 />}
    </DashShell>
  );
}
