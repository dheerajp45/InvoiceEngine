import type { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { LandingCta } from "@/components/landing/landing-cta";
import { HOME_FAQ_ITEMS, LandingFaq } from "@/components/landing/landing-faq";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNav } from "@/components/landing/landing-nav";
import {
  FeaturesSection,
  HowItWorksSection,
  WhoItsForSection,
} from "@/components/landing/landing-sections";
import { MidnightMist } from "@/components/landing/midnight-mist";
import {
  buildCanonical,
  buildFaqJsonLd,
  buildOpenGraph,
  buildTwitterCard,
  getHomeJsonLd,
  siteConfig,
} from "../../lib/seo";

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  alternates: {
    canonical: buildCanonical("/"),
  },
  openGraph: buildOpenGraph({
    title: siteConfig.title,
    path: "/",
  }),
  twitter: buildTwitterCard({
    title: siteConfig.title,
    path: "/",
  }),
};

export default function HomePage() {
  return (
    <MidnightMist>
      <LandingNav />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        <WhoItsForSection />
        <LandingFaq items={HOME_FAQ_ITEMS} />
        <LandingCta />
      </main>
      <LandingFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getHomeJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(HOME_FAQ_ITEMS)),
        }}
      />
    </MidnightMist>
  );
}
