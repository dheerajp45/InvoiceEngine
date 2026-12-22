import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import {
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import { GuideSection } from "@/components/landing/guide-parts";
import { TryItSection } from "@/components/landing/try-it-section";
import { buildFaqJsonLd, buildPageMetadata, type FaqItem } from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "PDF Invoice Generator: Free, No Signup",
  description:
    "Type your invoice, check the preview and download a print-ready A4 PDF. Free, with no signup. Tax, discount and totals are worked out for you.",
  path: "/pdf-invoice-generator",
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "How do I download an invoice as a PDF?",
    answer:
      "Fill in the form on this page and press Download PDF. You get a file named after your invoice number, with no account needed. If you have an account, every saved invoice has the same button.",
  },
  {
    question: "Can my clients download the PDF too?",
    answer:
      "Yes, every shared invoice link includes a direct PDF download option. Clients can view the invoice in their browser and save a PDF copy without creating an account.",
  },
  {
    question: "Will my business details appear on the PDF invoice?",
    answer:
      "Yes, the business name, address and tax ID you enter appear under “From”. With an account they are filled in from your settings each time.",
  },
  {
    question: "Are PDF invoices formatted consistently across devices?",
    answer:
      "Yes, PDFs are generated with a fixed document layout so typography, alignment, line items, and totals look identical on desktop, mobile, and printed paper.",
  },
];

const PDF_FAQ_EXTRA: readonly FaqItem[] = [
  {
    question: "What paper size is the PDF?",
    answer:
      "A4. To print on US Letter paper, choose “Fit to page” in the print window so the edges are not cut off.",
  },
  {
    question: "Can I edit the PDF after downloading it?",
    answer:
      "Change the invoice here and download it again, rather than editing the file. If the client already has the first version, give the new one its own number or say in the note what it replaces.",
  },
];

const ALL_FAQ_ITEMS: readonly FaqItem[] = [...FAQ_ITEMS, ...PDF_FAQ_EXTRA];

const RELATED_GUIDES = [
  {
    href: "/free-invoice-generator",
    title: "Invoice generator with no sign-up",
    description:
      "See what you can do without an account, and what a free one adds.",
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
  "The same PDF for your client, if you send a share link from an account",
  "Edit and re-export anytime if a client requests a revised line item",
] as const;

export default function PdfInvoiceGeneratorPage() {
  return (
    <MarketingPageShell>
      <article>
        <div className="mx-auto w-full max-w-4xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          PDF Export
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          PDF Invoice Generator
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Type the details, watch the preview and download a print-ready PDF. It
          looks the same on every screen and printer, and you don’t need an
          account to make one.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="#try-it"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Make a PDF invoice
            <ArrowRightIcon />
          </Link>
          <Link
            href="/free-invoice-generator"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            What an account adds
          </Link>
        </div>
        </div>

        <TryItSection heading="Make a PDF invoice" />

        <div className="mx-auto w-full max-w-4xl px-4 pb-8 sm:px-6">
        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Why send invoices as PDF
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Spreadsheets and Word documents can shift around or be changed by
            accident. PDF keeps your invoice clear, portable, and
            ready for your client’s accounts team.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {PDF_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-3 text-sm leading-relaxed text-gray-700"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand ring-1 ring-brand-line">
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
                2. Check the preview.
              </strong>{" "}
              It shows the same lines and totals as the PDF, and updates as you
              type.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">
                3. Download the PDF.
              </strong>{" "}
              Your browser builds the file on your device. With a free account
              you can also save the invoice, share a link or email it with the
              PDF attached.
            </li>
          </ol>
        </section>

        <GuideSection title="What the PDF looks like">
          <p>
            The invoice name, number and date are at the top, then who it is from
            and who it is for. Each line shows the quantity, unit, price and
            amount. The subtotal, tax, discount and total are at the bottom right,
            and your note with the payment details comes last. A long invoice
            runs on to more pages.
          </p>
          <p>
            Amounts follow the currency: 1.234,50 € for euros, $1,234.50 for US
            dollars. If the PDF’s font has no symbol for a currency, the
            three-letter code is printed instead, so nothing turns into an empty
            box.
          </p>
          <p>
            Want to see one first? Download a sample from the{" "}
            <Link
              href="/invoice-templates"
              className="font-medium text-brand underline underline-offset-2"
            >
              invoice templates
            </Link>
            .
          </p>
        </GuideSection>
        </div>
      </article>

      <LandingFaq
        items={ALL_FAQ_ITEMS}
        heading="PDF invoice generator FAQ"
        subheading="Answers about downloading and sharing PDF invoices."
        id="pdf-generator-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Keep a copy of every PDF you send"
        description="A free account saves each invoice, so you can download the PDF again whenever you need it."
        ctaLabel="Create a free account"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(ALL_FAQ_ITEMS)),
        }}
      />
    </MarketingPageShell>
  );
}
