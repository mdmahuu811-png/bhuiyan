"use client";
import { useEffect, useState } from "react";
import type { Campaign } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import {
  CAMPAIGN_NEXT, CAMPAIGN_STAGES, briefChanges, briefSnapshot, briefVersion,
  campaignStage, orderNext, sortTriage, type BriefSnapshot, type TriageItem,
} from "@/lib/lifecycle";

const stageKey = (s: string) => "stage_" + s.replace("-", "_");

export function CampaignLifecycle({ c }: { c: Campaign }) {
  const { t } = useLang();
  const stage = campaignStage(c);
  const next = CAMPAIGN_NEXT[stage];
  const idx = CAMPAIGN_STAGES.indexOf(stage);
  const version = briefVersion(c);
  const [changes, setChanges] = useState<string[] | null>(null);

  // Device-side change notice: compare with the brief as last seen here.
  // Honest label — this is a device copy, not a server version history.
  useEffect(() => {
    try {
      const key = "bhuiyan-brief-" + c.id;
      const prev = JSON.parse(localStorage.getItem(key) || "null") as BriefSnapshot | null;
      const snap = briefSnapshot(c);
      if (prev) {
        const diff = briefChanges(prev, snap);
        if (diff.length) setChanges(diff);
      }
      localStorage.setItem(key, JSON.stringify(snap));
    } catch { /* storage unavailable — no notice, never a false claim */ }
  }, [c]);

  return (
    <section className="panel" style={{ marginBottom: 22 }} aria-label={t("lifecycle")}>
      <h3>🧭 {t("lifecycle")}</h3>
      <div className="stepsbar" aria-label={t("lifecycle")}>
        {CAMPAIGN_STAGES.map((s, i) => (
          <span key={s} className={s === stage || (idx >= 0 && i < idx) ? "on" : ""}
            aria-current={s === stage ? "step" : undefined}>{t(stageKey(s))}</span>
        ))}
      </div>
      <p style={{ lineHeight: 1.7, margin: "10px 0 4px" }}>
        <span className="badge">{t(stageKey(stage))}</span>{" "}
        <b>{t("whoActsNext")}:</b> {t(next.key)}
      </p>
      <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6, margin: "4px 0" }}>
        {t("briefVersion")}: <code>{version}</code> · {t("briefVersionNote")}
      </p>
      {changes && (
        <div className="err" role="status" style={{ marginTop: 10 }}>
          ⚠ {t("briefChanged")}: {changes.map((k) => t("field_" + k)).join(", ")}. {t("briefChangedNote")}
        </div>
      )}
    </section>
  );
}

export function OrderNextAction({ stage }: { stage: string }) {
  const { t } = useLang();
  const n = orderNext(stage);
  return (
    <section className="panel" style={{ marginBottom: 18 }} aria-label={t("whoActsNext")}>
      <h3>👉 {t("whoActsNext")}</h3>
      <p style={{ lineHeight: 1.7, margin: "6px 0" }}>{t(n.key)}</p>
      <p style={{ color: "var(--gray)", fontSize: 14, margin: 0 }}>💰 {t(n.moneyKey)}</p>
    </section>
  );
}

export function AdminTriage({ items }: { items: TriageItem[] }) {
  const { t } = useLang();
  const sorted = sortTriage(items.filter((i) => !/closed|resolved|dismissed|action-taken|approved|rejected|answered/i.test(i.status)));
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🚦 {t("triageTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("triageNote")}</p>
      {sorted.length ? sorted.slice(0, 12).map((i) => (
        <div className="row" key={i.kind + i.ref}>
          <span><b>{t("triage_" + i.kind.replace("-", "_"))}</b> · {i.title}
            <br /><small style={{ color: "var(--gray)" }}>{t("triageRef")} {i.ref.slice(0, 12)} · {i.status} · {t(i.targetKey)}</small></span>
          <span className={i.priority === 1 ? "badge amber" : "badge gray"}>{t("triageP" + i.priority)}</span>
        </div>
      )) : <p style={{ color: "var(--gray)" }}>{t("triageEmpty")}</p>}
    </div>
  );
}
