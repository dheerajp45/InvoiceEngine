import type { FaqItem } from "../../../lib/seo";
import { ChevronDownIcon } from "./landing-icons";

export const HOME_FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "What is Invoice Engine?",
    answer:
      "Invoice Engine is a free online invoice generator for freelancers, consultants, and small businesses. It lets you create clean invoices, export PDF documents, manage your invoice workspace, and share secure read-only links with clients.",
  },
  {
    question: "Is Invoice Engine free?",
    answer:
      "Yes, Invoice Engine is free to use. You can create, edit, duplicate, download PDF invoices, and share invoice links with clients without paying for a subscription.",
  },
  {
    question: "Can I download invoices as PDF?",
    answer:
      "Yes, every invoice you create can be downloaded as a print-ready PDF in one click. Clients who open your public share link can also download the same PDF directly.",
  },
  {
    question:
      "Can I share an invoice with a client without giving them account access?",
    answer:
      "Yes, each invoice has a dedicated read-only share link that anyone with the URL can view. Your client does not need an Invoice Engine account to open the invoice or download the PDF, and you can also email the link straight from the app.",
  },
  {
    question: "Do I need an account?",
    answer:
      "Yes, creating a free account with email or Google gives you a private workspace where all your invoices and business details are saved. Once your business profile is set up, every new invoice reuses your business name, address, currency, and tax details automatically.",
  },
  {
    question: "Is my invoice data private?",
    answer:
      "Yes, your workspace and invoices are tied to your authenticated account so only you can create, edit, or delete them. Clients can only view a specific invoice if you choose to share its unique read-only link.",
  },
  {
    question: "What details can I put on an invoice?",
    answer:
      "You can include your business name, address, tax ID, and preferred currency alongside customer contact details, invoice number, invoice date, line items with quantities and units, taxes, discounts, and custom notes.",
  },
];

type LandingFaqProps = {
  items?: readonly FaqItem[];
  heading?: string;
  subheading?: string;
  id?: string;
};

export function LandingFaq({
  items = HOME_FAQ_ITEMS,
  heading = "Frequently asked questions",
  subheading = "Straight answers about creating, exporting, and sharing invoices with Invoice Engine.",
  id = "faq",
}: LandingFaqProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id={`${id}-heading`}
          className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
        >
          {heading}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600">
          {subheading}
        </p>
      </div>

      <div className="mt-10 divide-y divide-gray-200/80 rounded-2xl border border-gray-200/80 bg-white/85 shadow-sm backdrop-blur-md">
        {items.map((item) => (
          <details key={item.question} className="group px-5 py-4 sm:px-6 sm:py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold tracking-tight text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#0F766E] ring-1 ring-emerald-100/80 transition group-open:bg-emerald-100/80">
                <ChevronDownIcon className="size-4 transition-transform duration-200 group-open:rotate-180" />
              </span>
            </summary>
            <p className="mt-3 pr-10 text-sm leading-relaxed text-gray-600 sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
