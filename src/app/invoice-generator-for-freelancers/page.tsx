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
  title: "Invoice Generator for Freelancers",
  description:
    "A free, lightweight invoice generator built for freelancers and independent consultants. Bill hourly or fixed projects, export PDFs, and share secure client links.",
  path: "/invoice-generator-for-freelancers",
  keywords: [
    "invoice generator for freelancers",
    "freelance invoice maker",
    "free freelance invoice",
    "consultant invoice generator",
  ],
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Can freelancers use Invoice Engine for hourly and fixed-price work?",
    answer:
      "Yes, every line item supports flexible quantities, units (such as hours, days, or deliverables), and unit prices. That makes it easy to bill hourly consulting, monthly retainers, or fixed-scope projects on the same invoice.",
  },
  {
    question: "How do I bill repeat clients faster?",
    answer:
      "Open your dashboard and duplicate a previous invoice in one click. Update the invoice number, date, and line items, then download the new PDF or share the link.",
  },
  {
    question: "Can I add my own business details and currency?",
    answer:
      "Yes, your business settings store your personal or studio name, address, tax ID, and preferred currency so every invoice includes them automatically.",
  },
  {
    question: "Do my freelance clients need to sign up to view an invoice?",
    answer:
      "No, clients open your read-only share link directly in their browser and can download the PDF copy without creating an account.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/how-to-create-an-invoice",
    title: "How to Create an Invoice",
    description:
      "Follow a clear 7-step structure so every freelance invoice is complete.",
  },
  {
    href: "/pdf-invoice-generator",
    title: "PDF Invoice Generator",
    description:
      "See how Invoice Engine turns your saved invoices into clean, print-ready PDFs.",
  },
] as const;

const FREELANCER_WORKFLOW = [
  "Save your studio or personal business details once—no retyping per client",
  "Bill decimal hours, days, or fixed project milestones with custom units",
  "Duplicate last month’s retainer invoice in one click for fast repeat billing",
  "Add payment instructions, bank details, or project notes at the bottom",
  "Download a crisp PDF or email a read-only link straight from the app",
  "Keep all client invoices searchable in one private workspace",
] as const;

export default function InvoiceGeneratorForFreelancersPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          For Freelancers & Consultants
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Invoice Generator for Freelancers
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Freelancers need a fast, dependable way to turn completed work into a
          clear bill without paying for heavy accounting suites. Invoice Engine
          is a free online invoice generator that lets independent designers,
          developers, writers, and consultants create professional invoices, export
          PDFs, and share secure read-only links with clients anywhere in the
          world.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Start Free as a Freelancer
            <ArrowRightIcon />
          </Link>
          <Link
            href="/free-invoice-generator"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Explore all features
          </Link>
        </div>

        <section className="mt-12 rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Designed around how freelancers actually bill
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Whether you send two invoices a month or twenty, Invoice Engine
            keeps the process quick and repeatable.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {FREELANCER_WORKFLOW.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-gray-700"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-[#0F766E] ring-1 ring-emerald-100/80">
                  <CheckIcon className="size-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Tips for cleaner freelance invoices
          </h2>
          <ul className="list-disc space-y-2.5 pl-5 text-base leading-relaxed text-gray-600">
            <li>
              <strong className="font-semibold text-gray-900">
                Be specific with line items:
              </strong>{" "}
              Write “Homepage redesign — Sprint 2” instead of “Design work” so
              clients approve the bill without back-and-forth questions.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                Include payment instructions in notes:
              </strong>{" "}
              Add your due date and preferred transfer method clearly at the
              bottom of the invoice.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                Keep a consistent numbering system:
              </strong>{" "}
              Sequential numbers make tax season and client bookkeeping much
              easier.
            </li>
          </ul>
        </section>
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="Freelance invoicing FAQ"
        subheading="Answers for freelancers, consultants, and solo studios."
        id="freelancer-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Send your next freelance invoice in minutes"
        description="Free online invoice generator with PDF export and shareable client links."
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
