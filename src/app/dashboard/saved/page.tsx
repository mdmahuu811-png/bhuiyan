import { redirect } from "next/navigation";
// Iteration 74: Saved is a tab inside Campaigns (saved campaigns).
export default function P() { redirect("/dashboard/campaigns?saved=1"); }
// i394 saved=1 is what Browse reads
