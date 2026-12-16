// Iteration 10: structured data + hreflang helpers.
// Honesty rule: only facts already shown on the page go into JSON-LD.
// No aggregateRating / review schema is emitted (no verified review corpus),
// and no offer prices are invented here.
export const SITE = "https://bhuiyan-peach.vercel.app";
export const SITE_NAME = "Iftopia";

// The UI language is a client preference (bn/en/hi/ne); hreflang points at the
// same URL with a lang hint so search engines can map the four variants.
export function langAlternates(path: string) {
  const p = path; // i227 home keeps "/" so ?lang survives Next metadata normalisation
  return {
    canonical: path,
    languages: { // i227 no trailing-slash hreflang (308 redirect) and home keeps ?lang (was collapsing to one URL)
      en: `${SITE}${p}?lang=en`,
      "bn-BD": `${SITE}${p}?lang=bn`,
      "hi-IN": `${SITE}${p}?lang=hi`,
      "ne-NP": `${SITE}${p}?lang=ne`,
      "x-default": `${SITE}${p}`, // i232 absolute x-default
    },
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE,
  logo: `${SITE}/icon.svg`,
  description:
    "Logo-promotion platform in Bangladesh: Facebook, TikTok and YouTube promoters apply to campaigns and earn in US dollars per million counted views, at the rate shown on each campaign.", /* i222 promoter-only honest wording, no brand-hire claim */
  areaServed: ["BD", "IN", "NP"],
  knowsLanguage: ["en", "bn-BD", "hi-IN", "ne-NP"],
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE,
  inLanguage: ["en", "bn-BD", "hi-IN", "ne-NP"],
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE}/campaigns?q={search_term_string}` }, // i232 promoter campaign search
    "query-input": "required name=search_term_string",
  },
};

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbLd(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: SITE + c.path,
    })),
  };
}
