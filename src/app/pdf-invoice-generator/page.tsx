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
  title: "PDF Invoice Generator",
  description:
    "Generate and download clean, print-ready PDF invoices online for free with Invoice Engine. Automatic totals, units and quantities, and shareable client links.",
  path: "/pdf-invoice-generator",
  keywords: [
    "PDF invoice generator",
    "download invoice PDF",
    "invoice PDF maker",
    "free PDF invoice",
  ],
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "How do I download an invoice as a PDF?",
    answer:
      "After saving your invoice in Invoice Engine, click the download PDF button on the invoice page. A print-ready PDF file named with your invoice number downloads immediately.",
  },
  {
    question: "Can my clients download the PDF too?",
    answer:
      "Yes, every shared invoice link includes a direct PDF download option. Clients can view the invoice in their browser and save a PDF copy without creating an account.",
  },
  {
    question: "Will my business details appear on the PDF invoice?",
    answer:
      "Yes, the business name, address, tax ID, and currency from your settings appear on every invoice preview and exported PDF.",
  },
  {
    question: "Are PDF invoices formatted consistently across devices?",
    answer:
      "Yes, PDFs are generated with a fixed document layout so typography, alignment, line items, and totals look identical on desktop, mobile, and printed paper.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/free-invoice-generator",
    title: "Free Online Invoice Generator",
    description:
      "Create, manage, and duplicate invoices in one organized workspace for free.",
  },
  {
    href: "/invoice-generator-for-freelancers",
    title: "Invoice Generator for Freelancers",
    description:
      "Bill hourly or project work clearly and send client-ready links in seconds.",
  },
] as const;

const PDF_BENEFITS = [
  "Fixed layout that never shifts across operating systems or email clients",
  "Your business name, address, currency, and tax details embedded cleanly",
  "Automatic subtotal, tax, discount, and grand total calculations",
  "Clean file naming using your invoice number for easy client filing",
  "Instant PDF download for both you and your client via the share link",
  "Edit and re-export anytime if a client requests a revised line item",
] as const;

export default function PdfInvoiceGeneratorPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          PDF Export
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          PDF Invoice Generator
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          A PDF invoice generator turns your billing details into a clean,
          non-editable document that looks professional on every screen and
          printer. Invoice Engine is a free online invoice generator that builds
          print-ready PDF invoices automatically from your saved workspace and
          lets clients download the same PDF from a secure share link.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Generate a PDF Invoice
            <ArrowRightIcon />
          </Link>
          <Link
            href="/free-invoice-generator"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            See all generator features
          </Link>
        </div>

        <section className="mt-12 rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Why send invoices as PDF
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Editable spreadsheets and word documents can break formatting or be
            altered by accident. PDF keeps your invoice clear, portable, and
            ready for your client’s accounts team.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {PDF_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-3 text-sm leading-relaxed text-gray-700"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-[#0F766E] ring-1 ring-emerald-100/80">
                  <CheckIcon className="size-3.5" />
                </span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            How PDF generation works in Invoice Engine
          </h2>
          <ol className="space-y-4 text-base leading-relaxed text-gray-600">
            <li>
              <strong className="font-semibold text-gray-900">
                1. Fill out your invoice once.
              </strong>{" "}
              Add customer details, line items, quantities, units, taxes,
              discounts, and notes.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                2. Save to your private workspace.
              </strong>{" "}
              Your invoice stays accessible from your dashboard whenever you
              need a copy or want to duplicate it for next month.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                3. Download or share the link.
              </strong>{" "}
              Export the PDF directly to your device, or email a read-only link
              where your client can view the invoice and download the PDF
              themselves.
            </li>
          </ol>
        </section>
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="PDF invoice generator FAQ"
        subheading="Answers about downloading and sharing PDF invoices."
        id="pdf-generator-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Export your next invoice as a clean PDF"
        description="Create professional PDF invoices in minutes—free to start."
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
