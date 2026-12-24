import type { Metadata } from "next";
import Link from "next/link";
import { GuideSection, GuideTable, JsonLd } from "@/components/landing/guide-parts";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon } from "@/components/landing/landing-icons";
import {
  CONNECT_GUIDE_LINK,
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import { INVOICE_TEMPLATES } from "../../../lib/invoice-templates";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildItemListJsonLd,
  buildPageMetadata,
  type FaqItem,
} from "../../../lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Invoice Templates (PDF & Excel)",
  description:
    "Free invoice templates for freelance projects, hourly work and product sales. Fill one in online with no signup, or download it for Excel or as a PDF.",
  path: "/invoice-templates",
});

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Are these invoice templates free?",
    answer:
      "Yes. You can fill in any of the three online and download the PDF, or download the Excel file, without an account and without paying.",
  },
  {
    question: "Can I edit the Excel invoice template?",
    answer:
      "Yes. Change the business, client and line items. Each line's amount is quantity times price, and the subtotal, tax, discount and total are formulas that update when you edit a number. There are eight empty rows under the sample lines that are already counted in the totals.",
  },
  {
    question: "Can I edit the PDF template?",
    answer:
      "No. The PDF is a filled-in sample so you can see the finished layout. To make your own PDF, open the template, fill it in on the page and press Download PDF.",
  },
  {
    question: "Which currency do the templates use?",
    answer:
      "The samples are in US dollars, but you can pick any of 150+ currencies when you fill one in online. In the Excel file, the currency is a text cell you can change.",
  },
  {
    question: "Can I mix hours, items and fixed fees on one invoice?",
    answer:
      "Yes. Every line has its own unit, so a fixed project fee, hours and goods can sit on the same invoice. Start with the template closest to most of your lines.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/how-to-create-an-invoice",
    title: "How to Create an Invoice",
    description: "What belongs on an invoice, step by step, with a worked example.",
  },
  {
    href: "/free-invoice-generator",
    title: "Free invoice generator with no sign-up",
    description: "Start from a blank invoice instead of a template, and download the PDF.",
  },
  CONNECT_GUIDE_LINK,
] as const;

export default function InvoiceTemplatesPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Free invoice templates
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Three invoices, each written for a different way of charging. Open one
          to fill it in on the page and download your PDF, or take the Excel
          file and keep it. None of them needs an account.
        </p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {INVOICE_TEMPLATES.map((template) => (
            <li key={template.slug}>
              <Link
                href={template.path}
                className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-brand/30 hover:shadow-md"
              >
                <h2 className="text-lg font-semibold tracking-tight text-gray-900 group-hover:text-brand">
                  {template.heading}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
                  {template.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                  Open template
                  <ArrowRightIcon className="size-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <GuideSection title="Which one fits your work?">
          <GuideTable
            head={["How you charge", "Template", "Typical line"]}
            rows={[
              ["An agreed price for a project", "Freelance", "Homepage design, 1 × 1,200.00"],
              ["Time spent", "Hourly", "Process review, 11.5 hrs × 90.00"],
              ["Goods by weight, piece or box", "Product sales", "Coffee beans, 12.5 kg × 18.00"],
            ]}
          />
          <p>
            If you do more than one of these, start with the closest and change
            the lines. Every line has its own unit, so a fixed fee, hours and
            goods can share an invoice.
          </p>
        </GuideSection>

        <GuideSection title="What each template includes">
          <p>
            All three have the same parts: your business name and address, a
            space for your tax ID, the client’s name and email, an invoice
            number and date, line items, a subtotal, tax, discount and the total
            due, and a note for payment terms. What differs is the sample lines
            and the advice that comes with them.
          </p>
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="font-semibold text-gray-900">Freelance</strong>{" "}
              bills one approved milestone at a fixed price plus one agreed
              extra, and its note says what was already paid.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">Hourly</strong>{" "}
              bills time at more than one rate, with part hours written as
              decimals so the sums check out.
            </li>
            <li>
              <strong className="font-semibold text-gray-900">Product sales</strong>{" "}
              bills goods by weight, piece and box on the same invoice, with
              tax and a discount.
            </li>
          </ul>
        </GuideSection>

        <GuideSection title="Online, Excel or PDF?">
          <p>
            <strong className="font-semibold text-gray-900">Online</strong> is
            quickest for one invoice: the totals update as you type and you get
            a finished PDF.{" "}
            <strong className="font-semibold text-gray-900">Excel</strong> suits
            you if you already keep invoices in a folder. The amounts, tax,
            discount and total are formulas, with eight spare rows. The{" "}
            <strong className="font-semibold text-gray-900">PDF</strong> is a
            filled-in sample to look at or show someone; it cannot be edited.
          </p>
          <p>
            Not sure what belongs on an invoice? Read{" "}
            <Link
              href="/how-to-create-an-invoice"
              className="font-medium text-brand underline underline-offset-2"
            >
              how to create an invoice
            </Link>{" "}
            first.
          </p>
        </GuideSection>

        <GuideSection title="How the Excel file works">
          <p>
            The download is a single .xlsx sheet for Excel or any spreadsheet
            app that opens .xlsx files. Each line’s amount is the quantity times the
            price per unit, rounded to two decimals. The subtotal adds the
            lines, tax and discount are each a percentage of the subtotal, and
            the total due adds them up. Change any quantity, price or percentage
            and the totals follow.
          </p>
          <p>
            Eight empty rows sit under the sample lines and are already counted
            in the subtotal, so you can add lines without touching a formula.
            If you need more, insert rows inside that range.
          </p>
        </GuideSection>

        <GuideSection title="Choosing a template">
          <p>
            Pick by how you charge, not by your job title. A designer who bills
            by the hour should use the hourly template; a consultant who agreed
            a project price should use the freelance one. If most of your
            invoices are the same shape, a free account saves time: duplicate
            last month’s invoice and change the date.
          </p>
          <p>
            You can also skip the template and describe the work in a chat.
            Invoice Engine works as an{" "}
            <Link
              href="/connect"
              className="font-medium text-brand underline underline-offset-2"
            >
              AI invoice generator for ChatGPT and Claude
            </Link>
            , saving each invoice to your account.
          </p>
        </GuideSection>
      </article>
      <LandingFaq
        items={FAQ_ITEMS}
        heading="Invoice template questions"
        subheading="Short answers about the templates and the Excel file."
        id="templates-faq"
      />
      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingCta
        heading="Want to keep your invoices in one place?"
        description="A free account saves them, numbers the next one for you and lets you share a link or email the PDF."
        ctaLabel="Create a free account"
      />
      <JsonLd data={buildFaqJsonLd(FAQ_ITEMS)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Invoice templates", path: "/invoice-templates" },
        ])}
      />
      <JsonLd
        data={buildItemListJsonLd(
          INVOICE_TEMPLATES.map((template) => ({
            name: template.heading,
            path: template.path,
          }))
        )}
      />
    </MarketingPageShell>
  );
}
