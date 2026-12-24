import type { FaqItem } from "../../../lib/seo";
import { ChevronDownIcon } from "./landing-icons";

export const HOME_FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "What is Invoice Engine?",
    answer:
      "Invoice Engine is a free online invoice generator for freelancers, shops, and small businesses anywhere in the world. You add items by quantity, unit, and price per unit, and it works out tax, discount, and the total. Then you download a PDF, share a read-only link, or email the invoice to your client.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can make an invoice and download the PDF right on this page without signing up. A free account (email, or Google if you prefer) lets you save invoices, share a link and email clients, and the invoice you started comes with you. Your clients never need an account: they open your share link and download the PDF.",
  },
  {
    question: "Is Invoice Engine free?",
    answer:
      "Yes. Creating, editing, and duplicating invoices, PDF download, share links, and email are all free, with no upgrade prompts and no subscription.",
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
      "Yes, each invoice has a dedicated read-only share link that anyone with the URL can view. Your client does not need an Invoice Engine account to open the invoice or download the PDF. You can also email the invoice from the app, with the PDF attached and a link to view it online.",
  },
  {
    question: "Is my invoice data private?",
    answer:
      "Yes. Your invoices are tied to your account. Only you can see them, plus any AI tool such as ChatGPT or Claude that you choose to connect, which you can disconnect at any time in Settings. Clients can only view a specific invoice if you share its read-only link.",
  },
  {
    question: "What details can I put on an invoice?",
    answer:
      "You can include your business name, address, tax ID, and currency, plus customer contact details, invoice number, invoice date, line items with quantities, units, and prices per unit, tax, discount, and a note.",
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

      <div className="mt-10 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white shadow-sm">
        {items.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-semibold tracking-tight text-gray-900 sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand ring-1 ring-brand-line transition group-open:bg-brand-line">
                <ChevronDownIcon className="size-4 transition-transform duration-200 group-open:rotate-180" />
              </span>
            </summary>
            <p className="-mt-1 px-5 pb-5 pr-14 text-sm leading-relaxed text-gray-600 sm:px-6 sm:pb-6 sm:pr-16 sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
