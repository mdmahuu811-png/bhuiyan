import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Promoter Rules — Iftopia", description: "Rules for promoters: honest stats, proof, deadlines, no bought views, payout in US dollars." };
export default function CreatorRules() {
  return (
    <div className="prose">
      <h1>Promoter Rules</h1>
      <p><em>Last updated: December 2026. Breaking these rules can remove your verified badge or account.</em></p>
      <h2>Honest profile</h2>
      <p>Use your real Facebook, TikTok or YouTube channel links and real follower and average-view numbers. Bought followers, bought views, or someone else&apos;s content means removal.</p>
      <h2>Deliver what the campaign asks</h2>
      <p>Logo placement, seconds on screen, mentions and delivery date follow the campaign brief shown before you apply. Submit the live post link as proof in your order on the same day you post.</p>
      <h2>One campaign logo per video</h2>
      <p>Do not place a competing logo in the same video as a paid placement, and disclose paid promotion where the platform requires it.</p>
      <h2>Earnings stay clear</h2>
      <p>You earn in US dollars ($) per million counted views at the campaign rate. Earnings move from Pending to Available after proof review; request payout from My Wallet to bKash, Nagad or Binance only. Never pay anyone to join a campaign or to release a payout.</p>
      <h2>Deadlines &amp; communication</h2>
      <p>Missed deadlines and unanswered messages can affect future selection. If life happens, message early through support — honest communication protects your account.</p>
      <h2>বাংলা সারসংক্ষেপ</h2>
      <p>আসল channel link ও সৎ সংখ্যা দিন, কেনা views নয়। Campaign brief অনুযায়ী logo বসিয়ে একই দিনে live link proof দিন। এক video-তে প্রতিদ্বন্দ্বী logo নয়। Earning US dollar-এ, প্রতি million counted views-এ; Pending থেকে Available হলে My Wallet থেকে bKash, Nagad বা Binance-এ payout চান।</p>
      <p><Link href="/signup" className="btn btn-lime">Join as a promoter</Link></p>
    </div>
  );
}
