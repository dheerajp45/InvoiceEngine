import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvoiceDocument from "@/app/components/InvoiceDocument";
import { GuideSection, JsonLd } from "@/components/landing/guide-parts";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import {
  CONNECT_GUIDE_LINK,
  MarketingPageShell,
  RelatedGuides,
} from "@/components/landing/marketing-page-shell";
import { TryItSection } from "@/components/landing/try-it-section";
import {
  getInvoiceTemplate,
  INVOICE_TEMPLATES,
} from "../../../../lib/invoice-templates";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "../../../../lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return INVOICE_TEMPLATES.map(({ slug }) => ({ slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const template = getInvoiceTemplate((await params).slug);
  if (!template) return {};
  return buildPageMetadata({
    title: template.title,
    description: template.metaDescription,
    path: template.path,
  });
}

export default async function InvoiceTemplatePage({ params }: PageProps) {
  const template = getInvoiceTemplate((await params).slug);
  if (!template) notFound();
  const { invoice, business } = template.sample;
  const others = INVOICE_TEMPLATES.filter(({ slug }) => slug !== template.slug);

  return (
    <MarketingPageShell>
      <article>
        <div className="mx-auto w-full max-w-4xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            {template.heading}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-gray-600">
            {template.intro}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#try-it" className="btn-primary min-h-11">
              Fill it in online
            </a>
            <a href={`${template.path}/download/xlsx`} download className="btn-secondary min-h-11">
              Download for Excel
            </a>
            <a href={`${template.path}/download/pdf`} download className="btn-secondary min-h-11">
              Download sample PDF
            </a>
          </div>
          <p className="mt-3 text-sm text-gray-500">
            Free, with no account. The Excel file also opens in Google Sheets and
            LibreOffice.
          </p>

          <div className="mt-10">
            <p className="mb-2 text-sm font-medium text-gray-600">
              Sample, with made-up names and amounts
            </p>
            <InvoiceDocument invoice={invoice} business={business} />
          </div>
        </div>

        <TryItSection
          heading="Fill it in here"
          description="The items and note are filled in as an example. Change them, add your name and your client’s, then download the PDF. No signup."
          template={{
            name: template.name,
            invoiceName: invoice.invoiceName,
            tax: invoice.tax,
            discount: invoice.discount,
            note: invoice.note,
            items: invoice.items,
          }}
        />

        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
          <GuideSection title="Getting this invoice right">
            <dl className="space-y-5">
              {template.guidance.map((tip) => (
                <div key={tip.title}>
                  <dt className="font-semibold text-gray-900">{tip.title}</dt>
                  <dd className="mt-1">{tip.body}</dd>
                </div>
              ))}
            </dl>
          </GuideSection>
        </div>
      </article>

      <LandingFaq
        items={template.faq}
        heading={`${template.heading} questions`}
        subheading="Short answers about filling it in."
        id="template-faq"
      />
      <RelatedGuides
        guides={[
          ...others.map((other) => ({
            href: other.path,
            title: other.heading,
            description: other.summary,
          })),
          {
            href: "/how-to-create-an-invoice",
            title: "How to create an invoice",
            description: "What belongs on an invoice, step by step, with a worked example.",
          },
          {
            href: "/invoice-templates",
            title: "All invoice templates",
            description: "Compare the three and pick the one that matches how you charge.",
          },
          CONNECT_GUIDE_LINK,
        ]}
      />
      <LandingCta
        heading="Sending more than one?"
        description="A free account saves your details and invoices, so the next one starts half done."
        ctaLabel="Create a free account"
      />
      <JsonLd data={buildFaqJsonLd(template.faq)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Invoice templates", path: "/invoice-templates" },
          { name: template.heading, path: template.path },
        ])}
      />
    </MarketingPageShell>
  );
}
