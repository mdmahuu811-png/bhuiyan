import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Creator Rules — bhuiyan", description: "Rules for creators: honest stats, proof, deadlines, no bought views, on-platform payment." };
export default function CreatorRules() {
  return (
    <div className="prose">
      <h1>Creator Rules</h1>
      <p><em>Last updated: December 2026. Breaking these rules can remove your verified badge or account.</em></p>
      <h2>Honest profile</h2>
      <p>Use your real platform links, real follower and average-view numbers, and your own portfolio. Bought followers, bought views, or someone else&apos;s content means removal.</p>
      <h2>Deliver what you promised</h2>
      <p>Logo placement, seconds on screen, mentions and delivery date follow the agreed brief. Submit the live post link as proof in the order room on the same day you post.</p>
      <h2>One brand per video</h2>
      <p>Do not place a competitor&apos;s logo in the same video as a paid placement, and disclose paid promotion where the platform requires it.</p>
      <h2>Stay on-platform</h2>
      <p>Chat, proof and payment stay inside bhuiyan. Asking a brand to pay outside removes held-payment protection for both sides and breaks these rules.</p>
      <h2>Deadlines & ratings</h2>
      <p>Missed deadlines and unanswered order-room messages lower your rating and match score. If life happens, message the brand early — honest communication protects your account.</p>
      <h2>বাংলা সারসংক্ষেপ</h2>
      <p>আসল লিংক ও সৎ সংখ্যা দিন, কেনা ভিউ নয়। ব্রিফ অনুযায়ী লোগো বসিয়ে একই দিনে লাইভ লিংক প্রুফ দিন। এক ভিডিওতে প্রতিদ্বন্দ্বী ব্র্যান্ড নয়। চ্যাট ও পেমেন্ট প্ল্যাটফর্মের ভেতরেই রাখুন।</p>
      <p><Link href="/signup?role=creator" className="btn btn-lime">Join as a creator</Link></p>
    </div>
  );
}
