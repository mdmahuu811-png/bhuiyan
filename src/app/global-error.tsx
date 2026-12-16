"use client";
// i212: root-layout crashes showed Next's default dead page
// ("Application error: a client-side exception has occurred") on
// logged-out /dashboard/iftopia. This boundary always offers a way
// out: one automatic stale-chunk reload, then Retry / Log in / Home.
import { useEffect } from "react";

export default function GlobalError212({ error }: { error: Error; reset: () => void }) {
  useEffect(() => {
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
    <html lang="en"><body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: 48, textAlign: "center", color: "#111827" }}>
      <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
      <p style={{ color: "#475569", lineHeight: 1.6 }}>This page hit a problem. Your account and data are safe.</p>
      <p>
        <button type="button" onClick={() => { try { sessionStorage.removeItem("bhuiyan-chunk-reload142"); } catch { /* ignore */ } window.location.reload(); }}
          style={{ background: "#6d28d9", color: "#fff", border: 0, borderRadius: 12, padding: "12px 22px", fontWeight: 700, cursor: "pointer", marginRight: 10 }}>Retry</button>
        <a href="/login?next=%2Fdashboard%2Fiftopia" style={{ color: "#6d28d9", fontWeight: 700, marginRight: 10 }}>Log in</a>
        <a href="/" style={{ color: "#6d28d9", fontWeight: 700 }}>Home</a>
      </p>
    </body></html>
  );
}
