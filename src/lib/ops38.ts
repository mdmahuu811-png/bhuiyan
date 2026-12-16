// Iteration 38 — Duck admin + security audits + ChatGPT UIUX-187 +
// Perplexity Round 207 dashboard home (208 running). Mistral v1.8 still
// waits on its message limit. Locked: Iftopia; wordmark v4 provisional;
// purple/lime chameleon exact; Mascot AI replaces Messages; white
// simplicity, nav NOT limited. Owner-open: rates/advance/contact/mascot
// name/domain/legal. Rails displayed (bKash/Nagad/Rocket/Upay/Bank/Card/
// Binance/OKX/UPI), displayed != enabled, bn/en/hi/ne, no pay/Blaze,
// RealMoney STRICT NO-GO.
export const ADM38 = [
  "Duck admin audit: demo records stay synthetic and segregated, no real payment, verification, dispute or export action runs from preview data",
  "Least-privilege task roles, sensitive queues restricted, no shared accounts; maker-checker means a distinct reviewer and never self-approval, every action audited with actor, action, time, reference and before-after",
  "Queues cover verification, campaigns, proof and views, disputes, support, reports and metric claims; unconfirmed priority, owner and SLA are marked unset, never invented overdue",
] as const;
export const SEC38 = [
  "Duck security audit: secure sign-in, stronger privileged authentication with MFA, session expiry and revocation, non-enumerating recovery, least-privilege maker-checker",
  "Contact, identity, attachments, secrets and logs stay minimised and restricted, retention is set before real records exist; uploads are constrained and scanned, links untrusted, no secrets in logs or analytics",
  "Monitoring and a named incident owner come before launch; fake-view and impersonation reports are allegations until reviewed, rate limits always keep a recovery path",
] as const;
export const DASH38 = [
  "Perplexity Round 207 creator and brand dashboard home: one plain next step first, honest states for applications, orders, proof and earnings, sample and demo values labelled and never shown as real balances",
  "ChatGPT UIUX-187 continues the provisional identity boundary: wordmark v4 and the locked purple/lime chameleon stay identity only, plain Iftopia accessible name, never a trust, verification or payment seal",
  "Round 208 is running and Mistral v1.8 still waits on its message limit; nothing is fabricated for either, dashboard numbers keep source and date provenance",
] as const;
export function adm38(copy: string): string {
  if (/self[- ]approv|approve my own/i.test(copy)) return "admin:self-approval-blocked";
  if (/shared account|export all/i.test(copy)) return "admin:unrestricted-blocked";
  return "admin:least-privilege-ok";
}
export function sec38(copy: string): string {
  if (/password in (log|analytics)|secret in log/i.test(copy)) return "security:secret-log-blocked";
  if (/no mfa|shared login/i.test(copy)) return "security:weak-auth-blocked";
  return "security:plain-ok";
}
export function dash38(copy: string): string {
  if (/guaranteed earnings|balance guaranteed/i.test(copy)) return "dashboard:guarantee-blocked";
  return "dashboard:honest-state-ok";
}
