import { redirect } from "next/navigation";
// i226 simplify: demo analytics/brand view removed; real money lives in Payment Overview.
export default function P() { redirect("/dashboard/payment"); }
