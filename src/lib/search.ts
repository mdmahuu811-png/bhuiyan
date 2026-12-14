// Transliteration / synonym aliases so Banglish, Bangla, Hindi and Nepali
// searches find English-labelled creators & campaigns (iteration 5).
// Keys are what people type; values are words present in our data
// (category names, platforms, taglines, districts).
const ALIASES: Record<string, string[]> = {
  gaming: ["entertainment", "tech"], game: ["entertainment", "tech"], gamer: ["entertainment"],
  "গেমিং": ["entertainment", "tech"], "गेमिंग": ["entertainment", "tech"], "गेमिङ": ["entertainment", "tech"],
  geming: ["entertainment", "tech"], gamingvideo: ["entertainment"],
  comedy: ["comedy"], funny: ["comedy"], hasi: ["comedy"], hashir: ["comedy"], moja: ["comedy"],
  "হাসি": ["comedy"], "कॉमेडी": ["comedy"], "हास्य": ["comedy"],
  beauty: ["beauty"], makeup: ["beauty"], saj: ["beauty"], fashion: ["beauty", "fashion"],
  poshak: ["beauty", "fashion"], "সাজ": ["beauty"], "ফ্যাশন": ["fashion"], "मेकअप": ["beauty"], "फैशन": ["fashion"],
  food: ["food"], khabar: ["food"], ranna: ["food"], recipe: ["food"], cooking: ["food"], restaurant: ["food"],
  "খাবার": ["food"], "রান্না": ["food"], "खाना": ["food"], "खाना पकाउने": ["food"],
  tech: ["tech"], gadget: ["tech"], mobile: ["tech"], phone: ["tech"], review: ["tech"],
  "টেক": ["tech"], "मोबाइल": ["tech"], "प्रविधि": ["tech"],
  sports: ["sports"], cricket: ["sports"], khela: ["sports"], football: ["sports"], fitness: ["sports"],
  "খেলা": ["sports"], "ক্রিকেট": ["sports"], "क्रिकेट": ["sports"], "खेल": ["sports"],
  education: ["education"], porashona: ["education"], study: ["education"], teacher: ["education"], shikkha: ["education"],
  "পড়াশোনা": ["education"], "শিক্ষা": ["education"], "पढ़ाई": ["education"], "शिक्षा": ["education"],
  village: ["village"], gram: ["village"], rural: ["village"], lifestyle: ["village"],
  "গ্রাম": ["village"], "गाउँ": ["village"], "गाँव": ["village"],
  music: ["music"], gan: ["music"], song: ["music"], dance: ["music"], nach: ["music"],
  "গান": ["music"], "নাচ": ["music"], "गाना": ["music"], "गीत": ["music"], "नाच": ["music"],
  business: ["business"], finance: ["business"], dollar: ["business"], bebsha: ["business"], byabsha: ["business"],
  "ব্যবসা": ["business"], "টাকা": ["business"], "व्यवसाय": ["business"], "पैसा": ["business"],
  dhaka: ["dhaka"], "ঢাকা": ["dhaka"], chattogram: ["chattogram"], chittagong: ["chattogram"],
  "চট্টগ্রাম": ["chattogram"], khulna: ["khulna"], "খুলনা": ["khulna"], sylhet: ["sylhet"], "সিলেট": ["sylhet"],
  rajshahi: ["rajshahi"], barishal: ["barishal"], barisal: ["barishal"],
  fb: ["facebook"], facebook: ["facebook"], "ফেসবুক": ["facebook"],
  yt: ["youtube"], youtube: ["youtube"], "ইউটিউব": ["youtube"],
  tiktok: ["tiktok"], "টিকটক": ["tiktok"], insta: ["instagram"], instagram: ["instagram"],
  creator: [""], influencer: [""], promotor: [""], promoter: [""],
  logo: [""], promo: [""], promotion: [""], brand: [""], hire: [""], sponsor: [""],
  "লোগো": [""], "প্রমোশন": [""], "ব্র্যান্ড": [""], "ক্রিয়েটর": [""],
  "लोगो": [""], "प्रमोशन": [""], "ब्रांड": [""], "क्रिएटर": [""],
  "লোগো প্রমোশন": [""], "logo promotion": [""],
  ranna2: ["food"], khabar2: ["food"], hashi: ["comedy"], moja2: ["comedy"],
"হাসির": ["comedy"], "मज़ा": ["comedy"], "रमाइलो": ["comedy"],
  "ভিলেজ": ["village"], "ग्राम": ["village"], "शिक्षा2": ["education"],
};

// Iteration 26: fold case, zero-width joiners and Latin diacritics so
// mixed-script / transliterated queries behave identically in 4 languages.
const norm = (s: string) => s.toLowerCase().replace(/[\u200c\u200d]/g, "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();

// Expand a typed query into the set of terms that may match our data.
// The raw query is always included; aliases add English equivalents.
export function expandQuery(q: string): string[] {
  const n = norm(q);
  if (!n) return [];
  const out = new Set<string>([n]);
  for (const token of n.split(/\s+/)) {
    out.add(token);
    (ALIASES[token] ?? []).forEach((a) => a && out.add(a));
  }
  (ALIASES[n] ?? []).forEach((a) => a && out.add(a));
  return [...out];
}

export function matchesQuery(haystack: string, q: string): boolean {
  if (!q.trim()) return true;
  const h = haystack.toLowerCase();
  return expandQuery(q).some((term) => term && h.includes(term));
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

// "Did you mean" — closest known word within a small edit distance.
export function didYouMean(q: string, vocab: string[]): string | null {
  const n = norm(q);
  if (n.length < 3) return null;
  if (ALIASES[n] || vocab.some((v) => norm(v) === n)) return null;
  let best: string | null = null; let bestD = 3;
  for (const v of [...vocab, ...Object.keys(ALIASES)]) {
    const d = editDistance(n, norm(v));
    if (d < bestD) { bestD = d; best = v; }
  }
  return bestD <= 2 ? best : null;
}
