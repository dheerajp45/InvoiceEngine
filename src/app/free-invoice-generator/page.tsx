import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import {
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import { buildFaqJsonLd, buildPageMetadata, type FaqItem } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Online Invoice Generator",
  description:
    "Create professional invoices online for free with Invoice Engine. Save your business profile, export clean PDF invoices, and share secure read-only links with clients.",
  path: "/free-invoice-generator",
  keywords: [
    "free invoice generator",
    "free online invoice generator",
    "online invoice maker",
    "create invoice online free",
  ],
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Is this online invoice generator completely free?",
    answer:
      "Yes, Invoice Engine is free to use. You can create, edit, duplicate, download PDF invoices, and share client links without paying for a subscription.",
  },
  {
    question: "Can I save my business details for future invoices?",
    answer:
      "Yes, your business settings store your business name, address, tax ID, and preferred currency. Every new invoice automatically pulls those details so you never have to retype them.",
  },
  {
    question: "How do clients receive my invoice?",
    answer:
      "You can download a PDF to attach manually, copy a unique read-only share link, or email the invoice from Invoice Engine with the PDF attached and a link to view it online.",
  },
  {
    question: "Does Invoice Engine work for international clients?",
    answer:
      "Yes, you can configure your preferred currency and tax rate in business settings and send clean, universally readable invoices to clients anywhere in the world.",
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
] as const;

const INCLUDED_FEATURES = [
  "Reusable business profile with your name, address, currency, and tax details",
  "Line items with descriptions, quantities, units, rates, taxes, and discounts",
  "Automatic subtotal and grand total calculation with clean formatting",
  "One-click PDF export for emailing or archiving",
  "Unique read-only share links so clients can view and download without signing in",
  "Searchable dashboard with quick duplicate actions for repeat billing",
] as const;

export default function FreeInvoiceGeneratorPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Online Invoice Maker
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Free Online Invoice Generator
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          A free online invoice generator lets you create itemized,
          client-ready bills in your browser without spreadsheets or paid
          accounting software. Invoice Engine is a free online invoice generator
          designed for freelancers, consultants, and small businesses who want
          fast PDF exports, saved workspaces, and secure shareable links.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Create a Free Invoice
            <ArrowRightIcon />
          </Link>
          <Link
            href="/how-to-create-an-invoice"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Read the step-by-step guide
          </Link>
        </div>

        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            What you can do with Invoice Engine
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Instead of fighting document margins or rebuilding a template each
            month, keep every invoice structured in one private workspace.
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
                1. Set up your business profile once.
              </strong>{" "}
              Add your business name, address, currency, and tax details
              in settings so every document starts pre-filled.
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
                4. Export PDF or send a share link.
              </strong>{" "}
              Download the PDF immediately, copy a secure read-only link, or
              email it from the invoice page with the PDF attached and a link
              to view it online.
            </li>
          </ol>
        </section>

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
        </section>
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="Free invoice generator FAQ"
        subheading="Common questions about creating invoices online with Invoice Engine."
        id="free-generator-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Create your first invoice free"
        description="Save your business details once, export clean PDFs, and share secure links with clients."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(FAQ_ITEMS)),
        }}
      />
    </MarketingPageShell>
  );
}
