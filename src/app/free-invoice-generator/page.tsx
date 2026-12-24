import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import {
  CONNECT_GUIDE_LINK,
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import { GuideSection, GuideTable, JsonLd } from "@/components/landing/guide-parts";
import { TryItSection } from "@/components/landing/try-it-section";
import { buildFaqJsonLd, buildPageMetadata, type FaqItem } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Invoice Generator, No Sign-Up (PDF)",
  description:
    "Free invoice generator with no sign-up: fill in the invoice and download the PDF. No email address, any unit, 150+ currencies, tax worked out.",
  path: "/free-invoice-generator",
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Can I really download the PDF without signing up?",
    answer:
      "Yes. Fill in the form on this page and press Download PDF. The file is made in your browser, and we do not ask for an email address.",
  },
  {
    question: "Where is my invoice kept if I have no account?",
    answer:
      "In this browser, on this device. It is still there when you come back, but clearing your browser data removes it, and it does not appear on your other devices. A free account stores it for you.",
  },
  {
    question: "Is this online invoice generator completely free?",
    answer:
      "Yes, Invoice Engine is free to use. You can create, edit, duplicate, download PDF invoices, and share client links without paying for a subscription.",
  },
  {
    question: "Can I save my business details for future invoices?",
    answer:
      "With a free account, yes. Your business settings store your business name, address, tax ID, and preferred currency. Every new invoice automatically pulls those details so you never have to retype them.",
  },
  {
    question: "How do clients receive my invoice?",
    answer:
      "Without an account, download the PDF and send it however you like. With a free account you can also copy a read-only share link, or email the invoice from Invoice Engine with the PDF attached.",
  },
  {
    question: "Does Invoice Engine work for international clients?",
    answer:
      "Yes, you choose from 150+ currencies on each invoice, and amounts are written the way that currency is normally read.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/pdf-invoice-generator",
    title: "PDF Invoice Generator",
    description:
      "Export crisp, print-ready PDF invoices with automatic totals and clean formatting.",
  },
  {
    href: "/how-to-create-an-invoice",
    title: "How to Create an Invoice",
    description:
      "A step-by-step checklist of every field to include before sending an invoice.",
  },
  {
    href: "/invoice-generator-for-freelancers",
    title: "Invoice Generator for Freelancers",
    description:
      "Bill by the hour, day or project, with your own units and a share link for clients.",
  },
  CONNECT_GUIDE_LINK,
] as const;

const INCLUDED_FEATURES = [
  "Line items with descriptions, quantities, units, rates, taxes, and discounts",
  "Automatic subtotal and grand total calculation with clean formatting",
  "150+ currencies, chosen per invoice",
  "A live preview that shows the invoice as you type",
  "A print-ready PDF, with no account and no cost",
  "A draft that waits in your browser until you come back",
] as const;

export default function FreeInvoiceGeneratorPage() {
  return (
    <MarketingPageShell>
      <article>
        <div className="mx-auto w-full max-w-4xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          No account needed
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Free invoice generator with no sign-up
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Fill in the invoice below and download it as a PDF. You don’t need an
          account, and we don’t ask for your email address. The totals, tax and
          discount are worked out as you type.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="#try-it"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Make my invoice
            <ArrowRightIcon />
          </Link>
          <Link
            href="/how-to-create-an-invoice"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Read the step-by-step guide
          </Link>
        </div>
        </div>

        <TryItSection heading="Make your invoice" />

        <div className="mx-auto w-full max-w-4xl px-4 pb-8 sm:px-6">
        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            What you get without an account
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Everything needed to make one correct invoice and send it yourself.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {INCLUDED_FEATURES.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-gray-700"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand ring-1 ring-brand-line">
                  <CheckIcon className="size-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            How to make an invoice online in about a minute
          </h2>
          <ol className="space-y-4 text-base leading-relaxed text-gray-600">
            <li>
              <strong className="font-semibold text-gray-900">
                1. Say who it is from.
              </strong>{" "}
              Add your business or own name, and your address and tax ID if you
              need them on the invoice.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                2. Enter client and line item details.
              </strong>{" "}
              Add your customer’s name and contact info, invoice number, date,
              and each product or service with quantity, unit, and rate.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                3. Apply tax, discounts, and notes.
              </strong>{" "}
              Totals update automatically so you avoid manual math errors.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                4. Download the PDF.
              </strong>{" "}
              Send it by email, message or post. If you would rather share a
              link or email it from here, a free account does that and your
              invoice comes with you.
            </li>
          </ol>
        </section>

        <GuideSection title="With and without an account">
          <GuideTable
            head={["", "No account", "Free account"]}
            rows={[
              ["Make an invoice and download the PDF", "Yes", "Yes"],
              ["Where the invoice is kept", "This browser only", "Your account, on any device"],
              ["Several saved invoices", "No, one draft at a time", "Yes, with search and duplicate"],
              ["Share link for your client", "No", "Yes"],
              ["Email the PDF from the app", "No", "Yes, once you confirm your email"],
              ["Cost", "Free", "Free"],
            ]}
          />
        </GuideSection>

        <section className="mt-12 space-y-3">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Built for clean documents, not bloated accounting
          </h2>
          <p className="text-base leading-relaxed text-gray-600">
            Many small teams only need a reliable way to issue clear invoices
            and keep a tidy history of what was sent. Invoice Engine focuses
            strictly on document creation, PDF generation, and client-friendly
            sharing—so your billing workflow stays lightweight and easy to use
            on desktop or mobile.
          </p>
          <p className="text-base leading-relaxed text-gray-600">
            Prefer to describe the work in a chat? Use Invoice Engine as an{" "}
            <Link
              href="/connect"
              className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong"
            >
              AI invoice generator for ChatGPT and Claude
            </Link>
            , with a free account.
          </p>
        </section>
        </div>
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="No-signup invoice FAQ"
        subheading="What happens to your invoice, and what an account adds."
        id="free-generator-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Billing the same clients again?"
        description="A free account keeps your details and invoices, so next month’s is a copy with a new date."
        ctaLabel="Create a free account"
      />
      <JsonLd data={buildFaqJsonLd(FAQ_ITEMS)} />
    </MarketingPageShell>
  );
}
