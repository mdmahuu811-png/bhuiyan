import Link from "next/link";
import type { Metadata } from "next";
import { TERMS_PREVIEW_VERSION } from "@/lib/legal"; // i317 shared preview version marker
export const metadata: Metadata = { title: "Promoter Rules — Iftopia", description: "Rules for promoters: honest stats, proof, deadlines, no bought views, payout in US dollars." };
export default function CreatorRules() {
  return (
    <div className="prose">
      <h1>Promoter Rules</h1>
      <p><em>Last updated: December 2026 (preview version {TERMS_PREVIEW_VERSION} — final legal terms are being prepared with counsel). The full text below is in English; the Bangla, Hindi and Nepali texts are summaries only. Breaking these rules can remove your verified badge or account, with the reason shown to you.</em></p>
      <h2>Honest profile</h2>
      <p>Use your real Facebook, TikTok or YouTube channel links and real follower and average-view numbers. Bought followers, bought views, or someone else&apos;s content means removal. Bought, automated or manipulated views include bots, view farms, paid fake engagement and repeated self-viewing loops — only genuine audience views can be counted.</p>
      <h2>Deliver what the campaign asks</h2>
      <p>Logo placement, seconds on screen, mentions and delivery date follow the campaign brief shown before you apply. Submit the live post link as proof in your order on the same day you post, unless the campaign brief sets a different proof deadline — the brief shown before you apply governs. Views are counted from the live post link; screenshots support the record but never replace the live link.</p>
      <h2>One campaign logo per video</h2>
      <p>Do not place a competing logo in the same video as a paid placement, and disclose paid promotion where the platform requires it.</p>
      <h2>Earnings stay clear</h2>
      <p>You earn in US dollars ($) per million counted views at the campaign rate. Earnings move from Pending to Available after proof review; request payout from Payment Overview to bKash, Nagad or Binance only. Never pay anyone to join a campaign or to release a payout.</p>
      <h2>If you disagree with a decision</h2>
      <p>If proof is rejected, views are removed or your badge is taken away, the reason is shown in your order or account. You can dispute it from the order or through support with evidence (the live link, screenshots, messages); Iftopia reviews the evidence and replies with the outcome. If the evidence shows a mistake, the decision is corrected and a badge or earnings taken away in error are restored. No decision timeline is promised on this page.</p>
      <h2>Deadlines &amp; communication</h2>
      <p>Missed deadlines and unanswered messages can affect future selection. If life happens, message early through support — honest communication protects your account.</p>
      <h2>বাংলা সারসংক্ষেপ</h2>
      <p>আসল channel link ও সৎ সংখ্যা দিন, কেনা views নয়। Campaign brief অনুযায়ী logo বসিয়ে একই দিনে live link proof দিন। এক video-তে প্রতিদ্বন্দ্বী logo নয়। Earning US dollar-এ, প্রতি million counted views-এ; Pending থেকে Available হলে Payment Methods থেকে bKash, Nagad বা Binance-এ payout চান। সিদ্ধান্তে আপত্তি থাকলে order বা সাপোর্টে প্রমাণসহ জানান; ভুল প্রমাণিত হলে সিদ্ধান্ত ঠিক করা হয়।</p>
      <h2>हिन्दी सारांश</h2>
      <p>असली channel link और ईमानदार आंकड़े दें, खरीदे हुए views नहीं। Campaign brief के अनुसार logo लगाकर उसी दिन live link proof दें। एक video में प्रतिद्वंद्वी logo नहीं। कमाई US dollar में, प्रति million counted views; Pending से Available होने पर Payment Methods से bKash, Nagad या Binance पर payout मांगें। फैसले पर आपत्ति हो तो order या support में सबूत के साथ बताएं; गलती साबित हो तो फैसला ठीक किया जाता है।</p>
      <h2>नेपाली सारांश</h2>
      <p>वास्तविक channel link र इमानदार संख्या दिनुहोस्, किनेका views होइन। Campaign brief अनुसार logo राखेर त्यही दिन live link proof दिनुहोस्। एउटा video मा प्रतिस्पर्धी logo होइन। आम्दानी US dollar मा, प्रति million counted views; Pending बाट Available भएपछि Payment Overview बाट bKash, Nagad वा Binance मा payout माग्नुहोस्। निर्णयमा आपत्ति भए order वा support मा प्रमाणसहित जानकारी दिनुहोस्; गल्ती प्रमाणित भए निर्णय सच्याइन्छ।</p>
      <p><Link href="/signup" className="btn btn-lime">Join as a promoter</Link></p>
    </div>
  );
}
