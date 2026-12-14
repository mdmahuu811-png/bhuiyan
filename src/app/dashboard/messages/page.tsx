"use client";
// Iftopia replaces Messages (owner-locked): one clean Mino-style
// chat only. No demo lists, no templates, no option lists.
import { DashShell } from "@/components/dash";
import { IftopiaChat } from "@/components/mascot";
import { useLang } from "@/lib/i18n";
export default function P() {
  const { t } = useLang();
  return (
    <DashShell title={t("mascotChat")} sub={t("hello58")}>
      <div className="ifto58-page"><IftopiaChat full /></div>
    </DashShell>
  );
}
