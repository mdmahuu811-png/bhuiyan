// i343 (2.1) static rules gate: run before every rules publish.
// i357 expanded: structural assertions for every money-safety rule
// added in the admin bugfix groups. No Java/firebase-tools on this
// box, so a real emulator suite cannot run here free; these checks
// catch drift/regression of the exact guards. Emulator cases to run
// owner-side are listed at the bottom.
import { readFileSync } from "node:fs";
const r = readFileSync("firestore.rules", "utf8");
const must = ["mdmahuu811@gmail.com", "match /promoterAdmin341/{uid}",
  "match /mailQueue343/{id}", "match /campaignFunding/{campaignId}",
  "match /adminNotes/{orderId}", "allow read, write: if false",
  // i354 group1: ledger anchor, kill payouts, hold, trx registry
  "match /payoutLedger353/{uid}", "match /payoutTrxIds353/{id}",
  "killPaused324('payouts')", "killPaused324('withdraws')",
  "killPaused324('applies')", "payoutHold343', false) == true",
  "grossCents353", "heldCents353", "amountCents <= 1000000",
  "exact increase only",
  // sole admin: adminClaims deny-all, role never admin
  "match /adminClaims/{uid}",
  // contact->ticket admin create
  "i353 admin contact->ticket"];
const mustNot = ["allow read, write: if true"];
let fail = 0;
for (const m of must) if (!r.includes(m)) { console.log("FAIL missing", m); fail++; }
for (const m of mustNot) if (r.includes(m)) { console.log("FAIL forbidden", m); fail++; }

// i357 section-scoped checks: guards must live in the right match
// block, not just anywhere in the file.
const section = (name) => {
  const i = r.indexOf(`match /${name}/`);
  if (i < 0) return "";
  const j = r.indexOf("\n    match /", i + 10);
  return r.slice(i, j < 0 ? r.length : j);
};
const scoped = [
  ["payoutRequests", "payoutLedger353"],
  ["payoutRequests", "killPaused324('payouts')"],
  ["payoutRequests", "payoutHold343"],
  ["tickets", "isAdmin()"],
  ["payoutLedger353", "heldCents353 > resource.data"],
  ["payoutTrxIds353", "allow update, delete: if false"],
  ["adminClaims", "allow read, write: if false"],
];
for (const [sec, needle] of scoped)
  if (!section(sec).includes(needle)) {
    console.log(`FAIL ${sec} missing ${needle}`); fail++;
  }
// savedSearches must NOT carry the stray admin allowance
if (section("savedSearches").includes("isAdmin()")) {
  console.log("FAIL savedSearches stray isAdmin"); fail++;
}

// i347: paren/brace balance (strings+comments stripped) — a missing
// closing paren once blocked rules publish; catch it here free.
// i386 one-pass strip: the old two-regex version stripped
// single-quoted strings FIRST, so an apostrophe inside a comment
// ("others' orders", "instalment's delta") opened a fake string
// that swallowed real code — including a closing brace — and
// reported a false unbalanced-{} FAIL on valid rules. Comments
// and both quote styles are now consumed in a single scan, so
// comment text can never eat code (or hide a real imbalance).
const stripped = (() => {
  let out = "", i = 0;
  while (i < r.length) {
    if (r.startsWith("//", i)) {
      const j = r.indexOf("\n", i);
      i = j < 0 ? r.length : j;
    } else if (r[i] === "'" || r[i] === '"') {
      const q = r[i]; i++;
      while (i < r.length && r[i] !== q) i += r[i] === "\\" ? 2 : 1;
      i++; out += "''";
    } else { out += r[i]; i++; }
  }
  return out;
})();
for (const [open, close] of [["(", ")"], ["[", "]"], ["{", "}"]]) {
  const o = stripped.split(open).length - 1, c = stripped.split(close).length - 1;
  if (o !== c) { console.log(`FAIL unbalanced ${open}${close}: ${o} open vs ${c} close`); fail++; }
}
console.log(fail ? `${fail} FAIL` : "RULES CHECK PASS");
process.exit(fail ? 1 : 0);

// Emulator cases (owner-side, needs firebase-tools + Java):
// 1. SDK payout create with forged gross, no ledger -> DENY
// 2. Payout create amount > ledger gross-held -> DENY
// 3. Payout create exact ledger held increase -> ALLOW
// 4. Record payment while killSwitch payouts=true -> DENY
// 5. Record payment with payoutHold343=true -> DENY
// 6. Admin contact->ticket create ownerUid=promoter -> ALLOW
// 7. Promoter ticket create ownerUid=other -> DENY
// 8. TrxID registry second create same id -> DENY
// 9. Owner raises ledger gross -> DENY; raises held alone -> DENY
//    (payout create binds exact delta)
