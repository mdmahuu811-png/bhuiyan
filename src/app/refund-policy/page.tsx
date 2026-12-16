import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Earnings & Cancellations — Iftopia", description: "What happens to promoter earnings if a campaign is cancelled, proof is rejected, or counted views are disputed." };
export default function RefundPolicy() {
  return (
    <div className="prose">
      <h1>Earnings &amp; Cancellations</h1>
      <p><em>Last updated: December 2026. Plain-language summary — the <Link href="/terms" style={{ color: "var(--purple)", fontWeight: 700 }}>Terms of Service</Link> govern in case of conflict. Final legal terms are being prepared with counsel.</em></p>
      <p>Iftopia does not take company deposits or payments on this website, so there is no on-site deposit to refund. Companies arrange campaigns with Iftopia privately; this page explains what happens to <b>promoter earnings</b>.</p>
      <h2>Campaign cancelled before you post</h2>
      <p>If a campaign is cancelled before you are selected or before you post, no earnings are created for that campaign and nothing is owed for work that was not posted. Your application simply closes.</p>
      <h2>After you post</h2>
      <p>Submit the live post link as proof. Earnings are based on counted views at the campaign rate in US dollars ($), move from Pending to Available after review, and can then be requested from My Wallet to bKash, Nagad or Binance.</p>
      <h2>Proof rejected or views disputed</h2>
      <p>If proof is rejected or counted views look wrong, you see the reason in your order. Raise it from the order or contact support with the live link and screenshots; Iftopia reviews the evidence and replies with the outcome. Fake views, bots or misleading proof can remove the result.</p>
      <h2>বাংলা সারসংক্ষেপ</h2>
      <p>এই website-এ company deposit বা payment নেওয়া হয় না, তাই ফেরত দেওয়ার মতো on-site deposit নেই। Post করার আগে campaign বাতিল হলে earning তৈরি হয় না। Post করার পর live link proof দিলে counted views অনুযায়ী US dollar-এ earning Pending থেকে Available হয়; My Wallet থেকে bKash, Nagad বা Binance-এ payout চাওয়া যায়। Proof reject হলে order-এ কারণ দেখা যায়; প্রমাণ দিয়ে আবার জানানো যায়।</p>
    </div>
  );
}
