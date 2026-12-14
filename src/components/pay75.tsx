"use client";
// Iteration 75: owner six payout methods with real recognizable brand
// marks recreated as inline SVG (bKash/Nagad/Rocket/UPI/Binance) plus a
// bank line-icon tile. Display only — no real money movement.
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
export const PAY75 = ["bKash", "Nagad", "Rocket", "UPI", "Binance", "Bank account"] as const;
export const PAY75_TINT: Record<string, { border: string; bg: string }> = {
  bKash: { border: "#E2136E", bg: "#FDF2F8" },
  Nagad: { border: "#EE4023", bg: "#FFF7ED" },
  Rocket: { border: "#8C3494", bg: "#FAF5FF" },
  UPI: { border: "#5F259F", bg: "#F5F3FF" },
  Binance: { border: "#F0B90B", bg: "#FFFBEB" },
  "Bank account": { border: "#475569", bg: "#F8FAFC" },
};

export function PayLogo75({ method, size = 44 }: { method: string; size?: number }) {
  const s = { width: size, height: size } as const;
  if (method === "bKash") return (
    <svg style={s} viewBox="0 0 48 48" role="img" aria-label="bKash logo">
      <rect width="48" height="48" rx="11" fill="#E2136E" />
      <path d="M10 30c7-1 13-5 17-12-1 6 1 10 5 13-5 4-13 5-22-1Z" fill="#fff" />
      <path d="M13 35c6 1 12 0 17-3-4 5-11 7-17 3Z" fill="#FFB3D1" />
      <circle cx="31" cy="15" r="3.2" fill="#fff" />
    </svg>);
  if (method === "Nagad") return (
    <svg style={s} viewBox="0 0 48 48" role="img" aria-label="Nagad logo">
      <defs><linearGradient id="nag75" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F7941D" /><stop offset="1" stopColor="#EE4023" /></linearGradient></defs>
      <rect width="48" height="48" rx="11" fill="url(#nag75)" />
      <path d="M24 8c2 7-6 10-6 17a6.5 6.5 0 0 0 13 0c0-3-2-5-3.5-7-.3 2-1.2 3.4-2.8 4.4C25.6 18 27 12 24 8Z" fill="#fff" />
      <path d="M24 27c1.2 2.4 3.4 3.4 3.4 6a3.4 3.4 0 0 1-6.8 0c0-2.6 2.2-3.6 3.4-6Z" fill="#FFD9A8" />
    </svg>);
  if (method === "Rocket") return (
    <svg style={s} viewBox="0 0 48 48" role="img" aria-label="Rocket logo">
      <rect width="48" height="48" rx="11" fill="#8C3494" />
      <path d="M31 7c4 5 5 12 2 19l-8 8-7-7 8-8c1.5-1.5 3.2-4 5-12Z" fill="#fff" />
      <circle cx="28" cy="18" r="3.4" fill="#8C3494" />
      <path d="M17 27l-5 1 3.4 3.4L17 27Zm4 4-1 5 5.6-1.6L21 31Z" fill="#E9C6F2" />
      <path d="M14 36c-1.4 1.4-2.4 3.4-2.6 5.4 2-.2 4-1.2 5.4-2.6L14 36Z" fill="#F0B90B" />
    </svg>);
  if (method === "UPI") return (
    <svg style={s} viewBox="0 0 48 48" role="img" aria-label="UPI logo">
      <rect width="48" height="48" rx="11" fill="#fff" stroke="#E2E8F0" />
      <path d="M8 14l7 10-7 10h6l7-10-7-10Z" fill="#097939" />
      <path d="M17 14l7 10-7 10h6l7-10-7-10Z" fill="#ED752E" />
      <text x="31" y="30" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="800" fill="#3D3D8F">UPI</text>
    </svg>);
  if (method === "Binance") return (
    <svg style={s} viewBox="0 0 48 48" role="img" aria-label="Binance logo">
      <rect width="48" height="48" rx="11" fill="#1E2329" />
      <g fill="#F0B90B">
        <path d="M24 9l5 5-5 5-5-5Z" /><path d="M14 19l5 5-5 5-5-5Z" />
        <path d="M34 19l5 5-5 5-5-5Z" /><path d="M24 29l5 5-5 5-5-5Z" />
        <path d="M24 19l5 5-5 5-5-5Z" />
      </g>
    </svg>);
  return (
    <svg style={s} viewBox="0 0 48 48" role="img" aria-label="Bank account">
      <rect width="48" height="48" rx="11" fill="#334155" />
      <g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 19 24 10l14 9" /><path d="M12 23v11M20 23v11M28 23v11M36 23v11" />
        <path d="M9 38h30" />
      </g>
    </svg>);
}

export function PayoutPicker75({ value, onChange, label, cols = 3 }: {
  value: string; onChange: (m: string) => void; label: string; cols?: number;
}) {
  return (
    <div className={`pay75-grid cols${cols}`} role="radiogroup" aria-label={label}>
      {PAY75.map((m) => {
        const on = value === m; const tint = PAY75_TINT[m];
        return (
          <button type="button" key={m} role="radio" aria-checked={on}
            className={`pay75-card${on ? " on" : ""}`} onClick={() => onChange(m)}
            style={on ? { borderColor: tint.border, background: tint.bg } : undefined}>
            <PayLogo75 method={m} size={44} />
            <b>{m}</b><span className="pf73-radio" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

// Iteration 83 (owner 22:26): Bank account = full Ajgubi field set —
// bank name, branch, account holder, account number — centered
// balanced column. Used by Profile + Settings payout.
export type Bank83 = { bankName: string; bankBranch: string; bankHolder: string };
export function BankFields83({ value, onChange, idPrefix, number, onNumber }: {
  value: Bank83; onChange: (k: keyof Bank83, v: string) => void; idPrefix: string;
  number: string; onNumber: (v: string) => void;
}) {
  const { t } = useLang();
  const rows: [keyof Bank83, string, string, string][] = [
    ["bankName", t("bankName83"), "building", "Dutch-Bangla Bank"],
    ["bankBranch", t("bankBranch83"), "pin", "Gulshan Branch"],
    ["bankHolder", t("bankHolder83"), "user", ""],
  ];
  return (
    <div className="bank83">
      {rows.map(([k, label, icon, ph]) => (
        <div className="pf73-field" key={k}>
          <label className="pf73-lbl" htmlFor={`${idPrefix}-${k}`}>{label}</label>
          <span className="pf73-inwrap"><LineIcon name={icon} size={17} />
            <input id={`${idPrefix}-${k}`} className="pf73-input" value={value[k]} placeholder={ph}
              onChange={(e) => onChange(k, e.target.value)} /></span>
        </div>
      ))}
      <div className="pf73-field">
        <label className="pf73-lbl" htmlFor={`${idPrefix}-bankNumber`}>{t("bankNumber83")}</label>
        <span className="pf73-inwrap"><LineIcon name="wallet" size={17} />
          <input id={`${idPrefix}-bankNumber`} className="pf73-input" value={number} inputMode="numeric"
            onChange={(e) => onNumber(e.target.value)} /></span>
      </div>
    </div>
  );
}
