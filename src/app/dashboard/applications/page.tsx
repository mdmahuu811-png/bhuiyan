import { redirect } from "next/navigation";
// Iteration 74: My Applications is a tab inside Campaigns.
export default function P() { redirect("/dashboard/campaigns?tab=applications"); }
