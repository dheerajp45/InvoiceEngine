import type { Metadata } from "next";
import Link from "next/link";
import { GuideSection, JsonLd, SourceLink, TextPage } from "@/components/landing/guide-parts";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { buildPageMetadata, buildTrustPageJsonLd, siteConfig } from "../../../lib/seo";

const DESCRIPTION =
  "How to reach the developer of Invoice Engine with a question, a bug report, a correction or a privacy request.";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description: DESCRIPTION,
  path: "/contact",
});

const linkClass = "font-medium text-brand underline underline-offset-2";

export default function ContactPage() {
  const { creator } = siteConfig;
  return (
    <MarketingPageShell>
      <TextPage
        path="/contact"
        title="Contact"
        intro="Questions, bug reports and corrections all go to the person who builds Invoice Engine."
      >
        <GuideSection title="Send a message">
          <p>
            Message {creator.name} on{" "}
            <SourceLink href={creator.linkedin}>LinkedIn</SourceLink>, or find me
            on <SourceLink href={creator.github}>GitHub</SourceLink>. My own site
            is <SourceLink href={creator.website}>dheerajp.in</SourceLink>.
          </p>
          <p>
            For a bug, say what you were doing, what you expected and which
            browser you use. Please don’t send passwords or a client’s private
            details.
          </p>
        </GuideSection>
        <GuideSection title="Things you can do yourself">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              Forgot your password?{" "}
              <Link href="/password-reset-request" className={linkClass}>
                Reset it by email
              </Link>
              .
            </li>
            <li>
              To get a copy of your invoices or delete your account, open{" "}
              <Link href="/settings" className={linkClass}>
                Settings
              </Link>
              . You can download every invoice as a PDF first.
            </li>
            <li>
              Received an invoice you don’t recognise? Contact the business named
              on it. Invoice Engine only makes the document and cannot cancel or
              refund it.
            </li>
          </ul>
        </GuideSection>
      </TextPage>
      <JsonLd
        data={buildTrustPageJsonLd({
          type: "ContactPage",
          name: "Contact Invoice Engine",
          description: DESCRIPTION,
          path: "/contact",
        })}
      />
    </MarketingPageShell>
  );
}
