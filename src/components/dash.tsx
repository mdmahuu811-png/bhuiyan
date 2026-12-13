"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";

type Item = [string, string, string];
const creatorWork: Item[] = [["🔍", "Browse Campaigns", "/campaigns"], ["📨", "My Applications", "/dashboard/applications"], ["📦", "My Packages", "/dashboard/packages"], ["🧾", "My Orders", "/dashboard/orders"]];
const brandHire: Item[] = [["🎬", "Find Creators", "/creators"], ["➕", "Create Campaign", "/dashboard/create-campaign"], ["👥", "Applications Pipeline", "/dashboard/pipeline"], ["💾", "Saved Creators", "/dashboard/saved"]];
export function DashShell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  const { user, role, loading, demo } = useAuth();
  const { t } = useLang();
  useEffect(() => {
    if (!loading && !user && !demo) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [loading, user, demo, path, router]);
  async function logout() {
    try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); } catch {}
    toast(t("logout")); router.push("/");
  }
  if (loading) return <div className="wrap" style={{ padding: 60 }}><div className="skel" /><p style={{ color: "var(--gray)" }}>Loading your dashboard…</p></div>;
  if (!user && !demo) return (
    <div className="wrap empty"><div className="big">🔐</div><h1>{t("loginToContinue")}</h1>
      <p>Dashboard is for members. Log in, create a free account, or preview with demo data.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link className="btn btn-purple" href={`/login?next=${encodeURIComponent(path)}`}>{t("login")}</Link>
        <Link className="btn btn-ghost" href={`/signup?next=${encodeURIComponent(path)}`}>{t("getStarted")}</Link>
      </div></div>
  );
  const side: [string, Item[]][] = [
    ["", [["🏠", "Overview", "/dashboard"], ["🔔", "Notifications", "/dashboard/notifications"]]],
    ...(role !== "brand" ? [["Work", creatorWork] as [string, Item[]]] : []),
    ...(role !== "creator" ? [["Hire", brandHire] as [string, Item[]]] : []),
    ["Growth", [["📈", t("analytics"), "/dashboard/analytics"], ["💰", "Earnings & Wallet", "/dashboard/earnings"], ["🧮", "Views Calculator", "/calculator"]]],
    ["Account", [["💬", "Messages", "/dashboard/messages"], ["👤", "Profile", "/dashboard/profile"], ["⚙️", "Settings", "/dashboard/settings"],
      ...(role === "admin" ? [["🛡", "Admin: Verification", "/dashboard/admin"] as Item] : [])]],
  ];
  return (
    <div className="dash">
      <aside className="side" aria-label="Dashboard">
        {side.map(([g, items]) => (
          <div key={g || "main"}>{g && <h5>{g}</h5>}
            {items.map(([icon, label, href]) => (
              <Link key={label} href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}><span>{icon}</span>{label}</Link>
            ))}</div>
        ))}
        <h5>Session</h5>
        <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}><span>🚪</span>{t("logout")}</a>
      </aside>
      <div className="dash-main">
        {demo && !user && <div className="demo-banner">◐ Demo preview — sample data only. <Link href={`/login?next=${encodeURIComponent(path)}`} style={{ fontWeight: 800, textDecoration: "underline" }}>{t("login")}</Link> to use your real account.</div>}
        <h1 style={{ margin: "0 0 6px", fontSize: 30 }}>{title}</h1>
        {sub && <p style={{ color: "var(--gray)", margin: "0 0 26px", lineHeight: 1.6 }}>{sub}</p>}
        {children}
      </div>
      <nav className="bottomnav" aria-label="Dashboard mobile">
        {[["🏠", "Home", "/dashboard"], ["🔍", "Campaigns", "/campaigns"], ["💬", "Messages", "/dashboard/messages"], ["📈", "Analytics", "/dashboard/analytics"], ["👤", "Profile", "/dashboard/profile"]].map(([i, l, h]) => (
          <Link key={l} href={h}><span>{i}</span>{l}</Link>
        ))}
      </nav>
    </div>
  );
}
export const badgeCls = (s: string) =>
  /complete|paid|approved|shortlist|funded/i.test(s) ? "badge green" : /progress|review|pending|funding|applied/i.test(s) ? "badge amber" : "badge gray";
