"use client"; import { useEffect, useState } from "react";
// i278 rounds446-450: self-test scope is exactly three guest reads from
// this browser, stamped with when it ran. OK here never proves backend,
// payment, payout, slot or private-data behaviour.
export function HealthCheck() {
  const [h, setH] = useState<null | { campaigns: boolean; promoters: boolean; announcement: boolean }>(null);
  const [at, setAt] = useState("");
  useEffect(() => {
    import("@/lib/store").then((m) => m.fetchPublicHealth())
      .then((r) => { setH(r); setAt(new Date().toLocaleString()); })
      .catch(() => { setH({ campaigns: false, promoters: false, announcement: false }); setAt(new Date().toLocaleString()); });
  }, []);
  const row = (label: string, ok: boolean | undefined, note: string) => (
    <div className="row" key={label}><div><b>{label}</b>
      <div style={{ color: "var(--gray)", fontSize: 14 }}>{note}</div></div>
      <span className={ok === undefined ? "badge gray" : ok ? "badge green" : "badge amber"}>{ok === undefined ? "Checking…" : ok ? "✔ OK" : "Preview"}</span></div>);
  return (<div className="panel" style={{ marginTop: 18 }}><h3>🔎 Live self-test (from your browser)</h3>
    <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.7 }}>
      {at ? `Checked at ${at} from this browser. ` : "Checking from this browser… "}
      This only tests the three guest reads below. It does not prove campaign funding, order creation, payment, payout or slot reservation.
    </p>
    {row("Public campaigns read", h?.campaigns, "Guests can read campaigns; sample campaigns stay labelled and are never funded.")}
    {row("Public promoter profiles read", h?.promoters, "Guests can read promoter profiles that are set public; sample profiles are never verified.")}
    {row("Server announcement config", h?.announcement, "Announcement config readable by guests; a device preview is the fallback if this probe fails.")}
    <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.7 }}>Private data (accounts, orders, messages, payouts) is not checked by this test. Security rules are intended to deny guest access to it — that is a rules claim, not something this probe proves.</p></div>);
}
