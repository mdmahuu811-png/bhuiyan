"use client";
import Link from "next/link";
import { use, useState } from "react";
import { campaigns } from "@/lib/data";

export default function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const c = campaigns.find((x) => x.id === id);
  const [pitch, setPitch] = useState(""); const [price, setPrice] = useState(""); const [done, setDone] = useState(false);
  if (!c) return <div className="wrap empty"><div className="big">🔍</div><h1>Campaign not found</h1><Link className="btn btn-purple" href="/campaigns">All campaigns</Link></div>;
  const perCreator = Math.round(c.budget / c.creatorsNeeded);
  return (
    <div className="wrap profile-grid">
      <div>
        <span className="chip">{c.category}</span>{" "}
        {c.funded ? <span className="badge green">✔ Advance held by platform</span> : <span className="badge amber">Funding in progress</span>}
        <h1 style={{ fontSize: 40, margin: "16px 0 10px" }}>{c.title}</h1>
        <p style={{ color: "var(--gray)", fontSize: 17, lineHeight: 1.7 }}>{c.desc}</p>
        <div className="tiles">
          {[["৳" + c.budget.toLocaleString("en-IN"), "Total budget"], [String(c.creatorsNeeded), "Creators needed"], [String(c.applied), "Applied"], ["৳" + perCreator.toLocaleString("en-IN"), "Avg per creator"]].map(([b, s]) => (
            <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
        </div>
        <section className="panel" style={{ marginBottom: 22 }}><h3>What you deliver</h3>
          <ul style={{ color: "var(--gray)", lineHeight: 1.9, paddingLeft: 20 }}>
            <li>Brand logo placed clearly in your regular video content</li>
            <li>Live post link submitted as proof in the order room</li>
            <li>Views verified from the live link before payment releases</li>
            <li>Payment per million verified views, agreed before you start</li>
          </ul></section>
        <section className="panel"><h3>How payment stays safe</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>The brand deposits an advance that the platform holds. You never start work on an unfunded promise, and the brand never pays for work that was not delivered. The remaining balance is deposited after approval, then your earnings release to your wallet.</p></section>
      </div>
      <aside className="panel sticky-card">
        <h3>Apply to this campaign</h3>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>⏳ {c.deadline} · by {c.brand} (demo campaign)</p>
        {done ? <div className="ok">✅ Application saved (demo). Track it in <Link href="/dashboard/applications" style={{ fontWeight: 800 }}>My Applications</Link>.</div> : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
            <div className="field"><label className="lbl" htmlFor="pitch">Your pitch</label>
              <textarea id="pitch" className="input" rows={4} required value={pitch} onChange={(e) => setPitch(e.target.value)} placeholder="My audience, average views, how I will place the logo…" /></div>
            <div className="field"><label className="lbl" htmlFor="price">Your price (৳)</label>
              <input id="price" className="input" type="number" min={100} required value={price} onChange={(e) => setPrice(e.target.value)} placeholder={String(perCreator)} /></div>
            {price && +price > perCreator * 2 && <div className="err">⚠ Well above the average per-creator budget (৳{perCreator.toLocaleString("en-IN")}) — brands may skip it.</div>}
            <button className="btn btn-lime" style={{ width: "100%" }}>Submit application</button>
          </form>)}
        <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>Free to apply · No fee on your first job</p>
      </aside>
    </div>
  );
}
