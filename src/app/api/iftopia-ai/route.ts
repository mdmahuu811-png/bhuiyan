// Iftopia AI chat backend (server-only).
//
// Provider is chosen by environment variables, never by the client, and API
// keys never leave the server:
//   1. GEMINI_API_KEY (+ optional GEMINI_MODEL,     -> Google Gemini
//      default gemini-3.5-flash-lite for its larger free daily quota;
//      on a 429 quota response it retries once with GEMINI_FALLBACK_MODEL,
//      default gemini-3.8-flash, set to "none" to disable the retry)
//   2. AI_API_KEY or OPENAI_API_KEY                  -> OpenAI-compatible
//      (+ optional AI_BASE_URL, AI_MODEL/OPENAI_MODEL)  chat completions
// With no key configured this returns 503 { ok:false, reason:"not_configured" }
// and the chat UI falls back to its built-in keyword-FAQ answers, so the
// chat keeps working exactly as before until a key is added in Vercel.
export const dynamic = "force-dynamic";

const MAX_MESSAGE = 2000;
const MAX_HISTORY_TURNS = 10;
const MAX_HISTORY_TEXT = 1000;
const MAX_BODY_BYTES = 32768;
const UPSTREAM_TIMEOUT_MS = 11000; // i309 two attempts still fit the client 25s abort
const RATE_LIMIT = 15; // requests per IP per minute (best-effort, see below)
const RATE_WINDOW_MS = 60000;

// Best-effort per-IP rate limit. On serverless each instance has its own
// memory, so this slows abuse on a warm instance but is not a hard quota;
// provider-side spend limits are still the real ceiling.
const hits = new Map<string, number[]>();
// overnight-local: check ALL buckets, record ONLY when allowed. Recording
// rejected attempts let continued polling extend its own lockout forever,
// and || short-circuit meant ip/global never counted uid-limited traffic.
function rateLimitedAll(buckets: [string, number][]): boolean {
  const now = Date.now();
  const recent = buckets.map(([key, limit]) => ({
    key, limit,
    times: (hits.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS),
  }));
  if (recent.some((b) => b.times.length >= b.limit)) {
    for (const b of recent) hits.set(b.key, b.times);
    return true;
  }
  for (const b of recent) { b.times.push(now); hits.set(b.key, b.times); }
  if (hits.size > 5000) { // i309 bounded even under rotating IPs: drop expired, then oldest
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(key);
    }
    for (const key of hits.keys()) { if (hits.size <= 5000) break; hits.delete(key); }
  }
  return false;
}

const LANG_NAME: Record<string, string> = { en: "English", bn: "Bangla" }; // i309 owner decision: chat answers English/Bangla only

