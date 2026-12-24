import type { Metadata } from "next";
import Link from "next/link";
import { GuideSection, JsonLd, SourceLink, TextPage } from "@/components/landing/guide-parts";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { buildPageMetadata, buildTrustPageJsonLd, siteConfig } from "../../../lib/seo";

const DESCRIPTION =
  "Invoice Engine is a free invoice generator built and run by one developer, Dheeraj Panyam. What it does, what it doesn’t do, and who is behind it.";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description: DESCRIPTION,
  path: "/about",
});

export default function AboutPage() {
  const { creator } = siteConfig;
  return (
    <MarketingPageShell>
      <TextPage
        path="/about"
        title="About Invoice Engine"
        intro="Invoice Engine turns finished work or a sale into a clear invoice in about a minute. It is free, and you can make a PDF without an account."
      >
        <GuideSection title="Who builds it">
          <p>
            Invoice Engine is built and run by {creator.name}, a full-stack
            developer. It is a one-person project. See my other work at{" "}
            <SourceLink href={creator.website}>dheerajp.in</SourceLink>, or find
            me on{" "}
            <SourceLink href={creator.linkedin}>LinkedIn</SourceLink> and{" "}
            <SourceLink href={creator.github}>GitHub</SourceLink>.
          </p>
        </GuideSection>
        <GuideSection title="What it does">
          <p>
            You list what you sold as a quantity, a unit and a price per unit. It
            works out the lines, tax, discount and total in any of 150+
            currencies, and gives you a PDF. With a free account you can also
            save invoices, share a read-only link and email the PDF to a client.
          </p>
        </GuideSection>
        <GuideSection title="What it doesn’t do">
          <p>
            It does not take payments, track who has paid, send reminders or keep
            your books. It cannot tell you which tax rules apply to you. If you
            need those, use accounting software or ask an accountant.
          </p>
        </GuideSection>
        <GuideSection title="How the guides are written">
          <p>
            The guides explain invoicing in general terms and describe how this
            app behaves. Where a guide says what an invoice must contain by law,
            it names the country and links to the government page. Something
            wrong or out of date? <Link href="/contact" className="font-medium text-brand underline underline-offset-2">Tell me</Link>.
          </p>
        </GuideSection>
      </TextPage>
      <JsonLd
        data={buildTrustPageJsonLd({
          type: "AboutPage",
          name: "About Invoice Engine",
          description: DESCRIPTION,
          path: "/about",
        })}
      />
    </MarketingPageShell>
  );
}
