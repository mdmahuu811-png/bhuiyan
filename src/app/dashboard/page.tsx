"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const side: [string, [string, string, string][]][] = [
  ["", [["🏠", "Overview", "/dashboard"]]],
  ["Work", [
    ["🔍", "Browse Campaigns", "/campaigns"],
    ["📨", "My Applications", "/dashboard/applications"],
    ["📦", "My Packages", "/dashboard/packages"],
    ["🧾", "My Orders", "/dashboard/orders"],
    ["✉️", "Create Campaign", "/dashboard/create-campaign"],
  ]],
  ["Hire", [
    ["🎬", "Find Creators", "/creators"],
    ["🛒", "Applications Pipeline", "/dashboard/pipeline"],
    ["💾", "Saved Creators", "/dashboard/saved"],
  ]],
  ["Growth", [
    ["🖼", "Notifications", "/dashboard/notifications"],
    ["💰", "Earnings", "/dashboard/earnings"],
  ]],
  ["Account", [
    ["💬", "Messages", "/dashboard/messages"],
    ["👤", "Profile", "/dashboard/profile"],
    ["⚙️", "Settings", "/dashboard/settings"],
  ]],
];

export default function DashboardPage() {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let unsub = () => {};
    (async () => {
      const { auth } = await import("@/lib/firebase");
      const { onAuthStateChanged } = await import("firebase/auth");
      unsub = onAuthStateChanged(auth, (u) => {
        setChecked(true);
        if (u) setName(u.displayName || u.email || "there");
      });
    })();
    return () => unsub();
  }, []);

  async function logout() {
    const { auth } = await import("@/lib/firebase");
    const { signOut } = await import("firebase/auth");
    await signOut(auth);
    router.push("/");
  }

  return (
    <div className="dash">
      <aside className="side">
        {side.map(([group, items]) => (
          <div key={group || "main"}>
            {group && <h5>{group}</h5>}
            {items.map(([icon, label, href]) => (
              <Link key={label} href={href} className={label === "Overview" ? "on" : ""}>
                <span>{icon}</span>{label}
              </Link>
            ))}
          </div>
        ))}
        <h5>Session</h5>
        <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}><span>🚪</span>Log out</a>
      </aside>
      <div className="dash-main">
        <div className="dash-banner">
          <h1>{checked && !name ? "Welcome to bhuiyan 👋" : `Welcome${name ? `, ${name}` : ""} 👋`}</h1>
          <p>
            {checked && !name
              ? "You are viewing the dashboard preview. Log in or create an account to unlock everything."
              : "Complete your profile to unlock campaigns, orders and payouts."}
          </p>
          {checked && !name && (
            <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
              <Link href="/signup" className="btn btn-lime">Create Account</Link>
              <Link href="/login" className="btn btn-white">Log in</Link>
            </div>
          )}
        </div>
        <div className="kpis">
          <div className="kpi"><b>৳0</b><span>Available balance</span></div>
          <div className="kpi"><b>৳0</b><span>Pending (held)</span></div>
          <div className="kpi"><b>0</b><span>Active orders</span></div>
          <div className="kpi"><b>0%</b><span>Profile complete</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 18 }}>
          <div className="panel">
            <h3>Get started</h3>
            {[
              [true, "Create your account"],
              [false, "Complete your profile"],
              [false, "Add social accounts"],
              [false, "Add portfolio & packages"],
              [false, "Submit for verification ✔"],
            ].map(([done, label]) => (
              <div key={label as string} className="check">
                <span className={`dot ${done ? "done" : ""}`}>{done ? "✓" : ""}</span>{label}
              </div>
            ))}
            <div className="progress" style={{ marginTop: 18 }}><i style={{ width: "20%" }} /></div>
          </div>
          <div className="panel">
            <h3>Quick actions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Link href="/campaigns" className="btn btn-purple">Browse Live Campaigns</Link>
              <Link href="/creators" className="btn btn-ghost">Find Creators to Hire</Link>
              <Link href="/categories" className="btn btn-ghost">Explore Categories</Link>
              <Link href="/help" className="btn btn-ghost">Help &amp; Support</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
