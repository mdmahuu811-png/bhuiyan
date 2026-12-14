"use client";
// Iteration 77 Portfolio — own sidebar page (Ajgubi pattern): plan bar,
// amber notice, Add Work Sample modal, folder empty state.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { PortfolioEditor } from "@/components/showcase";
import { normalisePortfolio } from "@/lib/showcase";
import { LineIcon } from "@/components/line-icon";
import { PortfolioAddModal76 } from "@/components/inner76";
export default function P() {
  const { t } = useLang();
  const [items, setItems] = useState<ReturnType<typeof normalisePortfolio>>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("bhuiyan-profile") || "{}"); setItems(normalisePortfolio(d.portfolio)); } catch {} }, []);
  function change(next: ReturnType<typeof normalisePortfolio>) {
    setItems(next);
    try { const d = JSON.parse(localStorage.getItem("bhuiyan-profile") || "{}"); d.portfolio = next; localStorage.setItem("bhuiyan-profile", JSON.stringify(d)); } catch {}
  }
  return (
    <DashShell title={t("portfolio77")} sub={t("portfolioSub77")}>
      <div className="planbar74"><LineIcon name="sparkles" size={17} />{t("planBar74")} · {items.length}/3</div>
      <div className="notice74"><LineIcon name="help" size={18} />{t("portfolioNotice74")}</div>
      <p style={{ textAlign: "right", margin: "18px 0" }}>
        <button type="button" className="btn btn-purple btn74" onClick={() => setOpen(true)}>
          <LineIcon name="upload" size={17} />{t("addWork76")}</button></p>
      <section className="card74">
        <PortfolioEditor items={items} onChange={change} />
      </section>
      <PortfolioAddModal76 open={open} onClose={() => setOpen(false)} onAdd={(item) => change([...items, item].slice(0, 3))} />
    </DashShell>
  );
}
