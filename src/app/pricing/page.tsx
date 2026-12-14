import Link from "next/link";
import { PageHero, Faq, T } from "@/components/ui";
import ViewsCalculator from "@/components/calc";
import { EscrowPipeline } from "@/components/widgets";
import { PaymentRoutes } from "@/components/money";
import { RailFencingPanel, FeeTaxPanel, ProBillingPanel } from "@/components/ops18";
import { EnterprisePanel, RegionalPanel } from "@/components/ops19";
import { ADVANCE_OPTIONS, CREATOR_FEE, PAYOUT } from "@/lib/routes";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Pricing — bhuiyan Logo Promotion Marketplace", description: "Free and Pro promoter plans and per-million-views earnings. Campaigns posted by Bhuiyan." };

const plans = [
  { name: "Creator Free", amt: "৳0", per: "forever", hot: false, cta: "Join free", href: "/signup?role=creator",
    feats: ["Public creator profile", "3 portfolio items", "Apply to live campaigns", "Held-payment process (see routes below)", "Withdraw to bKash / Nagad / Rocket / UPI / Binance / Bank account"] },
  { name: "Creator Pro", amt: "৳999", per: "per year (preview)", hot: true, cta: "Go Pro", href: "/signup?role=creator",
    feats: ["Everything in Free", "Unlimited portfolio", "More packages", "Pro never buys search position or match score", "Media kit + analytics"] },
  { name: "Promoter earnings", amt: "Per 1M views", per: "rate shown on each campaign", hot: false, cta: "Browse campaigns", href: "/campaigns",
    feats: ["Campaigns posted by Bhuiyan only", "Apply, work, submit live-link proof", "Views counted from the live post", "Paid per million counted views", "Your own status only — lists stay private"] },
];
export default function PricingPage() {
  return (
    <>
      <PageHero title="Pricing" sub="Free to join. Bhuiyan posts every campaign; promoters earn per million counted views from the live post. The per-million rate is shown on each campaign before you apply." />
      <section className="sec" style={{ paddingTop: 56 }}>
        <div className="wrap">
          <div className="grid3">
            {plans.map((p) => (
              <article key={p.name} className={`card plan ${p.hot ? "hot" : ""}`}>
                <h3>{p.name}</h3>
                <div className="amt">{p.amt}</div>
                <p style={{ opacity: .8, marginTop: -8 }}>{p.per}</p>
                <ul>{p.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                <Link href={p.href} className={`btn ${p.hot ? "btn-lime" : "btn-purple"}`} style={{ width: "100%" }}>{p.cta}</Link>
              </article>))}
          </div>
          <p style={{ color: "var(--gray)", textAlign: "center", marginTop: 22 }}>
            First creator job is fee-free; after that an illustrative {CREATOR_FEE.illustrativePct}% platform fee applies to creator earnings (final fee shown before any order is confirmed).
            Pay & withdraw: {PAYOUT.methods.join(" · ")}.
          </p>
          <p style={{ color: "var(--gray)", textAlign: "center", marginTop: 28 }}><T k="price50" /></p>
          <div style={{ margin: "24px 0 40px" }}><ViewsCalculator /></div>
          <details className="fold49"><summary><T k="details50" /></summary>
          <RailFencingPanel />
          <FeeTaxPanel />
          <ProBillingPanel />
          <EnterprisePanel />
          <RegionalPanel />
          <PaymentRoutes />
          <EscrowPipeline /></details>
          <div className="sec-head" style={{ marginTop: 64 }}><h2>Pricing FAQ</h2></div>
          <Faq items={[
            { q: "What is the per-million-views rate?", a: "It is agreed per campaign between brand and creator, based on category, district and average views. Use the calculator above with your own rate to model any deal before committing." },
            { q: "Who posts the campaigns?", a: "Bhuiyan posts every campaign personally. Promoters browse, apply, work, submit proof and get paid per million counted views." },
            { q: "When do creators get paid?", a: "After proof approval, earnings move to the wallet and can be withdrawn to bKash, Nagad, Rocket, UPI, Binance or bank account from the minimum amount shown in Earnings." },
          ]} />
        </div>
      </section>
    </>
  );
}
