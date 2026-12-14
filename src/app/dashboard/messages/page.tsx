"use client";
// Iteration 74 Messages — Ajgubi two-pane pattern: conversation list
// with search (left) + chat pane (right). Iftopia is the only
// conversation (owner-locked: AI replaces Messages/support); no
// brand messaging.
import { useState } from "react";
import { DashShell } from "@/components/dash";
import { IftopiaChat } from "@/components/mascot";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
import { Empty74, Search74 } from "@/components/ajgubi74";

export default function P() {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(true);
  const match = !q || "iftopia".includes(q.toLowerCase());
  return (
    <DashShell title={t("messages74")} sub={t("hello58")}>
      <div className="msg74">
        <div className="msg74-list">
          <Search74 value={q} onChange={setQ} placeholder={t("searchConv74")} label={t("searchConv74")} />
          {match
            ? <button type="button" className="msg74-conv" aria-pressed={open} onClick={() => setOpen(true)}>
                <span className="step74-ico"><LineIcon name="sparkles" size={20} /></span>
                <span><b>Iftopia</b><small>{t("mascotChat")}</small></span>
              </button>
            : <Empty74 icon="chat" title={t("noConv74")} />}
        </div>
        <div className="msg74-pane">
          {open
            ? <div className="ifto58-page"><IftopiaChat full /></div>
            : <Empty74 icon="chat" title={t("selectConv74")} />}
        </div>
      </div>
    </DashShell>
  );
}
