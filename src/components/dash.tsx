"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";
import { isDemoBlockedAction } from "@/lib/control";

type Item = [string, string, string];
const creatorWork: Item[] = [["🔍", "browseCampaigns", "/campaigns"], ["📨", "myApplications", "/dashboard/applications"], ["📦", "myPackages", "/dashboard/packages"], ["🧾", "myOrders", "/dashboard/orders"]];
const brandHire: Item[] = [["🎬", "findCreators", "/creators"], ["➕", "createCampaign", "/dashboard/create-campaign"], ["👥", "pipeline", "/dashboard/pipeline"], ["💾", "savedCreators", "/dashboard/saved"]];
export function DashShell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  const { user, role, loading, demo, setDemo } = useAuth();
  const { t } = useLang();
  useEffect(() => {
    if (!loading && !user && !demo) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [loading, user, demo, path, router]);
  // Sandbox gate: in demo preview, block write actions that imply a
  // real session. Navigation and device-only previews stay available.
  useEffect(() => {
    if (!demo || user) return;
    const handler = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest("button");
      if (btn && isDemoBlockedAction(btn.textContent || "")) {
        e.preventDefault(); e.stopPropagation(); toast(t("sandboxBlocked"));
      }
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, [demo, user, t]);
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
    ["", [["🏠", "overview", "/dashboard"], ["📦", "myPackages", "/dashboard/packages"], ["🧾", "myOrders", "/dashboard/orders"], ["✉️", "customReq61", "/hire-creator"], ["🎬", "findCreators", "/creators"]]],
    ...(role !== "brand" ? [[t("work"), creatorWork.filter((i) => i[1] !== "myPackages" && i[1] !== "myOrders")] as [string, Item[]]] : []),
    ...(role !== "creator" ? [[t("hire"), brandHire.filter((i) => i[1] !== "findCreators")] as [string, Item[]]] : []),
    [t("growth"), [["📈", "analytics", "/dashboard/analytics"], ["💰", "earnings", "/dashboard/earnings"], ["🧮", "viewsCalc", "/calculator"]]],
    [t("account"), [["🦎", "mascotChat", "/dashboard/messages"], ["🎧", "mascotEscalate", "/dashboard/support"], ["👤", "profile", "/dashboard/profile"], ["⚙️", "settings", "/dashboard/settings"],
      ...(role === "admin" ? [["🛡", "adminVerification", "/dashboard/admin"] as Item] : user ? [["🛡", "adminVerification", "/dashboard/admin-setup"] as Item] : [])]],
  ];
  return (
    <div className="dash">
      <aside className="side" aria-label="Dashboard">
        <div className="side-user"><span className="side-avatar">{(user?.name || "D").split(" ").map((x) => x[0]).slice(0, 2).join("")}<i aria-hidden /></span><span><b>{user?.name || "Demo"}</b><small>{role === "brand" ? "Brand" : role === "admin" ? "Admin" : "Creator"}</small></span></div>
        {side.map(([g, items]) => (
          <div key={g || "main"}>{g && <h5>{g}</h5>}
            {items.map(([icon, label, href]) => (
              <Link key={label} href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}><span aria-hidden>{icon}</span>{t(label)}{label === "mascotChat" && <span className="ai-pill-menu">AI</span>}</Link>
            ))}</div>
        ))}
        <div className="side-signout"><a href="#" onClick={(e) => { e.preventDefault(); logout(); }}><span aria-hidden>🚪</span>{t("logout")}</a></div>
      </aside>
      <div className="dash-main">
        {demo && !user && <div className="demo-banner" role="status">🧪 <b>{t("sandboxTitle")}.</b> {t("sandboxNote")} <Link href={`/login?next=${encodeURIComponent(path)}`} style={{ fontWeight: 800, textDecoration: "underline" }}>{t("login")}</Link> · <button type="button" onClick={() => setDemo(false)} style={{ fontWeight: 800, textDecoration: "underline", background: "none", border: "none", cursor: "pointer", color: "inherit" }}>{t("exitDemo")}</button></div>}
        <h1 style={{ margin: "0 0 6px", fontSize: 30 }}>{title}</h1>
        {sub && <p style={{ color: "var(--gray)", margin: "0 0 26px", lineHeight: 1.6 }}>{sub}</p>}
        {children}
      </div>
      <nav className="bottomnav" aria-label={t("dashMobile")}>
        {[["🏠", "home", "/dashboard"], ["🔍", "campaigns", "/campaigns"], ["🦎", "mascotChat", "/dashboard/messages"], ["📈", "analytics", "/dashboard/analytics"], ["👤", "profile", "/dashboard/profile"]].map(([i, l, h]) => (
          <Link key={l} href={h} className={path === h ? "on" : ""} aria-current={path === h ? "page" : undefined}><span aria-hidden>{i}</span>{t(l)}</Link>
        ))}
      </nav>
    </div>
  );
}
export const badgeCls = (s: string) =>
  /complete|paid|approved|shortlist|funded/i.test(s) ? "badge green" : /progress|review|pending|funding|applied/i.test(s) ? "badge amber" : "badge gray";
