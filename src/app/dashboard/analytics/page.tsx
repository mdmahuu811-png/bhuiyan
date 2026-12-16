import { redirect } from "next/navigation";
// i226 simplify: demo analytics/brand view removed; real money lives in Earnings.
export default function P() { redirect("/dashboard/earnings"); }
