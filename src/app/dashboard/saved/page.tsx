import { redirect } from "next/navigation";
// Iteration 74: Saved is a tab inside Campaigns (saved campaigns).
export default function P() { redirect("/dashboard/campaigns?tab=saved"); }
