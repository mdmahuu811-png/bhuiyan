import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Earnings & Cancellations — Iftopia", description: "What happens to promoter earnings if a campaign is cancelled, proof is rejected, or counted views are disputed." };
export default function RefundPolicy() {
  return (
    <div className="prose">
      <h1>Earnings &amp; Cancellations</h1>
      <p><em>Last updated: December 2026. Plain-language summary — the <Link href="/terms" style={{ color: "var(--purple)", fontWeight: 700 }}>Terms of Service</Link> govern in case of conflict. Final legal terms are being prepared with counsel. Full text in English with a Bangla summary; Hindi and Nepali summaries are not available yet.</em></p>
      <p>Iftopia does not take company deposits or payments on this website, so there is no on-site deposit to refund. Companies arrange campaigns with Iftopia privately; this page explains what happens to <b>promoter earnings</b>.</p>
      <h2>Campaign cancelled before you post</h2>
      <p>If a campaign is cancelled before you are selected or before you post, no earnings are created for that campaign and nothing is owed for work that was not posted. Your application simply closes.</p>
      <h2>After you post</h2>
      <p>Cancelling after you post does not by itself erase counted views that were already reviewed; they stay in Pending or Available unless the proof or views are found invalid, with the reason shown. Submit the live post link as proof. Earnings are based on counted views at the campaign rate in US dollars ($), move from Pending to Available after review, and can then be requested from Payment Overview to bKash, Nagad or Binance.</p>
      <h2>Proof rejected or views disputed</h2>
      <p>If proof is rejected or counted views look wrong, you see the reason in your order. Raise it from the order or contact support with the live link and screenshots; Iftopia reviews the evidence and replies with the outcome. Fake views, bots or misleading proof can remove the result, with the reason shown. If a count is corrected after review, the earnings are recalculated from the corrected counted views. Pending earnings are not paid money yet.</p>
      <h2>If a payout request fails</h2>
      <p>A failed payout request pays nothing out. Check the status in Payment Overview; once the amount shows back in Available you can request again. No payout timeline, minimum or fee is promised on this page — anything that applies is shown in Payment Overview before you confirm.</p>
      <h2>বাংলা সারসংক্ষেপ</h2>
      <p>এই website-এ company deposit বা payment নেওয়া হয় না, তাই ফেরত দেওয়ার মতো on-site deposit নেই। Post করার আগে campaign বাতিল হলে earning তৈরি হয় না। Post করার পর live link proof দিলে counted views অনুযায়ী US dollar-এ earning Pending থেকে Available হয়; Payment Methods থেকে bKash, Nagad বা Binance-এ payout চাওয়া যায়। Proof reject হলে order-এ কারণ দেখা যায়; প্রমাণ দিয়ে আবার জানানো যায়, count ঠিক হলে earning আবার হিসাব হয়। Pending earning এখনো paid টাকা নয়। Payout request fail হলে কিছুই payout হয় না; টাকা Available-এ ফিরলে আবার request করা যায়।</p>
    </div>
  );
}
