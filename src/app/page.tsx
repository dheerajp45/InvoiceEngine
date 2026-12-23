import type { Metadata } from "next";
import { CurrencyStrip } from "@/components/landing/currency-strip";
import { HeroSection } from "@/components/landing/hero-section";
import { LandingCta } from "@/components/landing/landing-cta";
import { HOME_FAQ_ITEMS, LandingFaq } from "@/components/landing/landing-faq";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNav } from "@/components/landing/landing-nav";
import {
  AiToolsSection,
  FeaturesSection,
  HowItWorksSection,
  WhoItsForSection,
} from "@/components/landing/landing-sections";
import { MidnightMist } from "@/components/landing/midnight-mist";
import { MobileCtaBar } from "@/components/landing/mobile-cta-bar";
import { TryItSection } from "@/components/landing/try-it-section";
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
      <main id="main-content">
        <HeroSection />
        <CurrencyStrip />
        <HowItWorksSection />
        <TryItSection />
        <FeaturesSection />
        <AiToolsSection />
        <WhoItsForSection />
        <LandingFaq items={HOME_FAQ_ITEMS} />
        <LandingCta />
      </main>
      <LandingFooter />
      <MobileCtaBar />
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
