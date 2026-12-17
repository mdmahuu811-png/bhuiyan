// i343 (2.1) static rules gate: run before every rules publish.
// Emulator suite still owner-side; this catches drift/regressions free.
import { readFileSync } from "node:fs";
const r = readFileSync("firestore.rules", "utf8");
const must = ["mdmahuu811@gmail.com", "match /promoterAdmin341/{uid}",
  "match /mailQueue343/{id}", "match /campaignFunding/{campaignId}",
  "match /adminNotes/{orderId}", "allow read, write: if false"];
const mustNot = ["allow read, write: if true"];
let fail = 0;
for (const m of must) if (!r.includes(m)) { console.log("FAIL missing", m); fail++; }
for (const m of mustNot) if (r.includes(m)) { console.log("FAIL forbidden", m); fail++; }

// i347: paren/brace balance (strings+comments stripped) — a missing
// closing paren once blocked rules publish; catch it here free.
const stripped = r.replace(/'(?:[^'\\]|\\.)*'/g, "''").replace(/\/\/.*/g, "");
for (const [open, close] of [["(", ")"], ["[", "]"], ["{", "}"]]) {
  const o = stripped.split(open).length - 1, c = stripped.split(close).length - 1;
  if (o !== c) { console.log(`FAIL unbalanced ${open}${close}: ${o} open vs ${c} close`); fail++; }
}
console.log(fail ? `${fail} FAIL` : "RULES CHECK PASS");
process.exit(fail ? 1 : 0);
