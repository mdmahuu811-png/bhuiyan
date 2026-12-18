import { redirect } from "next/navigation";
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const u = new URLSearchParams({ view: "orders" });
  const tb = sp.tab || sp.otab; if (typeof tb === "string" && tb) u.set("otab", tb);
  if (typeof sp.q === "string" && sp.q) u.set("q", sp.q);
  redirect(`/dashboard/my-work?${u}`);
}
