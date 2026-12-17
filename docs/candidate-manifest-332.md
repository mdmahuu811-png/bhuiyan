# Candidate manifest 332 — Batch1 My Work merge
Base: GitHub head i331 70842d3c5c40 = live checked before edit/push.
- My Applications + My Orders merged into /dashboard/my-work, Applications|Orders segmented tabs inside, sub-tabs ?atab=/?otab= (no ?tab= collision).
- Selected/completed/paid application deduped against its order (shows once as order).
- Sidebar one My Work item; mobile tab bar Browse/My Work/Earnings/More; badge action-needed only (proof due/revision/dispute).
- Old /dashboard/applications and /dashboard/orders list routes redirect to My Work views (tab/q preserved); /dashboard/orders/[id] detail unchanged.
- Deep links updated: campaigns, campaign detail, pipeline, manifest shortcut, mascot hrefs, admin notification hrefs (stored old hrefs still redirect).
- i18n extra332 en/bn/hi/ne.
NOT in this batch (owner one-by-one): Payment merge, instruction-text removal.
