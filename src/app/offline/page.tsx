import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
export const metadata = { title: "Offline — Iftopia" };
export default function P() {
  return (<div className="wrap empty"><div className="big big72"><LineIcon name="globe" size={34} /></div><h1>You are offline</h1>
    <p>Saved pages still work. Reconnect to see live creators, campaigns and your dashboard.</p>
    <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
      <Link className="btn btn-purple" href="/">Home</Link>
      <Link className="btn btn-ghost" href="/calculator">Views calculator</Link>
    </div></div>);
}
