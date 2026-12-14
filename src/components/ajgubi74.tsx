"use client";
// Iteration 74: shared Ajgubi light-pattern pieces — segmented tabs,
// dashed empty states, pastel-tile stat cards, icon-tile headers.
// Thin outline icons only, no emoji, violet/outline buttons radius 12.
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";

export type SegTab = { id: string; label: string; icon?: string; count?: number };
export function SegTabs74({ tabs, value, onChange, label }: { tabs: SegTab[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="seg74" role="tablist" aria-label={label}>
      {tabs.map((tb) => (
        <button key={tb.id} type="button" role="tab" aria-selected={value === tb.id}
          className={value === tb.id ? "on" : ""} onClick={() => onChange(tb.id)}>
          {tb.icon && <LineIcon name={tb.icon} size={16} />}{tb.label}
          {typeof tb.count === "number" && <span className="seg74-count">({tb.count})</span>}
        </button>
      ))}
    </div>
  );
}

export function Empty74({ icon, title, sub, cta, href }: { icon: string; title: string; sub?: string; cta?: string; href?: string }) {
  return (
    <div className="empty74">
      <span className="empty74-ico"><LineIcon name={icon} size={56} /></span>
      <b>{title}</b>
      {sub && <p>{sub}</p>}
      {cta && href && <Link href={href} className="btn btn-purple btn74">{cta}</Link>}
    </div>
  );
}

const TILES = ["lav", "cream", "mint", "lime"];
export function Stat74({ icon, value, label, i = 0, plain = false }: { icon: string; value: string; label: string; i?: number; plain?: boolean }) {
  return (
    <div className="stat74">
      {plain
        ? <span className="stat74-plain"><LineIcon name={icon} size={18} /></span>
        : <span className={`stat74-tile ${TILES[i % 4]}`}><LineIcon name={icon} size={24} /></span>}
      <span className="stat74-txt"><b>{value}</b><small>{label}</small></span>
    </div>
  );
}

export function IconHead74({ icon, title, sub, children }: { icon: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="head74">
      <span className="head74-tile"><LineIcon name={icon} size={30} /></span>
      <span className="head74-txt"><h2>{title}</h2>{sub && <p>{sub}</p>}</span>
      {children && <span className="head74-actions">{children}</span>}
    </div>
  );
}

export function Search74({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <span className="search74">
      <LineIcon name="search" size={18} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} />
    </span>
  );
}
