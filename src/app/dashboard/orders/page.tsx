import Link from "next/link"; import { DashShell } from "@/components/dash"; import { demoOrders, badgeCls } from "@/lib/data";
export default function P(){return(<DashShell title="My orders" sub="Orders, proof submission and approvals live here. (Demo data)">
<div className="panel">{demoOrders.map(o=>(<div className="row" key={o.id}>
<div><Link href={`/dashboard/orders/${o.id}`} style={{fontWeight:800,color:"var(--purple-deep)"}}>{o.title}</Link>
<div style={{color:"var(--gray)",fontSize:14}}>{o.id} · with {o.with} · {o.due}</div></div>
<div style={{display:"flex",gap:12,alignItems:"center"}}><b>৳{o.amount.toLocaleString("en-IN")}</b><span className={badgeCls(o.status)}>{o.status}</span></div></div>))}</div></DashShell>)}