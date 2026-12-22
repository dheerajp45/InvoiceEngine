import type { Metadata } from "next";
import Link from "next/link";
import { GuideSection, TextPage } from "@/components/landing/guide-parts";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { buildPageMetadata } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "The terms for using Invoice Engine: what the service is, what you are responsible for, what is not allowed, and how to stop using it.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <MarketingPageShell>
      <TextPage
        path="/terms"
        title="Terms of use"
        intro="These terms cover your use of Invoice Engine, with or without an account. If you don’t agree with them, please don’t use it."
      >
        <GuideSection title="What the service is">
          <p>
            Invoice Engine helps you make, store and send invoices. It does not
            process payments, collect debts, keep accounts, or give legal or tax
            advice. It is not a party to anything between you and your client.
          </p>
        </GuideSection>
        <GuideSection title="Your invoices are your responsibility">
          <p>
            Check every invoice before you send it: the amounts, the tax, and
            anything the law where you trade requires. You own what you put in.
            You allow us to store and show it only so the service can work. Keep
            your own copies of records you are required to hold.
          </p>
        </GuideSection>
        <GuideSection title="Your account">
          <p>
            Use an email address that belongs to you and keep your password
            private. You are responsible for what happens under your account.
          </p>
        </GuideSection>
        <GuideSection title="What isn’t allowed">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>False invoices, or invoices that pretend to be from someone else.</li>
            <li>Emailing invoices to people who have no reason to receive one.</li>
            <li>Using someone’s personal details without a lawful reason.</li>
            <li>Trying to break in, overload the service or reach other people’s data.</li>
          </ul>
          <p>Accounts used for any of these may be closed.</p>
        </GuideSection>
        <GuideSection title="Availability and liability">
          <p>
            Invoice Engine is free and provided as it is. It may change, have
            faults or be unavailable, and we can’t promise it will suit every
            purpose. As far as the law allows, we are not liable for losses that
            come from using it, such as a late payment or a wrong tax amount.
            Nothing here removes rights the law gives you.
          </p>
        </GuideSection>
        <GuideSection title="Stopping and changes">
          <p>
            You can delete your account in Settings at any time. If these terms
            change, the date at the top changes too. Questions go to the{" "}
            <Link href="/contact" className="font-medium text-brand underline underline-offset-2">
              contact page
            </Link>
            , and the{" "}
            <Link href="/privacy" className="font-medium text-brand underline underline-offset-2">
              privacy policy
            </Link>{" "}
            explains how data is handled.
          </p>
        </GuideSection>
      </TextPage>
    </MarketingPageShell>
  );
}