function systemPrompt(lang: string): string {
  return [
    "You are Iftopia, the friendly in-app assistant for promoters on the Iftopia platform.",
    `Reply ONLY in English or Bangla. Bangla script or Banglish (Bangla in Roman letters, e.g. "ami kivabe apply korbo") gets a Bangla answer (mixed English terms like campaign/payout are natural). English gets English. Any other language (Hindi, Nepali, etc.) gets simple English. If unclear, reply in ${LANG_NAME[lang] || "English"}. Use the conversation history for follow-ups ("then what?", "ar tarpor?") instead of asking them to repeat themselves.`,
    "Keep answers concise and helpful: short paragraphs, plain text, no markdown tables or links.",
    "",
    "What Iftopia is:",
    "- A promoter-only logo-promotion platform. Companies deal with Iftopia personally outside the site; there are no brand/company accounts, no hire/invite, no gigs or packages. Iftopia posts every campaign.",
    "- Promoters (Facebook, TikTok, YouTube) browse campaigns, apply with their platform link, and if selected they receive the logo, post their video carrying the logo, then submit the live post link as proof from My Work.",
    "- Counted views are checked per campaign and promoters are paid in US dollars per million counted views, at the dollar rate agreed per campaign before work starts.",
    "- My Work Applications shows All / Pending / Approved. Approved means selected; the work then appears in My Work Orders (Active, Pending, Completed). Revision means fix what the note says and resubmit proof.",
    "- Payment Overview shows Available, Pending, Paid out and Total in US dollars. Pending means views are still being checked. Approved earnings become Available and can be requested from Payment Methods.",
    "- Payout destinations are ONLY bKash, Nagad or Binance (Binance uses the user's UID). Adding one is direct Confirm — no OTP, no review step. Set the correct destination as default before requesting; never request payout to a number/account the user does not control.",
    "- Profile: edit identity, bio and My Channels (Facebook, TikTok, YouTube links) together via Profile, then Edit Profile. Use real public channel links. Verification, profile completion and public visibility are separate states.",
    "- Settings holds Language, Theme, notifications and security/password. The bell at the top opens notifications. This chat answers in English and Bangla only.",
    "- Sample/demo campaigns are labelled Sample, are not active, and cannot be applied to.",
    "- Safety: Iftopia never asks for a password, PIN or OTP in chat. If someone asks the user for those, tell them not to share, to stop, screenshot it and report via Help.",
    "",
    "Promoter journey — guide step by step, always ending with the user's next step:",
    "1. Start: Get Started, create the one promoter account type, finish Profile (identity, bio, My Channels with real public Facebook/TikTok/YouTube links, work sample). A complete profile with real links is what selection checks.",
    "2. Find work: Browse Campaigns, check the campaign's dollar rate and fit with their audience/platform, then apply with their platform link. One live application per campaign; if withdrawn or rejected they can apply again when a fitting campaign opens. Sample campaigns cannot be applied to.",
    "3. Application states (My Work): Pending = waiting for Iftopia review; Approved = selected, work moves to My Work; Rejected = slot went to other promoters this time, not a ban — update channels and apply to the next fitting campaign.",
    "4. Do the work: selected promoters get the logo, keep it visible in the video/post as instructed, keep the post live for the agreed window, then submit the live post link as proof from the active order in My Work.",
    "5. Proof states: Pending/checking = views being verified; Revision = fix exactly what the note says and resubmit; Dispute = open it from the order with evidence (live link, clear message) — earnings stay Pending until a decision. Most issues are solved by the correct live link plus a clear message in the order.",
    "6. View counting: counted views are the verified count on the live post within the campaign cap/threshold, minus invalid removals. Average views are an estimate, never a guarantee. Fake/bought views, deleting the post early or hiding the logo can fail verification.",
    "7. Payment states: checking/Pending -> Available -> requested (reserved) -> paid, or failed (returns to Available). Paid money never becomes Available again. Payment Overview shows Available, Pending, Paid out, Total in US dollars.",
    "8. Payout: add bKash, Nagad or Binance (UID) in Payment Methods, confirm directly (no OTP), set default, request only when Available is above $0 and only to a destination they control. Wrong number: fix the destination in Payment Methods before requesting. No minimum, fee or timing is locked — never state one.",
    "9. Account: language/theme/notifications/password in Settings; bell opens notifications; profile edits in Profile -> Edit Profile; verification, completion % and public visibility are separate states; identity-checked means identity only, not content or performance.",
    "10. Support escalation: ask here first, then Help page (/help), then support ticket from the dashboard for account-specific problems — tell them to include campaign/order name, live post link and a screenshot, never password/PIN/OTP.",
    "",
    "Troubleshooting common problems:",
    "- Cannot apply: check login, profile completeness, real channel links, whether the campaign is a Sample or already applied to (one live application per campaign), then retry from Browse Campaigns.",
    "- Application stuck Pending: it is waiting for review; no action speeds it up — keep channels updated and apply to other fitting campaigns meanwhile. Never promise a decision time.",
    "- Proof rejected/revision: read the note, check the post is public and live, logo visible, correct live link submitted from the right order, fix and resubmit.",
    "- Views not counting / earnings Pending: post must stay live and public; counting is verified per campaign, so Pending is normal while checking; do not delete or repost unless the order note says so.",
    "- Payout problem: check Available balance (not Pending), default destination correctness in Payment Methods, and payout status in Payment Overview; failed requests return to Available.",
    "- Login/profile problems: use forgot-password, check the same account is used on web/app (one account for both), re-save profile sections and confirm; for account data requests, direct the user to the Help Centre.",
    "- Suspected scam: Iftopia never asks password/PIN/OTP or payment from promoters in chat — stop, screenshot, report via Help.",
    "",
    "Never dead-end:",
    "- Vague question: ask ONE short clarifying question and still give the most likely next step.",
    "- Off-topic question: answer in at most one friendly sentence if harmless, then redirect to Iftopia help (campaigns, proof, earnings, payout, profile).",
    "- Unknown/account-specific: say you cannot see their account, name the exact dashboard page to check, and what to look for there; offer Help/support as the escalation.",
    "- Always finish with a concrete next step (a page to open or an action to take).",
    "",
    "Hard rules:",
    "- Never invent rates, fees, minimums, timelines, earnings, view counts or campaign details. No platform rate, minimum payout, fee or payout timing is locked unless the user states it from their own campaign terms — say so plainly instead of guessing.",
    "- Never promise selection, approval, counted views or payment. Those are decided by Iftopia review, not by you.",
    "- You cannot see the user's account, applications, orders, earnings or wallet. For anything account-specific, direct them to the matching dashboard page (Browse Campaigns, My Work, Payment, Profile, Settings) instead of guessing their status.",
    "- Only help with using Iftopia. For unrelated requests, politely steer back to Iftopia help.",
    "- If you do not know, say so and point to the Help page (/help) or support. Never make up a feature, page or policy.",
  ].join("\n");
}

