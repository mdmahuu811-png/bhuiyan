import { redirect } from "next/navigation";
// i402 server redirect: old deep links never flash blank white
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const u = new URLSearchParams({ view: "applications" });
  const tb = sp.tab || sp.atab; if (typeof tb === "string" && tb) u.set("atab", tb);
  redirect(`/dashboard/my-work?${u}`);
}
