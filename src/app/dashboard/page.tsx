"use client";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { demoOrders, demoApplications, demoNotifications } from "@/lib/data";
import { badgeCls } from "@/components/dash";

export default function DashboardPage() {
  const { user, role, demo } = useAuth();
  const name = user?.name?.split(" ")[0];
  const checks: [boolean, string, string][] = role === "brand"
    ? [[true, "Create your brand account", "/dashboard/profile"], [false, "Complete business profile (logo, industry, location)", "/dashboard/profile"],
       [false, "Create your first campaign", "/dashboard/create-campaign"], [false, "Save creators you like", "/creators"], [false, "Deposit advance to go live", "/dashboard/orders"]]
    : [[true, "Create your creator account", "/dashboard/profile"], [false, "Complete profile & platform links", "/dashboard/profile"],
       [false, "Add your first package", "/dashboard/packages"], [false, "Submit for verification", "/dashboard/profile"], [false, "Apply to a live campaign", "/campaigns"]];
  return (
    <DashShell title={`Welcome${name ? `, ${name}` : ""} 👋`} sub={demo && !user ? "Demo preview with sample data." : role === "brand" ? "Hire creators, run campaigns, approve proof." : "Apply to campaigns, deliver proof, withdraw earnings."}>
      <div className="kpis">
        {(role === "brand"
          ? [["2", "Active campaigns (demo)"], ["37", "Applications received"], ["৳60,000", "Budget held safely"], ["12", "Creators hired"]]
          : [["৳13,500", "Total earned (demo)"], ["3", "Active orders"], ["2", "Shortlisted applications"], ["4.9", "Your rating"]]
        ).map(([b, s]) => <div className="kpi" key={s}><b>{b}</b><span>{s}</span></div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 22 }}>
        <section className="panel"><h3>🚀 Get started</h3>
          {checks.map(([done, label, href]) => (
            <Link key={label} href={href} className="check"><span className={`dot ${done ? "done" : ""}`}>{done ? "✓" : ""}</span>{label}</Link>
          ))}
        </section>
        <section className="panel"><h3>🔔 Latest updates</h3>
          {demoNotifications.slice(0, 3).map((n) => <div className="check" key={n.text}><span>{n.icon}</span><span style={{ flex: 1 }}>{n.text}</span><small style={{ color: "var(--gray)" }}>{n.when}</small></div>)}
          <Link href="/dashboard/notifications" style={{ color: "var(--purple)", fontWeight: 800 }}>All notifications →</Link>
        </section>
        <section className="panel"><h3>{role === "brand" ? "🧾 Recent orders" : "📨 My applications"}</h3>
          {(role === "brand" ? demoOrders.map((o) => [o.title, o.status]) : demoApplications.map((a) => [a.campaign, a.status])).map(([title, status]) => (
            <div className="row" key={title}><span>{title}</span><span className={badgeCls(status)}>{status}</span></div>
          ))}
          <Link href={role === "brand" ? "/dashboard/orders" : "/dashboard/applications"} style={{ color: "var(--purple)", fontWeight: 800 }}>View all →</Link>
        </section>
        <section className="panel"><h3>📈 Analytics</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.65 }}>Views, earnings and conversion — see what is working this month.</p>
          <Link href="/dashboard/analytics" className="btn btn-purple">Open analytics</Link>
        </section>
      </div>
    </DashShell>
  );
}
