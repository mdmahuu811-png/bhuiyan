// Owner 22:04: Portfolio removed from sidebar — work samples live
// inside Profile; old route redirects there.
import { redirect } from "next/navigation";
export default function P() { redirect("/dashboard/profile"); }
