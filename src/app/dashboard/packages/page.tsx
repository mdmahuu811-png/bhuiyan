"use client";
// Iteration 86 My Packages PX + functional (master system, Ajgubi
// measured): profile gate icon64 heading28 sub17 CTA190x52 centered;
// cards grid3 gap24 pad24 radius16, CRUD create/edit/pause-resume/
// duplicate/archive-restore/delete(draft), preview, deliverables +
// placement + keep-live, normalized $/1M, draft allowed before profile
// complete (submit-for-review gated), states draft/pending/active/
// paused/rejected/archived. Sidebar format locked untouched,
// promoter-only, dollar-only. Persisted on device; signed-in also
// mirrored to Firestore packages via savePackages.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Search74 } from "@/components/ajgubi74";
import { Drop76 } from "@/components/inner76";
import { savePackages } from "@/lib/store";

type St = "draft" | "pending" | "active" | "paused" | "rejected" | "archived";
type Pkg = { id: string; name: string; price: number; viewsM: number; plats: string[];
  deliverables: string; placement: string; keepLive: number; revisions: number;
  delivery: number; desc: string; status: St; orders: number; updated: number };
const SEED: Pkg[] = [
  { id: "demo-p1", name: "Starter Logo Pack", price: 120, viewsM: 1, plats: ["Facebook", "TikTok"],
    deliverables: "Logo in 10 regular videos", placement: "Bottom-right, min 8s", keepLive: 30,
    revisions: 1, delivery: 7, desc: "Starter logo promotion for regular posts.", status: "pending", orders: 0, updated: 3 },
  { id: "demo-p2", name: "Growth Logo Pack", price: 300, viewsM: 3, plats: ["Facebook", "TikTok", "YouTube"],
    deliverables: "Logo in 25 regular videos", placement: "Bottom-right, min 8s", keepLive: 45,
    revisions: 2, delivery: 14, desc: "Growth logo promotion across three platforms.", status: "pending", orders: 0, updated: 2 },
  { id: "demo-p3", name: "Scale Logo Pack", price: 900, viewsM: 10, plats: ["Facebook", "TikTok", "YouTube"],
    deliverables: "Logo in 60 regular videos", placement: "Bottom-right, min 10s", keepLive: 60,
    revisions: 3, delivery: 30, desc: "Scale logo promotion for high-volume channels.", status: "pending", orders: 0, updated: 1 },
];
const KEY = "bhuiyan-packages86";
const rate = (p: Pkg) => (p.viewsM > 0 ? p.price / p.viewsM : 0);
const money = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const blank = (): Pkg => ({ id: "p" + Date.now(), name: "", price: 0, viewsM: 1, plats: ["Facebook"],
  deliverables: "", placement: "Bottom-right, min 8s", keepLive: 30, revisions: 1, delivery: 7,
  desc: "", status: "draft", orders: 0, updated: Date.now() });

