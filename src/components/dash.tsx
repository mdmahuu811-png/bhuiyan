"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const side: [string, [string, string, string][]][] = [
  ["", [["🏠", "Overview", "/dashboard"], ["🔔", "Notifications", "/dashboard/notifications"]]],
  ["Work", [["🔍", "Browse Campaigns", "/campaigns"], ["📨", "My Applications", "/dashboard/applications"], ["📦", "My Packages", "/dashboard/packages"], ["🧾", "My Orders", "/dashboard/orders"]]],
  ["Hire", [["🎬", "Find Creators", "/creators"], ["➕", "Create Campaign", "/dashboard/create-campaign"], ["👥", "Applications Pipeline", "/dashboard/pipeline"], ["💾", "Saved Creators", "/dashboard/saved"]]],
  ["Growth", [["💰", "Earnings & Wallet", "/dashboard/earnings"], ["🧮", "Views Calculator", "/calculator"]]],
  ["Account", [["💬", "Messages", "/dashboard/messages"], ["👤", "Profile", "/dashboard/profile"], ["⚙️", "Settings", "/dashboard/settings"], ["🛡", "Admin: Verification", "/dashboard/admin"]]],
];
export function DashShell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  async function logout() {
    try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); } catch {}
    router.push("/");
  }
  return (
    <div className="dash">
      <aside className="side" aria-label="Dashboard">
        {side.map(([g, items]) => (
          <div key={g || "main"}>{g && <h5>{g}</h5>}
            {items.map(([icon, label, href]) => (
              <Link key={label} href={href} className={path === href ? "on" : ""}><span>{icon}</span>{label}</Link>
            ))}</div>
        ))}
        <h5>Session</h5>
        <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}><span>🚪</span>Log out</a>
      </aside>
      <div className="dash-main">
        <h1 style={{ margin: "0 0 6px", fontSize: 30 }}>{title}</h1>
        {sub && <p style={{ color: "var(--gray)", margin: "0 0 26px", lineHeight: 1.6 }}>{sub}</p>}
        {children}
      </div>
      <nav className="bottomnav" aria-label="Dashboard mobile">
        {[["🏠", "Home", "/dashboard"], ["🔍", "Campaigns", "/campaigns"], ["💬", "Messages", "/dashboard/messages"], ["💰", "Earnings", "/dashboard/earnings"], ["👤", "Profile", "/dashboard/profile"]].map(([i, l, h]) => (
          <Link key={l} href={h}><span>{i}</span>{l}</Link>
        ))}
      </nav>
    </div>
  );
}
export const badgeCls = (s: string) =>
  /complete|paid|approved|shortlist|funded/i.test(s) ? "badge green" : /progress|review|pending|funding|applied/i.test(s) ? "badge amber" : "badge gray";
