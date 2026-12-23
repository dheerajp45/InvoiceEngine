import type { Metadata } from "next";

export const siteConfig = {
  name: "Invoice Engine",
  title: "Free Invoice Generator for Any Business | Invoice Engine",
  description:
    "Make an invoice and download the PDF with no signup. Any unit, 150+ currencies. A free account adds saved invoices, share links and email.",
  ogDescription:
    "Make an invoice and download the PDF with no signup. Any unit, 150+ currencies, free.",
  tagline: "Invoicing, simplified.",
  themeColor: "#0F766E",
  ogImage: "/og-image.png",
  creator: {
    name: "Dheeraj Panyam",
    jobTitle: "Full-Stack Developer",
    website: "https://dheerajp.in",
    linkedin: "https://www.linkedin.com/in/dheerajpanyam",
    github: "https://github.com/dheerajp45",
  },
} as const;

/**
 * Every indexable page, with the day its content last really changed. The
 * sitemap and the visible "Updated" lines both read from here, so change the
 * date only when the page's own content changes.
 */
export const PUBLIC_PAGES = {
  "/": { updated: "2026-12-23" },
  "/free-invoice-generator": { updated: "2026-12-23" },
  "/pdf-invoice-generator": { updated: "2026-12-23" },
  "/invoice-generator-for-freelancers": {
    published: "2026-12-22",
    updated: "2026-12-23",
  },
  "/how-to-create-an-invoice": {
    published: "2026-12-22",
    updated: "2026-12-23",
  },
  "/invoice-vs-receipt": { published: "2026-12-22", updated: "2026-12-23" },
  "/invoice-templates": { updated: "2026-12-23" },
  "/connect": { published: "2026-12-23", updated: "2026-12-23" },
  "/invoice-templates/freelance": { updated: "2026-12-23" },
  "/invoice-templates/hourly": { updated: "2026-12-23" },
  "/invoice-templates/product-sales": { updated: "2026-12-23" },
  "/about": { updated: "2026-12-23" },
  "/contact": { updated: "2026-12-23" },
  "/privacy": { updated: "2026-12-23" },
  "/terms": { updated: "2026-12-23" },
} as const satisfies Record<string, { published?: string; updated: string }>;

export type PublicPath = keyof typeof PUBLIC_PAGES;

/** "23 December 2026" */
export function formatPageDate(isoDay: string) {
  return new Date(`${isoDay}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getSiteUrl() {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.APP_URL ??
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export const defaultIcons: NonNullable<Metadata["icons"]> = {
  icon: [
    { url: "/favicon.ico", sizes: "48x48" },
    { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
  ],
  apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
};

export function truncateOgDescription(text: string, max = 100) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 3).trimEnd()}...`;
}

export function buildCanonical(path = "/") {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized === "/" ? "" : normalized}`;
}

type OpenGraphOptions = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
};

export function buildOpenGraph({
  title = siteConfig.title,
  description = siteConfig.ogDescription,
  path = "/",
  image = siteConfig.ogImage,
}: OpenGraphOptions = {}): Metadata["openGraph"] {
  const url = buildCanonical(path);
  const imageUrl = image.startsWith("http") ? image : buildCanonical(image);
  const ogDescription = truncateOgDescription(description);

  return {
    type: "website",
    locale: "en_US",
    url,
    siteName: siteConfig.name,
    title,
    description: ogDescription,
    images: [
      {
        url: imageUrl,
        width: 1197,
        height: 630,
        alt: `${siteConfig.name} – Free online invoice generator`,
      },
    ],
  };
}

export function buildTwitterCard(
  options: OpenGraphOptions = {}
): Metadata["twitter"] {
  const image = options.image ?? siteConfig.ogImage;

  const description = truncateOgDescription(
    options.description ?? siteConfig.ogDescription
  );

  return {
    card: "summary_large_image",
    title: options.title ?? siteConfig.title,
    description,
    images: [
      image.startsWith("http") ? image : buildCanonical(image),
    ],
  };
}

/** Log-in and similar pages: kept out of search, with their own title and URL. */
export function privatePageMetadata(title: string, path: string): Metadata {
  return {
    title,
    alternates: { canonical: buildCanonical(path) },
    robots: { index: false, follow: false },
  };
}

export type FaqItem = {
  question: string;
  answer: string;
};

type MarketingPageMetadataOptions = {
  title: string;
  description: string;
  path: PublicPath;
};

export function buildPageMetadata({
  title,
  description,
  path,
}: MarketingPageMetadataOptions): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: buildCanonical(path),
    },
    openGraph: buildOpenGraph({
      title: `${title} | ${siteConfig.name}`,
      description,
      path,
    }),
    twitter: buildTwitterCard({
      title: `${title} | ${siteConfig.name}`,
      description,
      path,
    }),
  };
}

export function buildFaqJsonLd(items: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildArticleJsonLd({
  headline,
  description,
  path,
}: {
  headline: string;
  description: string;
  path: PublicPath;
}) {
  const page: { published?: string; updated: string } = PUBLIC_PAGES[path];
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    mainEntityOfPage: buildCanonical(path),
    image: buildCanonical(siteConfig.ogImage),
    datePublished: page.published ?? page.updated,
    dateModified: page.updated,
    author: {
      "@type": "Person",
      name: siteConfig.creator.name,
      url: buildCanonical("/about"),
      sameAs: [siteConfig.creator.website],
    },
    publisher: {
      "@type": "Organization",
      "@id": `${getSiteUrl()}/#organization`,
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };
}

export function buildBreadcrumbJsonLd(
  trail: readonly { name: string; path: PublicPath }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.name,
      item: buildCanonical(step.path),
    })),
  };
}

export function getHomeJsonLd() {
  const { creator } = siteConfig;
  const organizationId = `${getSiteUrl()}/#organization`;
  const personId = `${getSiteUrl()}/#creator`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteConfig.name,
        url: getSiteUrl(),
        logo: buildCanonical("/icon-512.png"),
        founder: { "@id": personId },
      },
      {
        "@type": "WebSite",
        "@id": `${getSiteUrl()}/#website`,
        name: siteConfig.name,
        url: getSiteUrl(),
        publisher: { "@id": organizationId },
      },
      {
        "@type": "SoftwareApplication",
        name: siteConfig.name,
        url: getSiteUrl(),
        description: siteConfig.description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        author: { "@id": personId },
        publisher: { "@id": organizationId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: creator.name,
        jobTitle: creator.jobTitle,
        url: buildCanonical("/about"),
        sameAs: [creator.website, creator.linkedin, creator.github],
        knowsAbout: [
          "Next.js",
          "TypeScript",
          "PostgreSQL",
          "Prisma",
          "Full-Stack Development",
        ],
      },
    ],
  };
}
