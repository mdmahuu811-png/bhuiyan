// Iteration 10 A-to-Z self-test. One command: npm run selftest [-- --live]
// Checks: i18n parity (bn/en/hi/ne), dead internal links vs App Router routes,
// structured-data honesty (no fake ratings), and with --live: live routes +
// Firestore guest rules probes. Exit code 1 on any FAIL.
import { readFileSync, readdirSync, statSync, writeFileSync, unlinkSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const root = new URL("..", import.meta.url).pathname;
const live = process.argv.includes("--live");
const BASE = process.env.SELFTEST_BASE || "https://bhuiyan-peach.vercel.app";
let fails = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);
  if (!cond) fails++;
};
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

// 1) i18n parity: transpile i18n.tsx, read the real dict.
{
  const src = readFileSync(join(root, "src/lib/i18n.tsx"), "utf8");
  const js = ts.transpileModule(src + "\nexport { dict };", {
    compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const tmp = join(root, ".selftest-i18n.mjs");
  writeFileSync(tmp, js);
  try {
    const { dict } = await import(tmp);
    const langs = Object.keys(dict);
    const all = new Set(langs.flatMap((l) => Object.keys(dict[l])));
    for (const l of langs) {
      const missing = [...all].filter((k) => !(k in dict[l]) || !String(dict[l][k]).trim());
      ok(`i18n parity ${l} (${Object.keys(dict[l]).length}/${all.size} keys)`, missing.length === 0,
        missing.length ? "missing: " + missing.slice(0, 8).join(",") : "");
    }
  } finally { unlinkSync(tmp); }
}

// 2) Dead links: every static internal href must match a route or public file.
{
  const routeDirs = walk(join(root, "src/app"))
    .filter((f) => f.endsWith("/page.tsx"))
    .map((f) => "/" + relative(join(root, "src/app"), f).replace(/\/page\.tsx$/, "").replace(/^page\.tsx$/, ""));
  const patterns = routeDirs.map((r) => new RegExp("^" +
    r.replace(/\[[^\]]+\]/g, "[^/]+").replace(/\//g, "\\/") + "$"));
  const publicFiles = new Set(walk(join(root, "public")).map((f) => "/" + relative(join(root, "public"), f)));
  const hrefs = new Set();
  for (const f of walk(join(root, "src")).filter((x) => /\.tsx?$/.test(x))) {
    const s = readFileSync(f, "utf8");
    for (const m of s.matchAll(/href=(?:"(\/[^"#?]*)"|\{`(\/[^`$#?]*))/g)) hrefs.add(m[1] || m[2]);
    for (const m of s.matchAll(/href:\s*"(\/[^"#?]*)"/g)) hrefs.add(m[1]);
  }
  const dead = [...hrefs].filter((h) => h && h !== "/" &&
    !publicFiles.has(h) && !patterns.some((re) => re.test(h.replace(/\/$/, "") || "/")));
  ok(`dead-link check (${hrefs.size} hrefs, ${routeDirs.length} routes)`, dead.length === 0,
    dead.length ? "dead: " + dead.join(", ") : "");
  console.log(`      routes: ${routeDirs.sort().join(" ")}`);
}

// 3) Structured-data honesty: JSON-LD must never invent ratings/reviews.
{
  const seo = readFileSync(join(root, "src/lib/seo.ts"), "utf8");
  ok("no fake rating/review schema", !/"(aggregateRating|reviewCount|ratingValue)"\s*:/.test(seo));
  ok("hreflang bn/en/hi/ne present", ["bn-BD", "hi-IN", "ne-NP"].every((x) => seo.includes(x)));
}

// 3b) Iteration 11 honesty: referral rewards not promised, sample metrics
// never "checked", top-up reconciles, critical alerts cannot be disabled.
{
  const ops = readFileSync(join(root, "src/lib/ops.ts"), "utf8");
  ok("referral reward not promised", /not live yet and no reward amount is promised/.test(ops));
  ok("sample metrics never checked", /Sample data \(demo profile\)/.test(ops) && /checkedAt: null/.test(ops));
  ok("combined reach defined (double-count warning)", /counted twice/.test(ops));
  ok("critical alerts always on", /criticalAlways: true/.test(ops));
  ok("top-up reconciles (current + add = new total)", /newTotal: currentHeld \+ add/.test(ops));
  ok("masked contact policy present", /no phone, email or WhatsApp shown/i.test(ops));
}

// 3c) Iteration 12: lifecycle derivation, brief version fingerprint,
// triage ordering, help/blog hi/ne parity in content.
{
  const lc = readFileSync(join(root, "src/lib/lifecycle.ts"), "utf8");
  ok("campaign lifecycle stages derived", /campaignStage/.test(lc) && /closing/.test(lc) && /stageAcceptsApplications/.test(lc));
  ok("brief version fingerprint recorded on application", /briefVersion/.test(lc) &&
    readFileSync(join(root, "src/app/campaigns/[id]/page.tsx"), "utf8").includes("briefVersion: briefVersion(c!)"));
  ok("triage disputes/reports first", /dispute: 1, report: 1, ticket: 2/.test(lc) && /[Ii]nternal ordering only/.test(lc));
  const content = readFileSync(join(root, "src/lib/content.ts"), "utf8");
  for (const slug of ["create-account","verification","apply-campaign","create-campaign","payouts","disputes","account-settings",
                      "per-million-views-pricing","niches-cheapest-reach","get-verified-faster","choosing-creators-by-district","held-payments-explained"])
    ok(`hi/ne body for ${slug}`, content.includes(`"${slug}": {`));
}


// 3d) Iteration 13: offer is not an order, no paid placement, export
// excludes secrets, deletion is a stepped request (never instant erase).
{
  const deals = readFileSync(join(root, "src/lib/deals.ts"), "utf8");
  ok("offer is not an order / no money moves", /An offer is not an order and no money moves/.test(deals));
  ok("offer rounds capped", /MAX_OFFER_ROUNDS = 5/.test(deals) && /counterOffer/.test(deals));
  ok("no paid placement stated", /No paid placement: nobody can pay to rank higher/.test(deals));
  ok("export excludes passwords/secrets", /Passwords and payment secrets are never stored or exported/.test(deals));
  ok("deletion keeps held money safe", /held money is never deleted/.test(deals));
  ok("offer recorded on owner doc + thread", /offersSent/.test(readFileSync(join(root,"src/lib/store.ts"),"utf8")));
}


// 3e) Iteration 14: portfolio cap/https, repeat = new order at current
// price, age self-declaration, brief scan flags but never approves.
{
  const sh = readFileSync(join(root, "src/lib/showcase.ts"), "utf8");
  ok("portfolio capped at 3 (reference pattern)", /MAX_PORTFOLIO = 3/.test(sh));
  ok("portfolio https-only, local hosts rejected", /u\.protocol !== "https:"/.test(sh) && /localhost/.test(sh));
  ok("portfolio does not verify views", /do not verify view counts/.test(sh));
  ok("repeat order is new order, current price", /brand-new order at the creator's current package/.test(sh) && /repeat=1/.test(sh));
  ok("age is self-declaration not ID check", /self-declaration, not an ID check/.test(sh));
  ok("brief scan never approves", /a clean\s*"?\s*\+?\s*"?scan does not approve|not a legal decision/.test(sh) && /scanBrief/.test(sh));
  ok("safety flags recorded on campaign", /safetyFlags:scanBrief/.test(readFileSync(join(root,"src/app/dashboard/create-campaign/page.tsx"),"utf8")));
  ok("age attestation recorded on signup", /ageAttested: true/.test(readFileSync(join(root,"src/app/signup/page.tsx"),"utf8")));
  ok("portfolio saved on creator doc", /portfolio: normalisePortfolio/.test(readFileSync(join(root,"src/lib/store.ts"),"utf8")));
}


// 3f) Iteration 15: masked payout registry (full number never stored),
// security centre honesty, compare estimate, clone copies no money/orders.
{
  const ac = readFileSync(join(root, "src/lib/account.ts"), "utf8");
  ok("payout registry stores masked only", /full account number is never stored/.test(ac) && /masked\.includes\("•"\)/.test(ac));
  ok("BD mobile validation for wallets", /01\[3-9\]/.test(ac) && /MAX_PAYOUT_METHODS = 5/.test(ac));
  ok("security never asks PIN/OTP", /never ask for your bKash\/Nagad PIN, OTP/.test(ac));
  ok("sign-out-everywhere not claimed", /not enabled yet, so it is not offered/.test(ac));
  ok("compare per-million is estimate", /not a promise of views or earnings/.test(ac) && /estPerMillion/.test(ac));
  ok("clone copies no applications/orders/money", /copies no applications, orders or money/.test(ac) && /cloneDraft/.test(ac));
  ok("payout methods on owner doc", /payoutMethods: normalisePayoutMethods/.test(readFileSync(join(root,"src/lib/store.ts"),"utf8")));
  ok("security panel wired in settings", /SecurityPanel/.test(readFileSync(join(root,"src/app/dashboard/settings/page.tsx"),"utf8")));
  ok("compare wired in pipeline", /ApplicantCompare/.test(readFileSync(join(root,"src/app/dashboard/pipeline/page.tsx"),"utf8")));
}

// 3g) Iteration 16: withdraw only while open, asset pack https/hex,
// statement demo-labelled in file, cancel request is not a cancellation.
{
  const ct = readFileSync(join(root, "src/lib/control.ts"), "utf8");
  ok("withdraw only while application open", /canWithdraw/.test(ct) && /use the order room instead/.test(ct));
  ok("asset pack https + hex validation", /u\.protocol === "https:"/.test(ct) && /assetErrColour/.test(ct));
  ok("asset pack normalised on campaign read", /assetPack: normaliseAssetPack\(d\.assetPack\)/.test(readFileSync(join(root,"src/lib/store.ts"),"utf8")));
  ok("statement demo labelled in file", /DEMO statement — sample data only/.test(ct) && /statementCsv/.test(ct));
  ok("cancel request is not a cancellation", /A cancellation request is not a cancellation/.test(ct) && /nothing is refunded automatically/.test(ct));
  ok("cancel preview by stage", /cancelStageBefore/.test(ct) && /cancelStageDispute/.test(ct));
  ok("withdraw wired in applications", /WithdrawButton/.test(readFileSync(join(root,"src/app/dashboard/applications/page.tsx"),"utf8")));
  ok("cancel panel wired in order room", /CancelRequestPanel/.test(readFileSync(join(root,"src/app/dashboard/orders/[id]/page.tsx"),"utf8")));
}

// 3h) Iteration 16 addendum (Qwen Cycle 2 Round 2): no public split %,
// role-split signup, sandbox gate, brand verification/appeal states.
{
  const calc = readFileSync(join(root, "src/components/calc.tsx"), "utf8");
  const est = readFileSync(join(root, "src/components/estimators.tsx"), "utf8");
  ok("calculator has no public creator-share split", !/creatorPct|Creator share/.test(calc) && !/share=/.test(calc));
  ok("earnings estimator has no public split", !/Creator share|ee-share/.test(est) && /earnGrossNote/.test(est));
  const ct = readFileSync(join(root, "src/lib/control.ts"), "utf8");
  ok("split agreed privately note", /agreed privately per campaign/.test(ct));
  ok("sandbox blocks real-session writes", /isDemoBlockedAction/.test(ct) && /Sandbox demo/.test(ct));
  ok("verification states + appeal", /appeal_pending/.test(ct) && /canAppeal/.test(ct) && /not a promise/.test(ct));
  ok("ownership linked is not owned", /linked_unchecked/.test(ct) && /never "owned"/.test(ct));
  ok("payout name-match states", /payoutNameMatch/.test(ct) && /needs_check/.test(ct));
  const signup = readFileSync(join(root, "src/app/signup/page.tsx"), "utf8");
  ok("brand signup asks no handle/niche", /brandSignupNote/.test(signup) && /role === "brand" \?/.test(signup));
  ok("sandbox gate wired in dash shell", /isDemoBlockedAction/.test(readFileSync(join(root,"src/components/dash.tsx"),"utf8")));
  ok("brand trust panel wired in profile", /BrandTrustPanel/.test(readFileSync(join(root,"src/app/dashboard/profile/page.tsx"),"utf8")));
}

// 3i) Iteration 17: structured revisions, delivery/extension honesty,
// package revisions, Qwen C2R3 trust fencing (direct route, proof
// standard, dispute pro-rata preview, report extras, brand gate).
{
  const dv = readFileSync(join(root, "src/lib/delivery.ts"), "utf8");
  ok("revision request moves no money", /not release or refund held money|does not release/.test(dv) && /canRequestRevision/.test(dv));
  ok("revision reasons structured", /logo_not_visible/.test(dv) && /disclosure_missing/.test(dv) && /validateRevision/.test(dv));
  ok("overdue is display state not refund", /does not by itself refund or release/.test(dv) && /deliveryState/.test(dv));
  ok("extension request is not approval", /An extension request is not an approval/.test(dv) && /original deadline stays/.test(dv));
  ok("package revisions creator-set, capped", /MAX_PACKAGE_REVISIONS = 10/.test(dv) && /does not invent a cap/.test(dv));
  ok("direct route fenced, personal bKash warned", /personal bKash\/Nagad number directly is outside held/.test(dv) && /cannot refund money it never held/.test(dv));
  ok("proof standard Day0/3/7 native analytics", /PROOF_STANDARD_KEYS/.test(dv) && /native platform analytics/.test(dv) && /proofStdKeepLive/.test(dv));
  ok("dispute pro-rata is preview not decision", /proRataPreview/.test(dv) && /not the dispute decision/.test(dv) && /appeal with new evidence/.test(dv));
  ok("report urgency/freeze/evidence validation", /REPORT_URGENCY/.test(dv) && /validateReportExtra/.test(dv) && /does not by itself freeze/.test(dv));
  const order = readFileSync(join(root, "src/app/dashboard/orders/[id]/page.tsx"), "utf8");
  ok("revision+delivery panels wired in order room", /RevisionPanel/.test(order) && /DeliveryPanel/.test(order) && /revisionRequests:next/.test(order));
  ok("direct warning + proof standard + dispute preview wired", /DirectRouteWarning/.test(order) && /ProofStandardChecklist/.test(order) && /DisputePreview/.test(order));
  ok("direct warning at checkout", /DirectRouteWarning/.test(readFileSync(join(root, "src/app/checkout/page.tsx"), "utf8")));
  ok("brand verification gate preview in create-campaign", /brandGateTitle/.test(readFileSync(join(root, "src/app/dashboard/create-campaign/page.tsx"), "utf8")));
  const rep = readFileSync(join(root, "src/app/report/page.tsx"), "utf8");
  ok("report ID/urgency/freeze wired", /repTargetId/.test(rep) && /freezeRequested/.test(rep) && /validateReportExtra/.test(rep));
  ok("checkout sets deliveryDate + revisionsIncluded", /deliveryDate:/.test(readFileSync(join(root, "src/app/checkout/page.tsx"), "utf8")));
  ok("no public split reintroduced", !/creatorPct|Creator share/.test(readFileSync(join(root, "src/components/calc.tsx"), "utf8")));
}

// 3j) Iteration 17 addendum (Qwen C2R4): evidence authenticity,
// counted-views formula, auto-approval safeguards, keep-live preview,
// revision escalation, fraud specificity, no-show edge. No locks.
{
  const ev = readFileSync(join(root, "src/lib/evidence.ts"), "utf8");
  ok("evidence ladder API/native first, screenshot last", /EVIDENCE_LADDER_KEYS/.test(ev) && /screenshot alone never/.test(ev));
  ok("duplicate fingerprint preview", /evidenceFingerprint/.test(ev) && /isDuplicateEvidence/.test(ev) && /Not a security hash/.test(ev));
  ok("counted formula transparent", /COUNTED_FORMULA/.test(ev) && /highest dated verified count/.test(ev));
  ok("over-delivery never auto-charges", /never auto-charges beyond the order amount/.test(ev) && /shortfallPreview/.test(ev));
  ok("auto-approval not live, window owner-open", /Auto-approval is not live/.test(ev) && /window length stays an owner decision/.test(ev));
  ok("keep-live clawback preview, no penalty locked", /No clawback rule or penalty is set yet/.test(ev));
  ok("revision escalation, cap not invented", /revisionEscalation/.test(ev) && /does not invent a cap/.test(ev));
  ok("fraud reasons specific, flag not verdict", /FRAUD_REASON_KEYS/.test(ev) && /not a verdict/.test(ev));
  ok("no-show display state, no auto refund", /noShowState/.test(ev) && /does not by itself refund/.test(ev));
  const order = readFileSync(join(root, "src/app/dashboard/orders/[id]/page.tsx"), "utf8");
  ok("evidence/counted/auto panels wired", /EvidencePanel/.test(order) && /CountedViewsPanel/.test(order) && /AutoApprovalPanel/.test(order) && /NoShowNote/.test(order));
}

// 4) Live routes + Firestore guest probes (opt-in: --live).
if (live) {
  const paths = ["/", "/creators", "/campaigns", "/categories", "/pricing", "/calculator",
    "/blog", "/help", "/trust", "/status", "/report", "/claims", "/referral", "/help/payouts", "/blog/per-million-views-pricing", "/campaigns/demo-c1", "/rahimuddin", "/dashboard/settings", "/dashboard/profile", "/dashboard/orders", "/dashboard/earnings", "/dashboard/pipeline", "/dashboard/applications", "/dashboard/create-campaign", "/dashboard/packages", "/dashboard/orders/ORD-1002", "/checkout?creator=rahimuddin&pkg=standard&repeat=1", "/login", "/signup", "/sitemap.xml", "/robots.txt"];
  for (const p of paths) {
    try {
      const r = await fetch(BASE + p, { redirect: "manual" });
      ok(`live ${p}`, r.status === 200, `HTTP ${r.status}`);
    } catch (e) { ok(`live ${p}`, false, String(e.message || e)); }
  }
  const fsBase = "https://firestore.googleapis.com/v1/projects/bhuiyan-96435/databases/(default)/documents";
  const probes = [["campaigns", 200], ["reviews", 200], ["users", 403], ["orders", 403]];
  for (const [col, want] of probes) {
    try {
      const r = await fetch(`${fsBase}/${col}?pageSize=1`);
      ok(`firestore guest ${col}`, r.status === want, `HTTP ${r.status}, want ${want}`);
    } catch (e) { ok(`firestore guest ${col}`, false, String(e.message || e)); }
  }
} else {
  console.log("SKIP  live checks (run with --live)");
}

console.log(fails ? `\n${fails} FAIL(s)` : "\nALL PASS");
process.exit(fails ? 1 : 0);
