import { redirect } from "next/navigation";
// i402 legacy /apply/<id> never dead-ends as reserved username: canonical apply route preserves campaign.
export default async function ApplyRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/campaigns/${encodeURIComponent(id)}/apply`);
}
