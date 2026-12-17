import { redirect } from "next/navigation";
// i226 promoter-only: application review list is private ops, never public dashboard.
export default function P() { redirect("/dashboard/my-work?view=applications"); }
