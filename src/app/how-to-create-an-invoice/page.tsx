import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import {
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import InvoiceDocument from "@/app/components/InvoiceDocument";
import {
  GuideByline,
  GuideSection,
  SourceLink,
} from "@/components/landing/guide-parts";
import { INVOICE_TEMPLATES } from "../../../lib/invoice-templates";
import { buildFaqJsonLd, buildPageMetadata, type FaqItem } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How to Create an Invoice (Step-by-Step)",
  description:
    "How to write an invoice step by step, with a filled-in example, what the law can require, payment terms you can copy and mistakes that delay payment.",
  path: "/how-to-create-an-invoice",
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "What must be included on a professional invoice?",
    answer:
      "A professional invoice should include your business name and contact details, your client’s details, a unique invoice number, the invoice date, an itemized list of goods or services with prices, applicable taxes or discounts, the total amount due, and payment instructions in the notes.",
  },
  {
    question: "How should I number my invoices?",
    answer:
      "Use a simple sequential format that never repeats, such as INV-2026-001, INV-2026-002, and so on. Consistent numbering makes it easy for both you and your client to reference specific bills later.",
  },
  {
    question: "Should I send an invoice as a PDF or a web link?",
    answer:
      "Both work well together. A secure read-only web link lets your client view the invoice immediately on any device, while a PDF copy gives them a fixed document to download for their records.",
  },
  {
    question: "Can I edit an invoice if I spot a mistake?",
    answer:
      "Yes, in Invoice Engine you can open any saved invoice from your dashboard, update line items, dates, or notes, and immediately download an updated PDF.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/free-invoice-generator",
    title: "Invoice generator with no sign-up",
    description:
      "Fill in an invoice and download the PDF without an account.",
  },
  {
    href: "/invoice-vs-receipt",
    title: "Invoice vs Receipt",
    description:
      "Understand when to send an invoice and when a client needs a receipt instead.",
  },
  {
    href: "/invoice-templates",
    title: "Free invoice templates",
    description:
      "Freelance, hourly and product sales invoices to fill in online or in Excel.",
  },
] as const;

const INVOICE_STEPS = [
  {
    title: "1. Add your business header",
    body: "Put your business name, address, and any required tax ID at the top so the client knows immediately who is billing them.",
  },
  {
    title: "2. Include your client’s details",
    body: "List the client’s name or company, email address, and phone number. Accurate client info prevents delays in accounts payable.",
  },
  {
    title: "3. Assign a unique invoice number and date",
    body: "Every invoice needs a distinct identifier (for example, INV-2026-0042) and the issue date so both parties can track it easily.",
  },
  {
    title: "4. Itemize your work clearly",
    body: "Break work into clear line items with a short description, quantity, unit (such as hours, days, or items), and unit price.",
  },
  {
    title: "5. Calculate subtotal, tax, discounts, and total",
    body: "Show the subtotal first, then any tax percentage or discount, followed by a prominent final total in the agreed currency.",
  },
  {
    title: "6. Add payment instructions in notes",
    body: "Use the notes section to state your due date, bank or payment instructions, and a brief thank-you note.",
  },
  {
    title: "7. Export as PDF or share a secure link",
    body: "Send a clean PDF or read-only web link so the client can review and download the invoice without formatting issues.",
  },
] as const;

const EXAMPLE = INVOICE_TEMPLATES[0].sample;

const CHECKLIST = [
  "Business name, address, and tax ID if you need one",
  "Client name and email address",
  "Unique sequential invoice number",
  "Invoice issue date",
  "Itemized descriptions, quantities, units, and rates",
  "Taxes, discounts, and final total in the right currency",
  "Payment instructions and due date in notes",
] as const;

