import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Refund Policy — bhuiyan", description: "When held campaign money is refunded: before a creator starts, disputes and timelines." };
export default function RefundPolicy() {
  return (
    <div className="prose">
      <h1>Refund Policy</h1>
      <p><em>Last updated: December 2026. Plain-language summary — the <Link href="/terms" style={{ color: "var(--purple)", fontWeight: 700 }}>Terms of Service</Link> govern in case of conflict.</em></p>
      <h2>Before a creator is selected / work starts</h2>
      <p>If you request a refund before a creator is picked or starts work, the held advance is refunded in full to your original payment method within 7 working days. The campaign stops when the refund is requested.</p>
      <h2>After work starts</h2>
      <p>Once a creator has started or delivered, refunds are decided through the dispute process. Both sides submit evidence in the order room (live link, screenshots, messages) and the platform decides fairly based on the brief that was agreed.</p>
      <h2>Creator does not deliver</h2>
      <p>If a creator misses the delivery date without posting, the held amount for that order is refundable to the brand, and the creator&apos;s rating is affected.</p>
      <h2>How to request</h2>
      <p>Open the order in your dashboard and choose “Request refund”, or contact support with your order reference. Never arrange refunds outside the platform — held-payment protection only applies inside.</p>
      <h2>বাংলা সারসংক্ষেপ</h2>
      <p>ক্রিয়েটর বাছাই/কাজ শুরুর আগে রিফান্ড চাইলে হেল্ড অগ্রিম পুরোটা ৭ কর্মদিবসের মধ্যে ফেরত। কাজ শুরুর পর বিরোধ প্রক্রিয়ায় অর্ডার রুমের প্রমাণ দেখে সিদ্ধান্ত হয়। ক্রিয়েটর ডেলিভারি না দিলে টাকা ফেরতযোগ্য।</p>
    </div>
  );
}