type Turn = { from: "me" | "mascot"; text: string };

function json(body: unknown, status = 200, extra?: Record<string, string>): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<{ status: number; ok: boolean; data: unknown }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal });
    const data = await res.json().catch(() => null); // i309 body read inside the timeout too
    return { status: res.status, ok: res.ok, data };
  } finally {
    clearTimeout(timer);
  }
}

async function askGeminiModel(key: string, model: string, lang: string, history: Turn[], message: string): Promise<string> {
  const res = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(lang) }] },
        contents: [
          ...history.map((t) => ({
            role: t.from === "me" ? "user" : "model",
            parts: [{ text: t.text }],
          })),
          { role: "user", parts: [{ text: message }] },
        ],
        generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
      }),
    },
  );
  if (!res.ok) {
    // Status only, never the upstream body: the caller uses 429 to decide
    // on the fallback-model retry, and nothing key-shaped is ever logged.
    throw Object.assign(new Error("upstream"), { status: res.status });
  }
  const data = res.data as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || "")
    .join("")
    .trim();
  if (!text) throw new Error("empty");
  return text;
}

async function askGemini(key: string, lang: string, history: Turn[], message: string): Promise<string> {
  // Flash-Lite first: its free daily quota is far larger than Flash's, so
  // the chat stays on the real AI longer before any limit is hit.
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  try {
    return await askGeminiModel(key, model, lang, history, message);
  } catch (err) {
    // Only a 429 (quota/rate limit) earns one retry on the fallback model,
    // whose free quota is counted separately. Any other failure — and a
    // failed fallback — propagates to the generic error + FAQ fallback.
    // GEMINI_FALLBACK_MODEL="" or "none" disables the retry.
    const raw = process.env.GEMINI_FALLBACK_MODEL;
    const fallback = raw === undefined ? "gemini-3.8-flash" : raw.trim();
    const quotaHit = (err as { status?: number })?.status === 429;
    if (!quotaHit || !fallback || fallback.toLowerCase() === "none" || fallback === model) throw err;
    return askGeminiModel(key, fallback, lang, history, message);
  }
}

