"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { categories, districts, thanas, slugify } from "@/lib/data";
import { safeNext } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";
import { usernameTaken } from "@/lib/store";
import { isReservedUsername } from "@/lib/ops18";
import { PasswordMeter } from "@/components/ops18";

function Inner() {
  const router = useRouter(); const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { t, lang } = useLang(); const bn = lang === "bn";
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"creator" | "brand">(params.get("role") === "brand" ? "brand" : "creator");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [show, setShow] = useState(false); const [consent, setConsent] = useState(false); const [ageOk, setAgeOk] = useState(false);
  const [username, setUsername] = useState(""); const [unameState, setUnameState] = useState("");
  const [category, setCategory] = useState(categories[0].name);
  const [district, setDistrict] = useState("Dhaka"); const [thana, setThana] = useState(thanas.Dhaka[0]);
  const [links, setLinks] = useState({ facebook: "", tiktok: "", youtube: "", instagram: "" });
  const [langs, setLangs] = useState<string[]>(["Bangla"]);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => { if (name && !username) setUsername(slugify(name).replace(/-/g, "")); }, [name]); // eslint-disable-line
  useEffect(() => {
    if (!username || username.length < 3) { setUnameState(""); return; }
    if (isReservedUsername(username)) { setUnameState("❌ " + t("reservedName")); return; }
    const id = setTimeout(async () => {
      const taken = await usernameTaken(username);
      setUnameState(taken === null ? "Availability check unavailable — you can still continue" : taken ? "❌ Username taken, try another" : "✅ Username available");
    }, 600);
    return () => clearTimeout(id);
  }, [username]);

  async function saveProfile(uid: string, displayName: string, mail: string) {
    try {
      const { db } = await import("@/lib/firebase");
      const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
      await setDoc(doc(db, "users", uid), role === "brand" ? {
        name: displayName, email: mail, role, industry: category, district, thana,
        businessLink: links.facebook, languages: langs, verified: false,
        brandVerification: { status: "not_submitted" }, brandVerificationStatus: "not_submitted",
        profileComplete: 45, ageAttested: true, ageAttestedAt: serverTimestamp(), createdAt: serverTimestamp(),
      } : {
        name: displayName, email: mail, role, username, category, district, thana,
        platformLinks: links, languages: langs, verified: false, verificationStatus: "not_submitted",
        profileComplete: 45, ageAttested: true, ageAttestedAt: serverTimestamp(), createdAt: serverTimestamp(),
      }, { merge: true });
      if (role === "creator" && username) {
        await setDoc(doc(db, "creators", uid), {
          username, name: displayName, category, location: district, thana, platforms: Object.entries(links).filter(([, v]) => v).map(([k]) => k[0].toUpperCase() + k.slice(1)),
          platformLinks: links, languages: langs, verified: false, publicVisible: false, fromPrice: 1000, hue: 261,
          tagline: "Logo promotion creator.", createdAt: serverTimestamp(),
        }, { merge: true });
      }
    } catch { /* profile completes in onboarding if rules not deployed yet */ }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (step === 1) { if (!consent) { setErr(bn ? "শর্তাবলীতে সম্মতি দিন।" : "Please accept the Terms and Privacy Policy."); return; } if (!ageOk) { setErr(t("ageErr")); return; } setStep(2); return; }
    if (role === "creator" && isReservedUsername(username)) { setErr(t("reservedName")); return; }
    setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await saveProfile(cred.user.uid, name, email);
      toast(bn ? "অ্যাকাউন্ট তৈরি হয়েছে!" : "Account created!");
      router.push(next);
    } catch (ex: unknown) {
      const code = (ex as { code?: string })?.code ?? "";
      setErr(code.includes("email-already-in-use") ? "This email already has an account. Please log in instead."
        : code.includes("weak-password") ? "Password is too weak — use at least 8 characters (preview policy, final policy owner-open)."
        : "Could not create your account. Please check your details and try again.");
    } finally { setBusy(false); }
  }
  async function google() {
    if (!consent) { setErr(bn ? "শর্তাবলীতে সম্মতি দিন।" : "Please accept the Terms and Privacy Policy first."); return; }
    if (!ageOk) { setErr(t("ageErr")); return; }
    setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      await saveProfile(cred.user.uid, cred.user.displayName || name || "Member", cred.user.email || email);
      router.push(next);
    } catch { setErr("Google signup did not complete. Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth">
      <div className="auth-side">
        <h1>Join <em>bhuiyan</em> today</h1>
        <p>Brands get seen. Creators get paid. One account works for both.</p>
        <ul><li>Free to join — no card needed</li><li>Payment held under the order terms until approval</li><li>bKash, Nagad, Rocket, Upay, Binance, OKX, UPI shown — display only in preview</li><li>Support in Bangla &amp; English</li></ul>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <h2>Create your account</h2>
        <p className="sub">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ color: "var(--purple)", fontWeight: 700 }}>{t("login")}</Link></p>
        <div className="stepsbar"><span className={step >= 1 ? "on" : ""}>1. Account</span><span className={step >= 2 ? "on" : ""}>2. Profile</span></div>
        {params.get("next") && <div className="ok" role="status">↩ {t("loginToContinue")} <b>{next}</b></div>}
        {err && <div className="err" role="alert">{err}</div>}
        {step === 1 ? (<>
          <div className="role-grid" role="radiogroup" aria-label="Account type">
            <button type="button" className={`role ${role === "creator" ? "on" : ""}`} onClick={() => setRole("creator")} aria-checked={role === "creator"} role="radio">
              <b>🎬 I&apos;m a Creator</b><span>Earn by placing brand logos in my videos.</span></button>
            <button type="button" className={`role ${role === "brand" ? "on" : ""}`} onClick={() => setRole("brand")} aria-checked={role === "brand"} role="radio">
              <b>🏢 I&apos;m a Brand</b><span>Promote my logo through verified creators.</span></button>
          </div>
          <div className="field"><label className="lbl" htmlFor="name">{role === "brand" ? "Business / your name" : "Full name"}</label>
            <input id="name" className="input" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></div>
          <div className="field"><label className="lbl" htmlFor="email">Email</label>
            <input id="email" className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
          <div className="field"><label className="lbl" htmlFor="password">Password</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input id="password" className="input" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters (preview policy) — longer passphrase is stronger" />
              <button type="button" className="btn btn-ghost" aria-pressed={show} aria-label={show ? t("hidePassword") : t("showPassword")} onClick={() => setShow(!show)}>{show ? "🙈" : "👁"}</button>
              <PasswordMeter pw={password} />
            </div></div>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.6, marginBottom: 18 }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 4 }} />
            <span>I agree to the <Link href="/terms" style={{ color: "var(--purple)", fontWeight: 700 }}>Terms of Service</Link>, <Link href="/privacy" style={{ color: "var(--purple)", fontWeight: 700 }}>Privacy Policy</Link>, <Link href="/refund-policy" style={{ color: "var(--purple)", fontWeight: 700 }}>Refund Policy</Link> and <Link href="/creator-rules" style={{ color: "var(--purple)", fontWeight: 700 }}>Creator Rules</Link>.</span>
          </label>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.6, marginBottom: 18 }}>
            <input type="checkbox" checked={ageOk} onChange={(e) => setAgeOk(e.target.checked)} style={{ marginTop: 4 }} />
            <span>{t("ageAttest")} <small style={{ color: "var(--gray)" }}>{t("ageNote")}</small></span>
          </label>
          <button className="btn btn-lime" style={{ width: "100%" }}>Continue →</button>
          <div className="divider">OR</div>
          <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}>Continue with Google</button>
        </>) : role === "brand" ? (<>
          <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("brandSignupNote")}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
            <div className="field"><label className="lbl" htmlFor="cat">{t("brandIndustry")}</label>
              <select id="cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
            <div className="field"><label className="lbl" htmlFor="district">District</label>
              <select id="district" className="input" value={district} onChange={(e) => { setDistrict(e.target.value); setThana((thanas[e.target.value] ?? ["Sadar"])[0]); }}>
                {districts.map((d) => <option key={d}>{d}</option>)}</select></div>
            <div className="field"><label className="lbl" htmlFor="thana">Thana / Upazila</label>
              <select id="thana" className="input" value={thana} onChange={(e) => setThana(e.target.value)}>
                {(thanas[district] ?? ["Sadar", "Other"]).map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <div className="field"><label className="lbl" htmlFor="bizlink">{t("brandPageLink")}</label>
            <input id="bizlink" className="input" type="url" value={links.facebook} onChange={(e) => setLinks({ ...links, facebook: e.target.value })} placeholder="https://…" /></div>
          <div className="field"><span className="lbl">Preferred language</span>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {["Bangla", "English", "Hindi", "Nepali"].map((l) => (
                <label key={l} style={{ display: "flex", gap: 7, alignItems: "center" }}>
                  <input type="checkbox" checked={langs.includes(l)} onChange={(e) => setLangs(e.target.checked ? [...langs, l] : langs.filter((x) => x !== l))} /> {l}
                </label>))}
            </div></div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-lime" style={{ flex: 1 }} disabled={busy}>
              {busy ? "Creating account…" : "Join as a Brand"}</button>
          </div>
        </>) : (<>
          <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("creatorSignupNote")}</p>
          <div className="field"><label className="lbl" htmlFor="username">Username (your public profile link)</label>
            <input id="username" className="input" required pattern="[a-z0-9_]{3,30}" value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} placeholder="yourname" />
            <small style={{ color: unameState.startsWith("❌") ? "#b91c1c" : "var(--gray)" }}>bhuiyan…/{username || "yourname"} {unameState && `· ${unameState}`}</small></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
            <div className="field"><label className="lbl" htmlFor="cat">Category</label>
              <select id="cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
            <div className="field"><label className="lbl" htmlFor="district">District</label>
              <select id="district" className="input" value={district} onChange={(e) => { setDistrict(e.target.value); setThana((thanas[e.target.value] ?? ["Sadar"])[0]); }}>
                {districts.map((d) => <option key={d}>{d}</option>)}</select></div>
            <div className="field"><label className="lbl" htmlFor="thana">Thana / Upazila</label>
              <select id="thana" className="input" value={thana} onChange={(e) => setThana(e.target.value)}>
                {(thanas[district] ?? ["Sadar", "Other"]).map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <details className="fold49"><summary>{t("optionalLinks49")}</summary>
          {(["facebook", "tiktok", "youtube", "instagram"] as const).map((k) => (
            <div className="field" key={k}><label className="lbl" htmlFor={k}>{k[0].toUpperCase() + k.slice(1)} link</label>
              <input id={k} className="input" type="url" value={links[k]} onChange={(e) => setLinks({ ...links, [k]: e.target.value })} placeholder={`https://${k}.com/yourpage`} /></div>
          ))}
          </details>
          <div className="field"><span className="lbl">Languages you create in</span>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {["Bangla", "English", "Hindi", "Nepali"].map((l) => (
                <label key={l} style={{ display: "flex", gap: 7, alignItems: "center" }}>
                  <input type="checkbox" checked={langs.includes(l)} onChange={(e) => setLangs(e.target.checked ? [...langs, l] : langs.filter((x) => x !== l))} /> {l}
                </label>))}
            </div></div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-lime" style={{ flex: 1 }} disabled={busy || unameState.startsWith("❌")}>
              {busy ? "Creating account…" : "Join as a Creator"}</button>
          </div>
        </>)}
      </form>
    </div>
  );
}
export default function SignupPage() { return <Suspense><Inner /></Suspense>; }
