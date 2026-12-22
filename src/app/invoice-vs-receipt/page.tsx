import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon } from "@/components/landing/landing-icons";
import {
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import { buildFaqJsonLd, buildPageMetadata, type FaqItem } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Invoice vs Receipt — What’s the Difference?",
  description:
    "Understand the exact difference between an invoice and a receipt, when to send each document, and what details belong on both.",
  path: "/invoice-vs-receipt",
  keywords: [
    "invoice vs receipt",
    "difference between invoice and receipt",
    "what is an invoice",
    "when to send an invoice",
  ],
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "What is the main difference between an invoice and a receipt?",
    answer:
      "An invoice is a request for payment sent before the buyer pays, while a receipt is proof of payment issued after the buyer has paid. Both record transaction details, but they serve different stages of the sale.",
  },
  {
    question: "Do I send an invoice before or after getting paid?",
    answer:
      "You send an invoice before getting paid to tell your client what they owe, what it covers, and how to pay. Once payment is received, you can issue a receipt if the client needs confirmation.",
  },
  {
    question: "Can an invoice be used as a receipt?",
    answer:
      "An unpaid invoice is not proof of payment by itself. However, many freelancers and businesses issue a separate receipt or clearly mark a follow-up document as paid once funds clear.",
  },
  {
    question: "When should a freelancer send an invoice?",
    answer:
      "Send an invoice at the milestone agreed in your contract—such as upfront for a deposit, at project completion, or on a set day each month for retainers.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/how-to-create-an-invoice",
    title: "How to Create an Invoice",
    description:
      "A step-by-step walkthrough of every field to include on a professional invoice.",
  },
  {
    href: "/free-invoice-generator",
    title: "Free Online Invoice Generator",
    description:
      "Create and export clean PDF invoices online for free with Invoice Engine.",
  },
] as const;

const COMPARISON_ROWS = [
  {
    aspect: "Purpose",
    invoice: "Requests payment from a client",
    receipt: "Confirms payment was received",
  },
  {
    aspect: "When it is issued",
    invoice: "Before payment is made",
    receipt: "After payment is completed",
  },
  {
    aspect: "Key details",
    invoice: "Line items, taxes, total due, payment terms",
    receipt: "Amount paid, payment date, payment method",
  },
  {
    aspect: "Typical use case",
    invoice: "Freelance projects, B2B services, retainers",
    receipt: "Retail purchases, completed client payments",
  },
] as const;

export default function InvoiceVsReceiptPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          Billing Basics
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Invoice vs Receipt — What’s the Difference?
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          An invoice is a bill sent to request payment for goods or services,
          while a receipt is a confirmation issued after payment has been
          received. Knowing when to send each keeps client communication clear
          and your business records accurate. When you are ready to request
          payment, Invoice Engine is a free online invoice generator that lets
          you create, export, and share clean invoices in minutes.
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
            Learn how to create an invoice
          </Link>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Invoice vs receipt at a glance
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-gray-200/80 bg-white/85 shadow-sm backdrop-blur-md">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200/80 bg-gray-50/80 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  <th className="px-5 py-3.5">Aspect</th>
                  <th className="px-5 py-3.5 text-[#0F766E]">Invoice</th>
                  <th className="px-5 py-3.5">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200/80">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect}>
                    <th className="px-5 py-4 font-semibold text-gray-900">
                      {row.aspect}
                    </th>
                    <td className="px-5 py-4 text-gray-700">{row.invoice}</td>
                    <td className="px-5 py-4 text-gray-600">{row.receipt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md">
            <h2 className="text-xl font-bold tracking-tight text-gray-900">
              When to send an invoice
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-600 sm:text-base">
              Send an invoice whenever a client needs to pay you for work
              completed, a project deposit, or a recurring service. Include a
              unique invoice number, itemized lines, taxes or discounts, and
              clear payment instructions in the notes.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md">
            <h2 className="text-xl font-bold tracking-tight text-gray-900">
              When to send a receipt
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-600 sm:text-base">
              Send a receipt only after funds have been received. Clients often
              request a receipt for expense reimbursement, tax deductions, or
              internal bookkeeping.
            </p>
          </div>
        </section>
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="Invoice vs receipt FAQ"
        subheading="Clear answers to common billing document questions."
        id="invoice-vs-receipt-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Need to send an invoice right now?"
        description="Create a clean PDF invoice and shareable client link for free."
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