export default function HowToCreateAnInvoicePage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Invoicing Guide
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          How to Create an Invoice (Step-by-Step)
        </h1>

        <GuideByline
          path="/how-to-create-an-invoice"
          headline="How to Create an Invoice (Step-by-Step)"
          description="How to write an invoice step by step, with a worked example, what the law can require and mistakes that delay payment."
        />

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          To create an invoice, list your business details, your client’s
          contact information, a unique invoice number, the issue date,
          itemized products or services, taxes or discounts, and the total
          amount due—then deliver it as a PDF or shareable link. The
          steps below follow that order, with a filled-in example after them.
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
            href="/pdf-invoice-generator"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Learn about PDF export
          </Link>
        </div>

        <section className="mt-12 space-y-5">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Step-by-step: creating a professional invoice
          </h2>
          <ol className="space-y-4">
            {INVOICE_STEPS.map((step) => (
              <li
                key={step.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-semibold tracking-tight text-gray-900">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-600 sm:text-base">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <GuideSection title="A filled-in example">
          <p>
            A designer bills the second milestone of a website, plus two hours of
            extra work. The names and amounts are made up.
          </p>
          <InvoiceDocument invoice={EXAMPLE.invoice} business={EXAMPLE.business} />
          <p>
            The sums: 1 × $1,200.00 is $1,200.00, and 2 hrs × $65.00 is $130.00,
            so the subtotal is $1,330.00. With no tax or discount, that is also
            the total. If this designer charged 10% tax, the invoice would add
            $133.00 and come to $1,463.00. You can{" "}
            <Link href="/invoice-templates/freelance" className="font-medium text-brand underline underline-offset-2">
              use this example as a template
            </Link>
            .
          </p>
        </GuideSection>

        <GuideSection title="What the law can require">
          <p>
            The rules depend on where you trade and whether you are registered
            for tax, so check with your own tax authority. Three examples:
          </p>
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="font-semibold text-gray-900">United Kingdom.</strong>{" "}
              An invoice must show a unique number, your name, address and
              contact details, the customer’s name and address, what you are
              charging for, the supply date, the invoice date, the amounts, VAT
              if it applies, and the total. Sole traders and limited companies
              have extra rules (
              <SourceLink href="https://www.gov.uk/invoicing-and-taking-payment-from-customers/invoices-what-they-must-include">
                GOV.UK
              </SourceLink>
              ).
            </li>
            <li>
              <strong className="font-semibold text-gray-900">European Union.</strong>{" "}
              A VAT-registered business selling to another business normally has
              to issue a VAT invoice showing its VAT number and the VAT charged,
              with exceptions for some cross-border sales (
              <SourceLink href="https://europa.eu/youreurope/business/taxation/vat/charging-deducting-vat/index_en.htm">
                Your Europe
              </SourceLink>
              ).
            </li>
            <li>
              <strong className="font-semibold text-gray-900">United States.</strong>{" "}
              The IRS treats invoices as supporting documents for your income
              and expenses, and says to keep them in an orderly, safe place (
              <SourceLink href="https://www.irs.gov/businesses/small-businesses-self-employed/what-kind-of-records-should-i-keep">
                IRS
              </SourceLink>
              ).
            </li>
          </ul>
          <p>
            Invoice Engine has no separate boxes for the client’s address or the
            supply date. If you need them, put them in the note.
          </p>
        </GuideSection>

        <GuideSection title="Payment terms you can copy">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>“Payment due within 14 days of the invoice date.”</li>
            <li>“Please pay by bank transfer, using the invoice number as the reference.”</li>
            <li>“50% deposit due before work starts. The rest is due on delivery.”</li>
          </ul>
          <p>
            Agree the terms before you start. An invoice is a poor place for a
            client to see them for the first time.
          </p>
        </GuideSection>

        <GuideSection title="Mistakes that delay payment">
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="font-semibold text-gray-900">Sending it to the wrong person.</strong>{" "}
              Ask who pays the bills. It is often not the person you worked with.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">Leaving out the client’s reference.</strong>{" "}
              If they gave you an order number, put it on the invoice.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">Using a number twice.</strong>{" "}
              The second invoice can look like a copy of one already paid.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">Not saying how to pay.</strong>{" "}
              Put the bank details or payment method on the invoice itself.
            </li>
          </ul>
        </GuideSection>

        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Quick pre-send invoice checklist
          </h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CHECKLIST.map((item) => (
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
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="Questions about creating an invoice"
        subheading="Quick answers to the most common invoicing questions."
        id="how-to-invoice-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Skip the manual formatting"
        description="Fill in the form, check the preview and download the PDF. No account needed."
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
