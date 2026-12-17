# Candidate manifest — iteration 347

Base: GitHub main i346 (5049609ced0c), merged on top, nothing overwritten.

Owner removals:
- Splash: small loading line/bar under mascot removed entirely; mascot + Iftopia wordmark only (src/components/splash.tsx, splash314-bar render removed).
- Floating mascot: small "AI" text badge/popup removed; clean transparent mascot only, no AI label (src/components/mascot.tsx, ifto180-ai span removed, aria-label cleaned).

Files: src/components/splash.tsx, src/components/mascot.tsx, src/lib/build.ts, docs/candidate-manifest-347.md.

Note: landed on top of parallel i348; iteration bumped to 349 in follow-up batch.
