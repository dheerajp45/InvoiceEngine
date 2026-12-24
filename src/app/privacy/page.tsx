import type { Metadata } from "next";
import Link from "next/link";
import { GuideSection, GuideTable, TextPage } from "@/components/landing/guide-parts";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { buildPageMetadata } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "What Invoice Engine stores with and without an account, who can see your invoices, what connected AI tools can do, and how to delete your data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <MarketingPageShell>
      <TextPage
        path="/privacy"
        title="Privacy policy"
        intro="Without an account, the invoice you type stays in your browser. With an account, your invoices are stored so you can come back to them, and you can delete everything at any time."
      >
        <GuideSection title="If you don’t have an account">
          <p>
            Your draft is kept in your own browser’s storage, and the PDF is made
            on your device. The draft is not sent to us. It stays until you
            press “Start over”, save it to an account or clear your browser data,
            so use “Start over” on a shared computer.
          </p>
          <p>
            Making a PDF downloads a font from the jsDelivr network, which sees
            your IP address as any web server does. It does not receive your
            invoice.
          </p>
        </GuideSection>
        <GuideSection title="If you have an account">
          <p>We store:</p>
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              your name and email address, and your password in hashed form if you
              set one;
            </li>
            <li>
              if you use Google to log in, your Google account ID, profile picture
              link and the login tokens Google issues;
            </li>
            <li>
              your business name, address, tax ID, currency and number format, if
              you add them;
            </li>
            <li>
              your invoices, including your clients’ names, email addresses and
              phone numbers, and what you billed;
            </li>
            <li>
              for each login session, the IP address and browser type, to keep the
              account secure;
            </li>
            <li>
              if you connect an AI tool, a record that you allowed it, which app
              it is and the access tokens it uses, so it can reach your account
              until you disconnect it.
            </li>
          </ul>
          <p>
            A cookie keeps you logged in. We also read the country your request
            comes from to suggest a currency. We do not sell your data or show
            adverts.
          </p>
        </GuideSection>
        <GuideSection title="Who can see an invoice">
          <p>
            You, any AI tool you connect to your account (see below), and anyone
            you give a share link to. Anyone who has an invoice’s share link can
            open it and download the PDF without logging in, so treat the link
            like the document itself. Shared invoices ask search engines not to
            list them.
          </p>
        </GuideSection>
        <GuideSection title="AI tools you connect">
          <p>
            You can connect an AI tool such as ChatGPT, Claude or Cursor to your
            account. Nothing is shared with it until you log in and press Allow
            on the Invoice Engine screen that names the app.
          </p>
          <p>Once you allow it, the AI tool can:</p>
          <ul className="list-disc space-y-2.5 pl-5">
            <li>see your name and email address;</li>
            <li>
              create, read, search, copy and edit your invoices, including your
              clients’ names, email addresses and phone numbers and what you
              billed, and total them by currency;
            </li>
            <li>
              keep that access while you are logged out of Invoice Engine, until
              it is disconnected.
            </li>
          </ul>
          <p>
            It can’t delete invoices, email your clients, or change your
            settings, password or account. What the AI tool does with the
            invoice details it reads is covered by that tool’s own privacy
            policy, not this one.
          </p>
          <p>
            To disconnect an AI tool, use Settings → Connected AI apps, or remove
            Invoice Engine in the AI tool’s connector settings. Changing or
            resetting your Invoice Engine password disconnects every AI tool at
            once. Invoices it made stay in your account.
          </p>
        </GuideSection>
        <GuideSection title="Services that handle data for us">
          <GuideTable
            head={["Service", "What for", "What it handles"]}
            rows={[
              ["Vercel", "Hosting and visit statistics", "Requests to the site, including IP addresses, and page view counts"],
              ["Neon", "Database", "Everything listed under “If you have an account”"],
              ["Resend", "Sending email", "Account emails, and the invoice PDF and address when you email a client"],
              ["Google", "Optional login", "Your login, only if you choose Google"],
              ["jsDelivr", "Font for PDFs", "Your IP address when your browser makes a PDF"],
            ]}
          />
        </GuideSection>
        <GuideSection title="Your clients’ details">
          <p>
            You decide whose details go on an invoice and are responsible for
            having a good reason to use them. We use them only to show, store and
            send the invoices you make.
          </p>
        </GuideSection>
        <GuideSection title="Keeping and deleting data">
          <p>
            We keep account data until you delete it. Deleting an invoice removes
            it. Deleting your account in Settings removes your profile, settings
            and all invoices from the live database, and share links stop
            working. Emails already sent stay in the recipient’s inbox, and our
            service providers may keep logs and backups for a limited time.
          </p>
        </GuideSection>
        <GuideSection title="Questions and requests">
          <p>
            You can see, correct and download your data from your account. For
            anything else, including a request about data someone put on an
            invoice, use the{" "}
            <Link href="/contact" className="font-medium text-brand underline underline-offset-2">
              contact page
            </Link>
            . If this policy changes, the date at the top changes too.
          </p>
        </GuideSection>
      </TextPage>
    </MarketingPageShell>
  );
}
