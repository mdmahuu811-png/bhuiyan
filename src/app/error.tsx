"use client";
// Iteration 83: error boundary — a page crash shows retry, never a
// blank client-side exception screen.
import Link from "next/link";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap empty" style={{ padding: 60 }}>
      <h1>Something went wrong</h1>
      <p>This page hit a problem. Your account and data are safe — retry, or go back to Overview.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-purple" onClick={reset}>Retry</button>
        <Link className="btn btn-ghost" href="/dashboard/campaigns">Browse campaigns</Link>
      </div>
    </div>
  );
}