export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [done, setDone] = useState(false);
  const [packs, setPacks] = useState<Pkg[] | null>(null);
  const [tab, setTab] = useState("all"); const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [form, setForm] = useState<Pkg | null>(null);
  const [preview, setPreview] = useState<Pkg | null>(null);
  const [err, setErr] = useState(""); const [msg, setMsg] = useState("");

  useEffect(() => {
    try { const d = JSON.parse(localStorage.getItem("bhuiyan-profile") || "{}");
      setDone(!!(d.bio && (d.facebook || d.tiktok || d.youtube))); } catch {}
    try { const raw = localStorage.getItem(KEY);
      if (raw) setPacks(JSON.parse(raw));
      else setPacks(user ? [] : SEED); // real account empty stays empty
    } catch { setPacks(user ? [] : SEED); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, demo]);

  const persist = (next: Pkg[]) => {
    setPacks(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
    if (user) savePackages(user.uid, next.filter((p) => p.status !== "archived")
      .map((p) => ({ name: p.name, price: p.price, days: p.delivery, desc: p.desc, revisions: p.revisions }))).catch(() => {});
  };
  const patch = (id: string, fn: (p: Pkg) => Pkg) =>
    persist((packs ?? []).map((p) => (p.id === id ? { ...fn(p), updated: Date.now() } : p)));

  const shown = useMemo(() => {
    let rows = (packs ?? []).filter((p) =>
      (tab === "all" ? p.status !== "archived" : p.status === tab) &&
      (!q || (p.name + p.plats.join(" ")).toLowerCase().includes(q.toLowerCase())));
    rows = [...rows].sort((a, b) => sort === "rate" ? rate(a) - rate(b)
      : sort === "price" ? b.price - a.price : b.updated - a.updated);
    return rows;
  }, [packs, tab, q, sort]);

  const saveForm = () => {
    if (!form) return;
    if (!form.name.trim() || form.price <= 0 || form.viewsM <= 0 || !form.plats.length
      || !form.deliverables.trim() || form.keepLive <= 0) { setErr(t("packNeed86")); return; }
    const exists = (packs ?? []).some((p) => p.id === form.id);
    // Editing an active/pending package returns it to draft for re-review;
    // existing orders keep their snapshot (orders count untouched).
    const next = { ...form, name: form.name.trim(), updated: Date.now(),
      status: exists && (form.status === "active" || form.status === "pending") ? "draft" as St : form.status };
    persist(exists ? (packs ?? []).map((p) => (p.id === form.id ? next : p)) : [next, ...(packs ?? [])]);
    setForm(null); setErr(""); setMsg(t("packSaved86"));
  };
  const submitReview = (p: Pkg) => {
    if (!done) { setMsg(t("packGate86")); return; }
    patch(p.id, (x) => ({ ...x, status: "pending" })); setMsg(t("packSent86"));
  };
  const counts = (s: St) => (packs ?? []).filter((p) => p.status === s).length;

  return (
    <DashShell title={t("myPackages")} sub={t("packagesSub77")}>
      {!done && (
        <div className="pack86-gate">
          <span className="pack86-gateico"><LineIcon name="box" size={64} /></span>
          <h2>{t("completeProfileFirst77")}</h2>
          <p>{t("completeProfileSub77")} {t("packDraftNote86")}</p>
          <Link href="/dashboard/profile" className="btn btn-purple pack86-gatecta">{t("completeProfile77")}</Link>
        </div>)}
      <div className="pack86-tools">
        <Search74 value={q} onChange={setQ} placeholder={t("searchPack86")} label={t("searchPack86")} />
        <Drop76 value={sort} onChange={setSort} label={t("sort86")} options={[
          { value: "new", label: t("sortNew86") }, { value: "rate", label: t("sortRate86") }, { value: "price", label: t("sortPrice86") }]} />
        <button type="button" className="btn btn-purple pack86-create"
          onClick={() => { setForm(blank()); setErr(""); }}>
          <LineIcon name="box" size={18} />{t("createPack86")}</button>
      </div>
      <div className="apps85-tabs pack86-tabs">
        <SegTabs74 label={t("myPackages")} value={tab} onChange={setTab} tabs={[
          { id: "all", label: t("all86"), count: (packs ?? []).filter((p) => p.status !== "archived").length },
          { id: "draft", label: t("st86_draft"), count: counts("draft") },
          { id: "pending", label: t("pendingReview76"), count: counts("pending") },
          { id: "active", label: t("st86_active"), count: counts("active") },
          { id: "paused", label: t("st86_paused"), count: counts("paused") },
          { id: "archived", label: t("st86_archived"), count: counts("archived") }]} />
      </div>
      {msg && <p className="pack86-msg" role="status">{msg}</p>}
      {packs === null ? <p className="pack86-msg">{t("loading79")}</p>
      : shown.length === 0 ? (
        <div className="pack86-gate pack86-empty">
          <span className="pack86-gateico"><LineIcon name="box" size={64} /></span>
          <h2>{t("noPack86")}</h2><p>{t("noPackSub86")}</p>
          <button type="button" className="btn btn-purple pack86-gatecta"
            onClick={() => setForm(blank())}>{t("createPack86")}</button>
        </div>
      ) : (
        <div className="grid74 pack86-grid">
          {shown.map((p) => (
            <section className="card74 pack86-card" key={p.id}>
              <div className="camp84-top">
                <span className="camp84-tile"><LineIcon name="box" size={22} /></span>
                <span className={`badge camp84-badge ${p.status === "active" ? "green" : p.status === "pending" ? "amber" : "gray"}`}>
                  {p.status === "pending" ? t("pendingReview76") : t("st86_" + p.status)}</span>
              </div>
              <h3>{p.name}</h3>
              <p className="pack86-plat">{p.plats.join(" · ")}</p>
              <p className="pack86-price">{money(p.price)} <small>/ {p.viewsM}M {t("views86")}</small></p>
              <p className="pack86-rate">{money(rate(p))} / 1M {t("countedViews86")}</p>
              <ul className="pack86-facts">
                <li><LineIcon name="check" size={16} />{p.deliverables}</li>
                <li><LineIcon name="pin" size={16} />{t("placement86")}: {p.placement}</li>
                <li><LineIcon name="clock" size={16} />{t("keepLive86")}: {p.keepLive} {t("days86")} · {t("delivery86")}: {p.delivery} {t("days86")}</li>
                <li><LineIcon name="receipt" size={16} />{t("revisions86")}: {p.revisions} · {t("orders86")}: {p.orders}</li>
              </ul>
              <div className="pack86-actions">
                <button type="button" onClick={() => setPreview(p)}>{t("preview86")}</button>
                <button type="button" onClick={() => { setForm({ ...p }); setErr(""); }}>{t("edit86")}</button>
                <button type="button" onClick={() => persist([{ ...p, id: "p" + Date.now(),
                  name: p.name + " (copy)", status: "draft", orders: 0, updated: Date.now() }, ...(packs ?? [])])}>{t("duplicate86")}</button>
                {p.status === "active"
                  ? <button type="button" onClick={() => patch(p.id, (x) => ({ ...x, status: "paused" }))}>{t("pause86")}</button>
                  : p.status === "paused"
                  ? <button type="button" onClick={() => patch(p.id, (x) => ({ ...x, status: "active" }))}>{t("resume86")}</button> : null}
                {(p.status === "draft" || p.status === "rejected") &&
                  <button type="button" className="pack86-primary" onClick={() => submitReview(p)}>{t("submitReview86")}</button>}
                {p.status === "archived"
                  ? <button type="button" onClick={() => patch(p.id, (x) => ({ ...x, status: "draft" }))}>{t("restore86")}</button>
                  : <button type="button" onClick={() => patch(p.id, (x) => ({ ...x, status: "archived" }))}>{t("archive86")}</button>}
                {(p.status === "draft" || p.status === "archived") && p.orders === 0 &&
                  <button type="button" className="pack86-danger"
                    onClick={() => persist((packs ?? []).filter((x) => x.id !== p.id))}>{t("delete86")}</button>}
              </div>
            </section>))}
        </div>)}

      {form && (
        <div className="pack86-modal" role="dialog" aria-modal="true" aria-label={t("createPack86")}>
          <div className="pack86-sheet">
            <h3>{(packs ?? []).some((p) => p.id === form.id) ? t("edit86") : t("createPack86")}</h3>
            <label>{t("packName86")}<input value={form.name} autoFocus
              onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <div className="pack86-row2">
              <label>{t("price86")} ($)<input type="number" min="1" value={form.price || ""}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></label>
              <label>{t("targetViews86")} (M)<input type="number" min="0.1" step="0.1" value={form.viewsM}
                onChange={(e) => setForm({ ...form, viewsM: Number(e.target.value) })} /></label>
            </div>
            <p className="pack86-rate">{money(rate(form))} / 1M {t("countedViews86")}</p>
            <fieldset><legend>{t("platform76")}</legend>
              {["Facebook", "TikTok", "YouTube"].map((pl) => (
                <label key={pl} className="pack86-check">
                  <input type="checkbox" checked={form.plats.includes(pl)}
                    onChange={(e) => setForm({ ...form, plats: e.target.checked
                      ? [...form.plats, pl] : form.plats.filter((x) => x !== pl) })} />{pl}</label>))}
            </fieldset>
            <label>{t("deliverables86")}<input value={form.deliverables}
              onChange={(e) => setForm({ ...form, deliverables: e.target.value })} /></label>
            <label>{t("placement86")}<input value={form.placement}
              onChange={(e) => setForm({ ...form, placement: e.target.value })} /></label>
            <div className="pack86-row3">
              <label>{t("keepLive86")}<input type="number" min="1" value={form.keepLive}
                onChange={(e) => setForm({ ...form, keepLive: Number(e.target.value) })} /></label>
              <label>{t("delivery86")}<input type="number" min="1" value={form.delivery}
                onChange={(e) => setForm({ ...form, delivery: Number(e.target.value) })} /></label>
              <label>{t("revisions86")}<input type="number" min="0" value={form.revisions}
                onChange={(e) => setForm({ ...form, revisions: Number(e.target.value) })} /></label>
            </div>
            <label>{t("description76")}<textarea rows={3} value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })} /></label>
            {err && <p className="pack86-err" role="alert">{err}</p>}
            <div className="pack86-sheetbtns">
              <button type="button" onClick={() => setForm(null)}>{t("cancel76")}</button>
              <button type="button" className="btn btn-purple" onClick={saveForm}>{t("saveDraft86")}</button>
            </div>
          </div>
        </div>)}
      {preview && (
        <div className="pack86-modal" role="dialog" aria-modal="true" aria-label={t("preview86")}>
          <div className="pack86-sheet">
            <h3>{preview.name}</h3>
            <p className="pack86-plat">{preview.plats.join(" · ")}</p>
            <p className="pack86-price">{money(preview.price)} <small>/ {preview.viewsM}M {t("views86")}</small></p>
            <p className="pack86-rate">{money(rate(preview))} / 1M {t("countedViews86")}</p>
            <p>{preview.desc}</p>
            <ul className="pack86-facts">
              <li><LineIcon name="check" size={16} />{preview.deliverables}</li>
              <li><LineIcon name="pin" size={16} />{t("placement86")}: {preview.placement}</li>
              <li><LineIcon name="clock" size={16} />{t("keepLive86")}: {preview.keepLive} {t("days86")}</li>
            </ul>
            <div className="pack86-sheetbtns">
              <button type="button" className="btn btn-purple" onClick={() => setPreview(null)}>{t("close86")}</button>
            </div>
          </div>
        </div>)}
    </DashShell>
  );
}
