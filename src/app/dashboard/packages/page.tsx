"use client";
// Iteration 77 My Packages — separate sidebar page (Ajgubi pattern):
// profile-gate empty state + package cards, price $ per million views.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
import { Empty74 } from "@/components/ajgubi74";
const PACKS = [
  { name: "Starter Logo Pack", price: 120, views: "1M views", plat: "Facebook · TikTok" },
  { name: "Growth Logo Pack", price: 300, views: "3M views", plat: "Facebook · TikTok · YouTube" },
  { name: "Scale Logo Pack", price: 900, views: "10M views", plat: "Facebook · TikTok · YouTube" },
];
export default function P() {
  const { t } = useLang(); const [done, setDone] = useState(false);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("bhuiyan-profile") || "{}"); setDone(!!(d.bio && (d.facebook || d.tiktok || d.youtube))); } catch {} }, []);
  return (
    <DashShell title={t("myPackages")} sub={t("packagesSub77")}>
      {!done && <Empty74 icon="box" title={t("completeProfileFirst77")} sub={t("completeProfileSub77")} cta={t("completeProfile77")} href="/dashboard/profile" />}
      <div className="grid74" style={{ marginTop: 24 }}>
        {PACKS.map((p) => (
          <section className="card74 pack77" key={p.name}>
            <span className="app76-tile"><LineIcon name="box" size={26} /></span>
            <h3 style={{ margin: "14px 0 4px", fontSize: 19 }}>{p.name}</h3>
            <p style={{ color: "var(--gray)", margin: "0 0 12px" }}>{p.plat}</p>
            <p className="pack77-price">${p.price.toLocaleString("en-US")} <small>/ {p.views}</small></p>
            <span className="badge gray">{t("pendingReview76")}</span>
          </section>))}
      </div>
    </DashShell>
  );
}