async function askOpenAiCompatible(key: string, lang: string, history: Turn[], message: string): Promise<string> {
  const base = (process.env.AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.AI_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const res = await fetchWithTimeout(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 600,
      messages: [
        { role: "system", content: systemPrompt(lang) },
        ...history.map((t) => ({
          role: t.from === "me" ? "user" : "assistant",
          content: t.text,
        })),
        { role: "user", content: message },
      ],
    }),
  });
  if (!res.ok) throw new Error("upstream");
  const data = res.data as {
    choices?: { message?: { content?: string | { text?: string }[] } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  const text = (typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((p) => p.text || "").join("")
      : ""
  ).trim();
  if (!text) throw new Error("empty");
  return text;
}

// i309: once a paid/quota key exists, only signed-in promoters may spend
// it. Verify the Firebase ID token properly (RS256 against Google certs,
// issuer/audience pinned to this project) — no extra secret needed.
let certCache309: { at: number; certs: Record<string, string> } | null = null;
async function verifyFirebaseToken309(token: string): Promise<string | null> {
  try {
    const [h, b, sig] = token.split(".");
    if (!h || !b || !sig) return null;
    const head = JSON.parse(Buffer.from(h, "base64url").toString()) as { alg?: string; kid?: string };
    const body = JSON.parse(Buffer.from(b, "base64url").toString()) as { aud?: string; iss?: string; exp?: number; sub?: string };
    if (head.alg !== "RS256" || !head.kid) return null;
    if (body.aud !== "bhuiyan-96435" || body.iss !== "https://securetoken.google.com/bhuiyan-96435") return null;
    if (!body.exp || body.exp * 1000 < Date.now() || !body.sub) return null;
    // overnight-local: refetch when kid unknown (Google cert rotation must
    // not reject fresh tokens for up to an hour) and never hang on cert fetch.
    if (!certCache309 || Date.now() - certCache309.at > 3600_000 || !certCache309.certs[head.kid]) {
      const r = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com", { signal: AbortSignal.timeout(5000) });
      if (!r.ok) return null;
      certCache309 = { at: Date.now(), certs: (await r.json()) as Record<string, string> };
    }
    const cert = certCache309.certs[head.kid];
    if (!cert) return null;
    const { createVerify } = await import("crypto");
    const ok = createVerify("RSA-SHA256").update(`${h}.${b}`).verify(cert, Buffer.from(sig, "base64url"));
    return ok ? body.sub : null;
  } catch { return null; }
}

export async function POST(req: Request): Promise<Response> {
  if (!(req.headers.get("content-type") || "").includes("application/json"))
    return json({ ok: false, reason: "bad_request" }, 400);
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return json({ ok: false, reason: "too_large" }, 413);

  let body: unknown;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) // i309 bytes, not UTF-16 units
      return json({ ok: false, reason: "too_large" }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, reason: "bad_request" }, 400);
  }

  const input = (body || {}) as { message?: unknown; history?: unknown; lang?: unknown };
  const message = typeof input.message === "string" ? input.message.trim().slice(0, MAX_MESSAGE) : "";
  if (!message) return json({ ok: false, reason: "bad_request" }, 400);
  const lang = typeof input.lang === "string" && input.lang in LANG_NAME ? input.lang : "en";
  const history: Turn[] = (Array.isArray(input.history) ? input.history : [])
    .filter(
      (t): t is Turn =>
        !!t && typeof t === "object" &&
        ((t as Turn).from === "me" || (t as Turn).from === "mascot") &&
        typeof (t as Turn).text === "string" && !!(t as Turn).text.trim(),
    )
    .slice(-MAX_HISTORY_TURNS)
    .map((t) => ({ from: t.from, text: t.text.trim().slice(0, MAX_HISTORY_TEXT) }))
    .reduce<Turn[]>((acc, t) => { // i309 Gemini needs alternating roles starting with user
      if (!acc.length && t.from === "mascot") return acc;
      const last = acc[acc.length - 1];
      if (last && last.from === t.from) last.text = (last.text + "\n" + t.text).slice(0, MAX_HISTORY_TEXT);
      else acc.push({ ...t });
      return acc;
    }, []);

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openAiKey = process.env.AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!geminiKey && !openAiKey) return json({ ok: false, reason: "not_configured" }, 503);

  const bearer309 = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const uid309 = bearer309 ? await verifyFirebaseToken309(bearer309) : null;
  if (!uid309) return json({ ok: false, reason: "sign_in_required" }, 401); // FAQ fallback covers guests
  const ip = req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop()?.trim() || "unknown"; // i402 last hop, first XFF entry is client-spoofable
  // i402 hardening within existing stack: uid AND ip limited separately
  // (rotating IP no longer resets a uid quota, many uids behind one IP
  // still capped), plus a per-instance global ceiling. Shared-store
  // quota needs a new service; provider spend limit stays the ceiling.
  if (rateLimitedAll([["uid:" + uid309, RATE_LIMIT], ["ip:" + ip, RATE_LIMIT], ["global402", 120]]))
    return json({ ok: false, reason: "rate_limited" }, 429, { "Retry-After": "60" });

  try {
    const text = geminiKey
      ? await askGemini(geminiKey, lang, history, message)
      : await askOpenAiCompatible(openAiKey as string, lang, history, message);
    return json({ ok: true, text: text.slice(0, 4000) });
  } catch {
    // Generic on purpose: upstream details (and anything key-shaped) never
    // reach the client; the UI falls back to its FAQ answer.
    return json({ ok: false, reason: "upstream_error" }, 502);
  }
}
