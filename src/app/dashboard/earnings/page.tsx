import { redirect } from "next/navigation";
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  redirect(sp.payout === "1" ? "/dashboard/payment?payout=1" : "/dashboard/payment");
}
