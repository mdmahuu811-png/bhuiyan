# Candidate manifest — iteration 316

Base: GitHub main e8d2bfd2d559 (i315 live, goiftopia.vercel.app). Parallel i312–i315 work preserved; only the files below change in this batch.

Changes (owner said upload, 2026-12-17):
- Accessible text: all 108 non-breaking-space escapes in src/lib/i18n.tsx replaced with regular spaces, so extracted/screen-reader text reads "counted views" / "million views" instead of concatenated words.
- Footer: "Marketplace" column renamed "Promoters" (en/bn/hi/ne); footer tagline no longer calls Iftopia a marketplace — campaigns are posted by Iftopia, promoters earn dollars from counted views.
- Funded wording: campaigns funded note now states funded is a status label only, no company deposit is held and no escrow is offered; sample campaigns never funded; viewing never reserves a slot.
- Reserved username parity: app list (src/lib/ops18.ts) comment-swallowed names verify/verified/premium/pro/promoter-rules actually restored; firestore.rules reservedUsername() now includes 'promoters' to match the app list.
- Iteration label 316 (src/lib/build.ts).

Locks kept: hero pill + headline, homepage FAQ 2 / full FAQ 5, splash 4s, payout bKash/Nagad/Binance USD only, promoter-only, purple/lime colours, no mobile redesign.

Status: OWNER-PENDING items unchanged (rates, advance %, contact, Firestore rules redeploy in console, first admin). Verdict: NO-GO for real financial/public acceptance until rules redeployed and signed-in/mobile/legal gates pass. NOT RUN: true-device mobile, signed-in human-eye.
