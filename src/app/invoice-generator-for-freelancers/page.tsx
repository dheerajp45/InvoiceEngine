import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import {
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import {
  GuideByline,
  GuideSection,
  GuideTable,
} from "@/components/landing/guide-parts";
import { buildFaqJsonLd, buildPageMetadata, type FaqItem } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Invoice Generator for Freelancers",
  description:
    "Bill hours, fixed prices, retainers and deposits with a free invoice generator for freelancers. Example lines to copy, and a PDF with no signup.",
  path: "/invoice-generator-for-freelancers",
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
  {
    href: "/invoice-templates",
    title: "Free invoice templates",
    description:
      "Freelance, hourly and product sales invoices to fill in online or in Excel.",
  },
] as const;

const FREELANCER_WORKFLOW = [
  "Save your studio or personal business details once—no retyping per client",
  "Bill decimal hours, days, or fixed project milestones with custom units",
  "Duplicate last month’s retainer invoice in one click for fast repeat billing",
  "Add payment instructions, bank details, or project notes at the bottom",
  "Download a crisp PDF, or email it with the PDF attached and a link to view online",
  "Keep all client invoices searchable in one private workspace",
] as const;

export default function InvoiceGeneratorForFreelancersPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          For Freelancers & Consultants
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Invoice Generator for Freelancers
        </h1>

        <GuideByline
          path="/invoice-generator-for-freelancers"
          headline="Invoice Generator for Freelancers"
          description="How freelancers can bill hourly, fixed-price, retainer and deposit work, with example lines and payment wording."
        />

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Invoice Engine is a free invoice generator for designers, developers,
          writers, consultants and anyone else who works for themselves. Bill
          hours, days or a fixed price in your client’s currency and download the
          PDF without an account.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/free-invoice-generator#try-it"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Make an invoice, no signup
            <ArrowRightIcon />
          </Link>
          <Link
            href="/invoice-templates/freelance"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            See the freelance template
          </Link>
        </div>

        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Designed around how freelancers actually bill
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Decimal hours, any unit and payment notes work without an account.
            Saving, duplicating and emailing need a free one.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {FREELANCER_WORKFLOW.map((item) => (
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

        <GuideSection title="How to bill each kind of work">
          <GuideTable
            head={["Arrangement", "Example line", "When to send it"]}
            rows={[
              ["Hourly", "Copy editing, 6.5 hrs × 55.00", "Weekly, or at the end of the month"],
              ["Fixed price", "Logo design, final files, 1 × 900.00", "On delivery, or at each milestone"],
              ["Retainer", "January support retainer, 1 month × 750.00", "On the same day each month, often in advance"],
              ["Deposit", "50% deposit, website project, 1 × 1,500.00", "Before work starts"],
              ["Expenses", "Stock photo licence, 3 pcs × 12.00", "With the next invoice, receipts attached"],
            ]}
          />
          <p>
            These can share one invoice, because every line has its own unit. For
            a fixed price, leave the unit blank and it reads as a flat fee.
          </p>
        </GuideSection>

        <GuideSection title="Working out an hourly invoice">
          <p>
            Say you worked 2 hours 15 minutes on Monday and 4 hours 20 minutes on
            Tuesday, at 60.00 an hour. As decimals that is 2.25 and 4.33 hours, or
            6.58 in total. The line reads 6.58 hrs × 60.00, which comes to 394.80.
          </p>
          <p>
            Rounding to the nearest quarter hour gives 2.25 and 4.25 hours, or
            390.00. Either is fine if you agreed it first. The{" "}
            <Link href="/invoice-templates/hourly" className="font-medium text-brand underline underline-offset-2">
              hourly invoice template
            </Link>{" "}
            is set up for this.
          </p>
        </GuideSection>

        <GuideSection title="Billing a client in another country">
          <p>
            Agree on the currency before you quote, and use that currency on the
            invoice. If the client pays in theirs, decide who covers the transfer
            and exchange fees and write it in the note, for example: “Please send
            the full amount in euros. Bank charges are paid by the sender.”
          </p>
          <p>
            Tax on work for foreign clients often follows different rules from
            work at home. Check with your tax authority before adding or leaving
            out tax.
          </p>
        </GuideSection>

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
        heading="Send your next freelance invoice in about a minute"
        description="Fill it in, download the PDF and send it. Make an account only if you want to keep it."
        ctaLabel="Make an invoice"
        ctaHref="/free-invoice-generator#try-it"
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
