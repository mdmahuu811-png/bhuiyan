"use client";
// Mascot coach (Vocabrain Mino system, improved): one transparent cutout
// reused header/hero/coach/empty/success/404; hover wiggle, click bounce
// + rotating i18n tips; reduced-motion honoured in globals.css.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { MASCOT_POSE_WAVING } from "@/lib/mascot";
export function MascotCoach() {
  const { t } = useLang(); const [tip, setTip] = useState(-1); const [bounce, setBounce] = useState(0);
  const tips = [t("mascotTip1"), t("mascotTip2"), t("mascotTip3")];
  return (
    <div className="mascot-coach">
      {tip >= 0 && <div className="mascot-tip" role="status">{tips[tip]}</div>}
      <button type="button" className="mascot-coach-btn" aria-label={t("mascotCoach")}
        onClick={() => { setTip((tip + 1) % tips.length); setBounce(bounce + 1); }}>
        <img key={bounce} className={bounce ? "mascot-bounce" : "mascot-bob"} src={MASCOT_POSE_WAVING} alt="" width={84} height={64} />
      </button>
    </div>
  );
}
