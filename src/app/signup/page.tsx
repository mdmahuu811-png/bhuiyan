"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { categories, slugify } from "@/lib/data";
import { safeNext, useAuth } from "@/lib/auth";
import { destNotice257 } from "@/lib/dest257";
import { useLang } from "@/lib/i18n";
import { usernameTaken, usernameRegistryOwner315 } from "@/lib/store";
import { isReservedUsername } from "@/lib/ops18";
import { TERMS_PREVIEW_VERSION } from "@/lib/legal"; // i317 one legal version source
import { PasswordMeter } from "@/components/ops18";
import { AuthMascot401 } from "@/components/mascot-video300"; // i300 no native play overlay // i299 same mascot as login
import { AuthSkeleton295 } from "@/components/auth295"; // i295 logo first paint

function Inner() {
  const router = useRouter(); const params = useSearchParams();
  const { user: signedIn311, loading: authLoading311 } = useAuth();
  const rawNext274 = params.get("next"); const next = safeNext(rawNext274, "/dashboard/settings"); // i402 owner: signup also lands direct Settings, like login
  const submittingRef311 = useRef(false);
  useEffect(() => { if (!authLoading311 && signedIn311 && !submittingRef311.current) router.replace(next); }, [authLoading311, signedIn311, next, router]); // i311 signed-in redirect, never races profile save
  const showDest274 = !!rawNext274 && safeNext(rawNext274, "/dashboard/settings") === rawNext274; // i274
  const { t, lang } = useLang(); const bn = lang === "bn";
  const L271 = { en: { join: "Join", today: "today", sub: "Iftopia posts every campaign. Promoters apply, work, submit proof and get paid per million counted views.", free: "Free to join — no card needed", pend: "Earnings move from Pending to Available after proof and counted-views review", pay: "Payout in USD ($) via bKash, Nagad or Binance — requested from Payment Overview once earnings are Available", langs: "English, Bangla, Hindi and Nepali", consent: "Please accept the Terms and Privacy Policy first.", ageNote: "Age statement is a self-declaration only — it is not an ID check." },
    bn: { join: "আজই", today: "যোগ দিন", sub: "Iftopia প্রতিটি ক্যাম্পেইন পোস্ট করে। Promoter-রা আবেদন করে, কাজ করে, proof জমা দেয় এবং প্রতি মিলিয়ন counted views-এ payment পায়।", free: "যোগ দেওয়া ফ্রি — কার্ড লাগবে না", pend: "Proof ও counted-views যাচাইয়ের পর আয় Pending থেকে Available হয়", pay: "USD ($)-তে bKash, Nagad বা Binance payout — আয় Available হলে Payment Overview থেকে request", langs: "English, বাংলা, हिन्दी ও नेपाली", consent: "আগে Terms ও Privacy Policy-তে সম্মতি দিন।", ageNote: "বয়সের বিবৃতি শুধু নিজের ঘোষণা — এটি পরিচয়পত্র যাচাই নয়।" },
    hi: { join: "आज ही", today: "जुड़ें", sub: "Iftopia हर कैंपेन पोस्ट करता है। Promoter आवेदन करते हैं, काम करते हैं, proof जमा करते हैं और प्रति मिलियन counted views पर payment पाते हैं।", free: "जुड़ना मुफ़्त — कार्ड नहीं चाहिए", pend: "Proof और counted-views जाँच के बाद कमाई Pending से Available होती है", pay: "USD ($) में bKash, Nagad या Binance payout — कमाई Available होने पर Payment Overview से request", langs: "English, বাংলা, हिन्दी और नेपाली", consent: "पहले Terms और Privacy Policy स्वीकार करें।", ageNote: "आयु कथन केवल स्व-घोषणा है — यह ID जाँच नहीं है।" },
    ne: { join: "आजै", today: "जोडिनुहोस्", sub: "Iftopia ले हरेक क्याम्पेन पोस्ट गर्छ। Promoter ले आवेदन गर्छन्, काम गर्छन्, proof बुझाउँछन् र प्रति मिलियन counted views मा payment पाउँछन्।", free: "जोडिनु निःशुल्क — कार्ड चाहिँदैन", pend: "Proof र counted-views जाँचपछि आम्दानी Pending बाट Available हुन्छ", pay: "USD ($) मा bKash, Nagad वा Binance payout — आम्दानी Available भएपछि Payment Overview बाट request", langs: "English, বাংলা, हिन्दी र नेपाली", consent: "पहिले Terms र Privacy Policy स्वीकार गर्नुहोस्।", ageNote: "उमेर कथन स्व-घोषणा मात्र हो — यो ID जाँच होइन।" } }[lang] || { join: "Join", today: "today", sub: "Iftopia posts every campaign. Promoters apply, work, submit proof and get paid per million counted views.", free: "Free to join — no card needed", pend: "Earnings move from Pending to Available after proof and counted-views review", pay: "Payout in USD ($) via bKash, Nagad or Binance — requested from Payment Overview once earnings are Available", langs: "English, Bangla, Hindi and Nepali", consent: "Please accept the Terms and Privacy Policy first.", ageNote: "Age statement is a self-declaration only — it is not an ID check." };
  const L286 = { en: { dup: "Could not create your account. If this email already has an account, log in instead.", weak: "Password is too weak — use at least 8 characters (preview policy, final policy owner-open).", generic: "Could not create your account. Please check your details and try again.", google: "Google signup did not complete. Please try again.", unameOk: "Username available", unameTaken: "Username taken, try another", unameUnknown: "Availability check unavailable — you can still continue", ver: "Preview terms version 2026-12-preview is recorded with the time when your account is created; final legal text is still counsel-pending." },
    bn: { dup: "অ্যাকাউন্ট তৈরি করা যায়নি। এই ইমেইলে অ্যাকাউন্ট থাকলে log in করুন।", weak: "Password দুর্বল — কমপক্ষে 8 character ব্যবহার করুন (preview policy, final policy owner-open)।", generic: "অ্যাকাউন্ট তৈরি করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।", google: "Google signup সম্পূর্ণ হয়নি। আবার চেষ্টা করুন।", unameOk: "Username পাওয়া যাবে", unameTaken: "Username নেওয়া হয়ে গেছে, অন্যটি চেষ্টা করুন", unameUnknown: "Availability যাচাই করা যায়নি — তবুও continue করতে পারবেন", ver: "অ্যাকাউন্ট তৈরির সময় preview terms version 2026-12-preview ও সময় record হয়; final legal text এখনো counsel-pending।" },
    hi: { dup: "खाता नहीं बन सका। यदि इस ईमेल से खाता है, तो log in करें।", weak: "Password कमज़ोर है — कम से कम 8 characters उपयोग करें (preview policy, final policy owner-open)।", generic: "खाता नहीं बन सका। विवरण जाँचकर फिर कोशिश करें।", google: "Google signup पूरा नहीं हुआ। फिर कोशिश करें।", unameOk: "Username उपलब्ध है", unameTaken: "Username लिया गया है, दूसरा आज़माएँ", unameUnknown: "Availability जाँच उपलब्ध नहीं — फिर भी continue कर सकते हैं", ver: "खाता बनते समय preview terms version 2026-12-preview और समय record होता है; final legal text अभी counsel-pending है।" },
    ne: { dup: "खाता बनाउन सकिएन। यो इमेलमा खाता भए log in गर्नुहोस्।", weak: "Password कमजोर छ — कम्तीमा 8 characters प्रयोग गर्नुहोस् (preview policy, final policy owner-open)।", generic: "खाता बनाउन सकिएन। विवरण जाँचेर फेरि प्रयास गर्नुहोस्।", google: "Google signup पूरा भएन। फेरि प्रयास गर्नुहोस्।", unameOk: "Username उपलब्ध छ", unameTaken: "Username लिइसकिएको छ, अर्को प्रयास गर्नुहोस्", unameUnknown: "Availability जाँच उपलब्ध छैन — तैपनि continue गर्न सक्नुहुन्छ", ver: "खाता बन्दा preview terms version 2026-12-preview र समय record हुन्छ; final legal text अझै counsel-pending छ।" } }[lang] || { dup: "Could not create your account. If this email already has an account, log in instead.", weak: "Password is too weak — use at least 8 characters (preview policy, final policy owner-open).", generic: "Could not create your account. Please check your details and try again.", google: "Google signup did not complete. Please try again.", unameOk: "Username available", unameTaken: "Username taken, try another", unameUnknown: "Availability check unavailable — you can still continue", ver: "Preview terms version 2026-12-preview is recorded with the time when your account is created; final legal text is still counsel-pending." };
  const [step, setStep] = useState(1);
  const role = "creator" as const; // promoter-only (owner lock)
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [show, setShow] = useState(false); const [consent, setConsent] = useState(false); // i125 ONE terms checkbox only, age attestation inside its text
  const [username, setUsername] = useState(""); const [unameState, setUnameState] = useState(""); const unameEdited398 = useRef(false);
  const [category, setCategory] = useState(categories[0].name);
  const [links, setLinks] = useState({ facebook: "", tiktok: "", youtube: "" }); // i271 FB/TikTok/YouTube only, no Instagram key stored
  const [langs, setLangs] = useState<string[]>(["Bangla"]);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => { if (name && !unameEdited398.current) setUsername(slugify(name).replace(/-/g, "")); }, [name]); // i398 was first-letter only: derive until user edits username
  useEffect(() => {
    if (!username || username.length < 3) { setUnameState(""); return; }
    if (isReservedUsername(username)) { setUnameState(t("reservedName")); return; }
    let alive122 = true; // i122 stale username check never overwrites newer input
    const id = setTimeout(async () => {
      const taken = await usernameTaken(username);
      if (!alive122) return;
      setUnameState(taken === null ? L286.unameUnknown : taken ? L286.unameTaken : L286.unameOk);
    }, 600);
    return () => { alive122 = false; clearTimeout(id); };
  }, [username]);

  async function saveProfile(uid: string, displayName: string, mail: string) {
    const uname268 = username.toLowerCase().replace(/[^a-z0-9_]/g, ""); // i268 both email+Google paths store rules-valid handle only
    let handle268 = /^[a-z0-9_]{3,30}$/.test(uname268) && !isReservedUsername(uname268) ? uname268 : "";
    try {
      const { db } = await import("@/lib/firebase");
      const { doc, getDoc, writeBatch, serverTimestamp } = await import("firebase/firestore");
      const prev281 = await getDoc(doc(db, "users", uid)).catch(() => null); // i281 original acceptance never overwritten
      const prevCreator311 = await getDoc(doc(db, "creators", uid)).catch(() => null);
      // i311 Google sign-in of an EXISTING promoter must never reset
      // verification/profileComplete/createdAt/publicVisible/role.
      const existing311 = !!(prev281?.exists() || prevCreator311?.exists());
      const accept281 = prev281?.exists() && prev281.data().termsVersion281 ? {} : { termsVersion281: TERMS_PREVIEW_VERSION, termsAcceptedAt281: serverTimestamp() };
      // i315 username registry: claim usernames/{handle} in the SAME batch
      // as users/creators (new rules require it via getAfter). A handle
      // already registered to someone else is dropped so the profile
      // docs still save. Until the new rules deploy the registry write
      // is denied by the old catch-all, so a permission-denied batch
      // retries once without the registry part.
      const prevHandle315 = String(prevCreator311?.data()?.username || prev281?.data()?.username || "")
        .toLowerCase().replace(/[^a-z0-9_]/g, "");
      // Claim the handle that will actually sit on creators after this
      // save: the typed one when creating the doc, else the existing one.
      const claim315 = prevCreator311?.exists() ? prevHandle315 : (handle268 || prevHandle315);
      let registry315: string | null = null;
      if (claim315 && /^[a-z0-9_]{3,30}$/.test(claim315) && !isReservedUsername(claim315)) {
        const owner315 = await usernameRegistryOwner315(claim315);
        if (owner315 && owner315 !== uid) { if (claim315 === handle268) handle268 = ""; }
        else if (owner315 === null || owner315 === undefined) registry315 = claim315; // absent, or unreadable pre-deploy (best-effort)
      }
      const commit315 = async (build: (b: ReturnType<typeof writeBatch>) => void) => {
        const run315 = async (withRegistry: boolean) => {
          const b = writeBatch(db); build(b);
          if (withRegistry && registry315)
            b.set(doc(db, "usernames", registry315), { uid, createdAt: serverTimestamp() });
          await b.commit();
        };
        try { await run315(true); }
        catch (e) {
          if (!registry315 || !String((e as { code?: string })?.code || "").includes("permission-denied")) throw e;
          await run315(false); // i315 pre-deploy gap: profile save must not break
        }
      };
      if (existing311) {
        const fill311: Record<string, unknown> = { ...accept281 };
        const u311 = prev281?.data() || {};
        if (!u311.name && displayName) fill311.name = displayName;
        if (!u311.email && mail) fill311.email = mail;
        if (!u311.username && handle268) fill311.username = handle268;
        const createCreator315 = !!(handle268 && !prevCreator311?.exists());
        if (Object.keys(fill311).length || createCreator315 || registry315)
          await commit315((b) => {
            if (Object.keys(fill311).length) b.set(doc(db, "users", uid), fill311, { merge: true });
            if (createCreator315)
              b.set(doc(db, "creators", uid), { username: handle268, name: displayName, category,
                platforms: Object.entries(links).filter(([, v]) => v).map(([k]) => k[0].toUpperCase() + k.slice(1)),
                platformLinks: links, languages: langs, publicVisible: false, hue: 261,
                tagline: "Logo promotion promoter.", createdAt: serverTimestamp() }, { merge: true });
          }); // i315 also claims a legacy handle on Google sign-in
        return true; // i317 existing profile preserved = success
      }
      await commit315((b) => {
        b.set(doc(db, "users", uid), {
          name: displayName, email: mail, role, username: handle268, category, // i271 District/Thana removed (simplify lock), never collected at signup
          platformLinks: links, languages: langs, verified: false, verificationStatus: "not_submitted",
          profileComplete: 45, ageAttested: true, ageAttestedAt: serverTimestamp(), createdAt: serverTimestamp(), ...accept281, // i281 consent version+time recorded (both email and Google paths are consent-gated)
        }, { merge: true });
        if (handle268) {
          b.set(doc(db, "creators", uid), {
            username: handle268, name: displayName, category, platforms: Object.entries(links).filter(([, v]) => v).map(([k]) => k[0].toUpperCase() + k.slice(1)),
            platformLinks: links, languages: langs, verified: false, publicVisible: false, hue: 261, // i271 no seeded fromPrice/package price
            tagline: "Logo promotion promoter.", createdAt: serverTimestamp(),
          }, { merge: true });
        }
      });
      return true;
    } catch { return false; } // i317 consent/profile write failure is never silent
  }
  useEffect(() => { // i398 Google redirect return: finish profile save, never profile-less silent account
    let pending398 = ""; try { pending398 = sessionStorage.getItem("iftopia-signup-google398") || ""; } catch {}
    if (!pending398) return;
    submittingRef311.current = true; setBusy(true);
    (async () => {
      try {
        const { auth } = await import("@/lib/firebase");
        const { getRedirectResult } = await import("firebase/auth");
        const cred = await getRedirectResult(auth);
        try { sessionStorage.removeItem("iftopia-signup-google398"); } catch {}
        if (!cred) { setErr(L286.google); return; }
        const meta398 = JSON.parse(pending398) as { next?: string; name?: string; username?: string };
        if (meta398.username && !unameEdited398.current) setUsername(meta398.username);
        const saved398 = await saveProfile(cred.user.uid, cred.user.displayName || meta398.name || "Member", cred.user.email || "");
        if (!saved398) { setErr(bn ? "Sign-in হয়েছে, কিন্তু profile save হয়নি — আবার চেষ্টা করুন।" : "Signed in, but your profile could not be saved — please try again."); return; }
        router.push(safeNext(meta398.next || next));
      } catch { setErr(L286.google); }
      finally { setBusy(false); submittingRef311.current = false; }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy) return; setErr(""); // i398 Google/email race guard
    if (step === 1) { if (!consent) { setErr(L271.consent); return; } setShow(false); setStep(2); return; } // i286 password hidden again on step change
    const uname268 = username.toLowerCase().replace(/[^a-z0-9_]/g, ""); // i268 stored handle must match rules regex, never raw typed text
    if (uname268 && !/^[a-z0-9_]{3,30}$/.test(uname268)) { setErr(t("usernameBad90")); return; }
    if (isReservedUsername(uname268)) { setErr(t("reservedName")); return; }
    setUsername(uname268);
    submittingRef311.current = true; setShow(false); setBusy(true); // i286
    try {
      const { auth } = await import("@/lib/firebase");
      const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password); // i398 trim like login
      await updateProfile(cred.user, { displayName: name });
      const saved317 = await saveProfile(cred.user.uid, name, email.trim());
      if (!saved317) { setErr(bn ? "অ্যাকাউন্ট তৈরি হয়েছে, কিন্তু profile/consent record save হয়নি — আবার log in করে profile complete করুন।" : "Account created, but your profile and consent record could not be saved — please log in again and complete your profile."); return; } // i317 fail visibly, never claim consent recorded
      router.push(next); // i398 toast no-op removed, navigation is confirmation
    } catch (ex: unknown) {
      const code = (ex as { code?: string })?.code ?? "";
      setErr(code.includes("email-already-in-use") ? L286.dup : code.includes("weak-password") ? L286.weak : L286.generic);
    } finally { setBusy(false); submittingRef311.current = false; } // i398 failed attempt must not kill signed-in redirect
  }
  async function google() {
    if (!consent) { setErr(L271.consent); return; }
   
    if (busy) return;
    submittingRef311.current = true; setErr(""); setShow(false); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { GoogleAuthProvider, signInWithPopup, signInWithRedirect, setPersistence, browserLocalPersistence } = await import("firebase/auth"); await setPersistence(auth, browserLocalPersistence).catch(() => {});
      const standalone398 = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
      const mobile398 = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (standalone398 || mobile398) { try { sessionStorage.setItem("iftopia-signup-google398", JSON.stringify({ next, name, username })); } catch {} await signInWithRedirect(auth, new GoogleAuthProvider()); return; } // i398 popup blocked on phones, mirror login i323; return handled below
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      const savedG317 = await saveProfile(cred.user.uid, cred.user.displayName || name || "Member", cred.user.email || email);
      if (!savedG317) { setErr(bn ? "Sign-in হয়েছে, কিন্তু profile/consent record save হয়নি — আবার চেষ্টা করুন।" : "Signed in, but your profile and consent record could not be saved — please try again."); return; }
      router.push(next);
    } catch { setErr(L286.google); }
    finally { setBusy(false); submittingRef311.current = false; }
  }
  return (
    <div className="auth auth201 auth302 auth303 auth304">
      <div className="auth-side auth298-side auth299-side">
        <span className="login189-stage"><AuthMascot401 /></span>{/* i299 signup mascot matches login */}
        <h1>{L271.join} <em>Iftopia</em> {L271.today}</h1>
        <p>{L271.sub}</p>
        <ul><li>{L271.free}</li><li>{L271.pend}</li><li>{L271.pay}</li><li>{L271.langs}</li></ul>
      </div>
      <form className="auth-form auth119-form auth122-form" onSubmit={submit}>
        <Link href="/" className="auth293-home"><img src="/api/img224/mascot?v=234" alt="" width={26} height={22} />Iftopia<span aria-hidden>←</span></Link>{/* i293 logo/back-home chrome, auth never isolated */}
        <nav className="auth119-tabs" aria-label="Account"><Link href={`/login?next=${encodeURIComponent(next)}`}>{t("login")}</Link><span aria-current="page" className="on">{t("signup119")}</span></nav>{/* i227 navigation, not tabs */}{/* i119 no promoter/company role toggle, promoter-only */}
        <h2>Create your account</h2>
        <p className="sub">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ color: "var(--purple)", fontWeight: 700 }}>{t("login")}</Link></p>
        {/* i120 step indicator removed, Ajgubi simple; no role toggle anywhere */}
        {showDest274 && <div className="ok" role="status">↩ {destNotice257(next, lang, "signup")}</div>}
        {err && <div className="err" role="alert" ref={(el)=>{ el?.scrollIntoView({block:"center",behavior:"smooth"}); }}>{err}</div>}
        {step === 1 ? (<>
          <div className="field"><label className="lbl" htmlFor="name">Full name</label>
            <input id="name" className="input" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></div>
          <div className="field"><label className="lbl" htmlFor="email">Email</label>
            <input id="email" className="input" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
          <div className="field"><label className="lbl" htmlFor="password">Password</label>
            <div className="pw82">
              <input id="password" className="input" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
              <button type="button" className="pw82-eye" aria-pressed={show} aria-label={show ? t("hidePassword") : t("showPassword")} onClick={() => setShow(!show)}><LineIcon name="eye" size={18} /></button>
              <PasswordMeter pw={password} />
            </div></div>
          <div className="auth122-terms auth123-checks auth124-checks auth125-checks auth126-checks">
          <label className="auth122-check auth124-check auth125-check auth126-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="auth298-check" />
            <span>I agree to the <Link href="/terms" onClick={(e) => e.stopPropagation()} style={{ color: "var(--purple)", fontWeight: 700 }}>Terms of Service</Link>, <Link href="/privacy" onClick={(e) => e.stopPropagation()} style={{ color: "var(--purple)", fontWeight: 700 }}>Privacy Policy</Link>, <Link href="/refund-policy" onClick={(e) => e.stopPropagation()} style={{ color: "var(--purple)", fontWeight: 700 }}>Earnings &amp; Cancellations</Link> and <Link href="/promoter-rules" onClick={(e) => e.stopPropagation()} style={{ color: "var(--purple)", fontWeight: 700 }}>Promoter Rules</Link>.{" "}<span>{t("ageAttest")}</span></span>
          </label>
          <p style={{ color: "var(--gray)", fontSize: 12, margin: "6px 0 0" }}>{L271.ageNote} {L286.ver}</p>
          </div>{/* i125 one terms row only; i271 age self-declaration disclosed on its own line */}
          <button className="btn btn-lime" style={{ width: "100%" }} disabled={busy}>Continue →</button>
          <div className="divider">OR</div>
          <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}><span className="g298" aria-hidden="true">G</span>Continue with Google</button>
        </>) : (<>
          <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("creatorSignupNote")}</p>
          <div className="field"><label className="lbl" htmlFor="username">Username (your public profile link)</label>
            <input id="username" className="input" autoCapitalize="none" autoCorrect="off" spellCheck={false} required pattern="[a-z0-9_]{3,30}" value={username}
              onChange={(e) => { unameEdited398.current = true; setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")); }} placeholder="yourname" />
            <small style={{ color: unameState === L286.unameTaken ? "#b91c1c" : "var(--gray)" }}>Iftopia…/{username || "yourname"} {unameState && `· ${unameState}`}</small></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
            <div className="field"><label className="lbl" htmlFor="cat">Category</label>
              <select id="cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
          </div>
          <details className="fold49"><summary>{t("optionalLinks49")}</summary>
          {(["facebook", "tiktok", "youtube"] as const).map((k) => ( // i232 FB/TikTok/YouTube only
            <div className="field" key={k}><label className="lbl" htmlFor={k}>{k[0].toUpperCase() + k.slice(1)} link</label>
              <input id={k} className="input" type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={links[k]} onChange={(e) => setLinks({ ...links, [k]: e.target.value })} placeholder={`https://${k}.com/yourpage`} /></div>
          ))}
          </details>
          <div className="field"><span className="lbl">Languages you create in</span>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {["English", "Bangla", "Hindi", "Nepali"].map((l) => (
                <button type="button" key={l} aria-pressed={langs.includes(l)} className={langs.includes(l) ? "lang127 on" : "lang127"} onClick={() => setLangs(langs.includes(l) ? langs.filter((x) => x !== l) : [...langs, l])}>{l}</button>))}{/* i127 language pills, signup has exactly one checkbox total */}
            </div></div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-lime" style={{ flex: 1 }} disabled={busy || unameState === L286.unameTaken}>
              {busy ? <><img src="/api/img224/mascot?v=234" alt="" width={22} height={18} style={{ verticalAlign: -4, marginRight: 8 }} />Creating account…</> : "Join as a promoter"}</button>
          </div>
        </>)}
      </form>
    </div>
  );
}
export default function SignupPage() { return <Suspense fallback={<AuthSkeleton295 signup />}><Inner /></Suspense>; }
