// Iteration 10: structured data + hreflang helpers.
// Honesty rule: only facts already shown on the page go into JSON-LD.
// No aggregateRating / review schema is emitted (no verified review corpus),
// and no offer prices are invented here.
export const SITE = "https://bhuiyan-peach.vercel.app";
export const SITE_NAME = "Bhuiyan";

// The UI language is a client preference (bn/en/hi/ne); hreflang points at the
// same URL with a lang hint so search engines can map the four variants.
export function langAlternates(path: string) {
  const p = path === "/" ? "" : path;
  return {
    canonical: path,
    languages: {
      "bn-BD": `${p}/?lang=bn`,
      en: `${p}/?lang=en`,
      "hi-IN": `${p}/?lang=hi`,
      "ne-NP": `${p}/?lang=ne`,
      "x-default": path,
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
    "Logo-promotion marketplace in Bangladesh: brands hire Facebook, TikTok and YouTube creators and pay per million counted views agreed per campaign (launch preview).",
  areaServed: ["BD", "IN", "NP"],
  knowsLanguage: ["bn-BD", "en", "hi-IN", "ne-NP"],
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE,
  inLanguage: ["bn-BD", "en", "hi-IN", "ne-NP"],
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE}/creators?q={search_term_string}` },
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
