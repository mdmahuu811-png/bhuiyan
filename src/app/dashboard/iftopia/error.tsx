"use client";
// i401m chat never white-blank: segment boundary + stale-chunk recovery.
import { useEffect } from "react";
import Link from "next/link";
export default function ChatError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    const msg = `${error?.name || ""} ${error?.message || ""}`;
    if (!/chunk|loading.*failed|failed to fetch|dynamically imported/i.test(msg)) return;
    try {
      if (sessionStorage.getItem("bhuiyan-chat-chunk401")) return;
      sessionStorage.setItem("bhuiyan-chat-chunk401", "1");
    } catch { return; }
    (async () => {
      try { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch {}
      window.location.reload();
    })();
  }, [error]);
  return (
    <div className="wrap empty" style={{ padding: "32px 20px", textAlign: "center" }} role="alert">
      <h1>Iftopia AI hit a problem</h1>
      <p>Your chats on this device are safe. Retry, or browse campaigns.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-purple" style={{ minHeight: 44 }} onClick={() => { try { sessionStorage.removeItem("bhuiyan-chat-chunk401"); } catch {} reset(); }}>Retry chat</button>
        <Link className="btn btn-ghost" style={{ minHeight: 44 }} href="/dashboard/campaigns">Browse campaigns</Link>
      </div>
    </div>
  );
}
