"use client";
// Iteration 142: stale-chunk errors after a deploy auto-recover once
// (clear caches + hard reload) instead of showing Something went
// wrong on first load; other errors keep the manual Retry.
import { useEffect } from "react";
import Link from "next/link";
export default function Error({ error }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error("[bhuiyan143]", error?.name, error?.message);
    const msg = `${error?.name || ""} ${error?.message || ""}`;
    if (!/chunk|loading.*failed|failed to fetch|dynamically imported/i.test(msg)) return;
    try {
      if (sessionStorage.getItem("bhuiyan-chunk-reload142")) return;
      sessionStorage.setItem("bhuiyan-chunk-reload142", "1");
    } catch { return; }
    (async () => {
      try { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch { /* ignore */ }
      window.location.reload();
    })();
  }, [error]);
  return (
    <div className="wrap empty" style={{ padding: 60 }}>
      <h1>Something went wrong</h1>
      <p>This page hit a problem. Your account and data are safe — retry, or go back to Overview.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-purple" onClick={() => { try { sessionStorage.removeItem("bhuiyan-chunk-reload142"); } catch { /* ignore */ } window.location.reload(); }}>Retry</button>
        <Link className="btn btn-ghost" href="/dashboard/campaigns">Browse campaigns</Link>
      </div>
    </div>
  );
}
