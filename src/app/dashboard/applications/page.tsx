import Link from "next/link"; import { DashShell } from "@/components/dash"; import { demoApplications, badgeCls } from "@/lib/data";
export default function P(){return(<DashShell title="My applications" sub="Every campaign you applied to, with live status. (Demo data)">
<div className="panel">{demoApplications.map(a=>(<div className="row" key={a.id}>
<div><b>{a.campaign}</b><div style={{color:"var(--gray)",fontSize:14}}>{a.id} · applied {a.when} · your price ৳{a.price.toLocaleString("en-IN")}</div></div>
<span className={badgeCls(a.status)}>{a.status}</span></div>))}
<div style={{marginTop:18}}><Link href="/campaigns" className="btn btn-lime">Browse more campaigns →</Link></div></div></DashShell>)}