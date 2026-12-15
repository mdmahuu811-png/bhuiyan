"use client";
// i101 owner exact-three payout methods with real logo files. Display only.
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
export const PAY75 = ["bKash", "Nagad", "Binance"] as const;
export const PAY75_TINT: Record<string, { border: string; bg: string }> = {
  bKash: { border: "#E2136E", bg: "#FDF2F8" },
  Nagad: { border: "#EE4023", bg: "#FFF7ED" },
  Binance: { border: "#F0B90B", bg: "#FFFBEB" },
};

export function PayLogo75({ method, size = 44 }: { method: string; size?: number }) {
  // i101: real brand logo artwork files in public/logos (Wikimedia/logotyp sources), not recreations.
  const src = method === "Nagad" ? "/logos/nagad.svg" : method === "Binance" ? "/logos/binance.svg" : "/logos/bkash.svg";
  return <img src={src} alt={method + " logo"} width={size} height={size} style={{ width: size, height: size, objectFit: "contain" }} />;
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

