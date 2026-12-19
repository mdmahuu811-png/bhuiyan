// i402 shared deadline contract - ONE parser for data/lifecycle/routes.
// Accepted explicit forms only:
//   ISO        2026-01-05
//   Jan5       "5 Jan 2026" | "Jan 5, 2026" | "5 January 2026"
//   slash      2026/01/05 (Y/M/D) | 05/01/2026 (D/M/Y, BD locale)
// Anything date-like but not a real calendar day (2026-02-31,
// 31/02/2026, "Feb 31, 2026") => { kind: "invalid" } explicitly,
// never rolled over, never silently treated as open/no-deadline.
// Non-date text ("7 days left", "") => { kind: "none" }.
export type Deadline402 =
  | { kind: "date"; iso: string }
  | { kind: "invalid" }
  | { kind: "none" };
const MON402 = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
const real402 = (y: number, m: number, d: number): Deadline402 => {
  const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const chk = new Date(iso + "T00:00:00Z");
  return !Number.isNaN(chk.getTime()) && chk.toISOString().slice(0, 10) === iso
    ? { kind: "date", iso } : { kind: "invalid" };
};
export function parseDeadline402(input?: string | null): Deadline402 {
  const s = String(input || "").trim();
  if (!s) return { kind: "none" };
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s); // overnight-local anchored: junk/datetime suffix never silently dropped
  if (m) return real402(+m[1], +m[2], +m[3]);
  m = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(s);
  if (m) return real402(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); // slash D/M/Y explicit
  if (m) return real402(+m[3], +m[2], +m[1]);
  const FULL402 = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  const month402 = (w: string) => { const x = w.toLowerCase(); const i = MON402.indexOf(x) >= 0 ? MON402.indexOf(x) : FULL402.indexOf(x); return i + 1; }; // overnight-local full/abbr only, "Janx"/"Janu" invalid
  m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(s);
  if (m) { const mo = month402(m[2]); return mo ? real402(+m[3], mo, +m[1]) : { kind: "invalid" }; }
  m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/.exec(s); // Jan 5, 2026
  if (m) { const mo = month402(m[1]); return mo ? real402(+m[3], mo, +m[2]) : { kind: "invalid" }; }
  if (/^\d{4}-\d{1,2}-\d{1,2}/.test(s)) return { kind: "invalid" }; // date-like with junk suffix
  return { kind: "none" };
}
// deadlineDate wins; deadline label is the fallback. Invalid in the
// winning field stays invalid (explicit), never falls through to open.
export function campaignDeadline402(c: { deadlineDate?: string; deadline?: string }): Deadline402 {
  const a = parseDeadline402(c.deadlineDate);
  return a.kind !== "none" ? a : parseDeadline402(c.deadline);
}
