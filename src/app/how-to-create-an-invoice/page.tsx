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
  title: "How to Create an Invoice (Step-by-Step)",
  description:
    "Learn how to create a professional invoice step by step. Essential invoice fields, numbering tips, and how to export a PDF or share link for free.",
  path: "/how-to-create-an-invoice",
  keywords: [
    "how to create an invoice",
    "how to make an invoice",
    "what to include on an invoice",
    "invoice checklist",
  ],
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
    title: "Free Online Invoice Generator",
    description:
      "Put this checklist into action and create your next invoice online for free.",
  },
  {
    href: "/invoice-vs-receipt",
    title: "Invoice vs Receipt",
    description:
      "Understand when to send an invoice and when a client needs a receipt instead.",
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

const CHECKLIST = [
  "Business name, address, and optional logo",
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
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          Invoicing Guide
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          How to Create an Invoice (Step-by-Step)
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          To create an invoice, list your business details, your client’s
          contact information, a unique invoice number, the issue date,
          itemized products or services, taxes or discounts, and the total
          amount due—then deliver it as a PDF or shareable link. Invoice Engine
          is a free online invoice generator that handles the layout and math
          for you so every invoice is clear and ready to send.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Create an Invoice Now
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
                className="rounded-2xl border border-gray-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-md"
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

        <section className="mt-12 rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Quick pre-send invoice checklist
          </h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CHECKLIST.map((item) => (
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
        description="Build, save, and export clean invoices in minutes with Invoice Engine."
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
