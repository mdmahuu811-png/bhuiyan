"use client";
// Registered Iftopia route (Duck QA: was 404). Same clean chat;
// /dashboard/messages kept working. Language English, Bangla,
// Hindi, Nepali.
import { DashShell } from "@/components/dash";
import { IftopiaChat } from "@/components/mascot";
import { useLang } from "@/lib/i18n";
export default function P() {
  const { t } = useLang();
  return (
    <DashShell title={t("mascotChat")} sub={t("iftoPage64")}>
      <div className="ifto58-page"><IftopiaChat full /></div>
    </DashShell>
  );
}
