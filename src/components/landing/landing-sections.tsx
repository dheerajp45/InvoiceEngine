import Link from "next/link";
import { ChatGptIcon, ClaudeIcon } from "./ai-brand-icons";
import { ArrowRightIcon, DownloadIcon } from "./landing-icons";

const STEPS = [
  {
    title: "Add your items",
    icon: "M4 6h11M4 12h8M4 18h6M17 14v6M14 17h6",
    description:
      "Enter a quantity, unit and price per unit. Tax, discount and the total update in the live preview as you type.",
  },
  {
    title: "Download the PDF",
    icon: "M12 4v11M7 10l5 5 5-5M5 20h14",
    description:
      "Get a clean, print-ready PDF straight away. No account, no email address asked for.",
  },
  {
    title: "Save it or send it",
    icon: "M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z",
    description:
      "A free account keeps your invoices and details, and lets you copy a share link or email the PDF to your client.",
  },
] as const;

const FEATURES = [
  {
    title: "Per-unit pricing that matches how you sell",
    description:
      "Bill 6 hours, 2.5 kg or 50 pieces at a price per unit. Type any unit you like, or leave it blank for a flat fee.",
  },
  {
    title: "A PDF your client can print or file",
    description:
      "Download a clean, print-ready PDF with the subtotal, tax and discount already worked out.",
  },
  {
    title: "Share link and email in one place",
    description:
      "Send a read-only link, or email the invoice with the PDF attached and a link to view it online. Your client never needs an account.",
  },
  {
    title: "Every invoice, kept private",
    description:
      "Search, edit, duplicate or delete past invoices from your dashboard. Only you, and any AI tool you connect, can see them unless you share a link.",
  },
] as const;

const AUDIENCES = [
  {
    title: "Shops & product sellers",
    description:
      "Bill goods by the piece, kilo, box or whatever unit you sell in, with your tax details on every invoice.",
    href: "/how-to-create-an-invoice",
    linkLabel: "How to create an invoice",
  },
  {
    title: "Freelancers & consultants",
    description:
      "Bill hours, days or fixed-price projects in the currency your client pays in, and send it the moment the work is done.",
    href: "/invoice-generator-for-freelancers",
    linkLabel: "Invoicing for freelancers",
  },
  {
    title: "Service businesses",
    description:
      "Cleaners, tutors, repair shops and agencies: keep client details, invoices and PDF copies in one place, without accounting software.",
    href: "/free-invoice-generator",
    linkLabel: "What the free generator covers",
  },
] as const;

function SectionHeading({
  id,
  title,
  description,
  align = "center",
}: {
  id: string;
  title: string;
  description: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <h2
        id={id}
        className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
      >
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-gray-600">
        {description}
      </p>
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <SectionHeading
        id="how-it-works-heading"
        title="From sale to sent invoice in about a minute"
        description="No accounting to learn, and no signup until you want to save or send."
      />

      <ol className="relative mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
        <span
          aria-hidden="true"
          className="absolute inset-x-[16.67%] top-[1.125rem] hidden h-px bg-brand-line md:block"
        />
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
            <span className="relative flex h-9 shrink-0 items-center gap-2 rounded-full border border-brand-line bg-white pl-3 pr-3.5 text-brand ring-4 ring-white">
              <span className="text-sm font-semibold tabular-nums">{index + 1}</span>
              <span aria-hidden="true" className="h-4 w-px bg-brand-line" />
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
                <path d={step.icon} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-gray-900 md:mt-4">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600 md:mx-auto md:max-w-xs">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section
      aria-labelledby="features-grid-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <SectionHeading
        id="features-grid-heading"
        title="What you get, free"
        description="The parts of invoicing you actually use, with no upgrade prompts in the way."
      />
      <div className="mt-12 grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
        <div aria-hidden="true" className="rounded-3xl bg-gray-50 p-4 sm:p-8">
          <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-5 text-sm shadow-sm">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-gray-900">Bright Lane Café</span>
              <span className="text-xs tabular-nums text-gray-500">INV-2026-0042</span>
            </div>
            <div className="relative mt-4 space-y-2.5 border-t border-gray-100 pt-4">
              <span className="absolute -left-8 top-4 flex size-6 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white ring-[3px] ring-white">1</span>
              <div className="flex justify-between gap-3"><span><span className="block font-medium text-gray-900">Logo design</span><span className="block text-xs tabular-nums text-gray-500">12 hrs × $40</span></span><span className="font-semibold tabular-nums text-gray-900">$480.00</span></div>
              <div className="flex justify-between gap-3"><span><span className="block font-medium text-gray-900">Coffee beans</span><span className="block text-xs tabular-nums text-gray-500">2.5 kg × $18</span></span><span className="font-semibold tabular-nums text-gray-900">$45.00</span></div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2.5 font-semibold text-brand-deep">
              <span>Total</span><span className="tabular-nums">$525.00</span>
            </div>
            <div className="relative mt-4 flex flex-wrap gap-2 text-xs font-medium">
              <span className="absolute -left-8 top-1 flex size-6 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white ring-[3px] ring-white">2</span>
              <span className="rounded-full bg-gray-900 px-3 py-1.5 text-white">Download PDF</span>
              <span className="relative rounded-full border border-gray-200 px-3 py-1.5 text-gray-900">Copy link</span>
              <span className="rounded-full border border-gray-200 px-3 py-1.5 text-gray-900">Email</span>
              <span className="absolute -right-8 top-1 flex size-6 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white ring-[3px] ring-white">3</span>
            </div>
            <div className="relative mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
              <span className="absolute -left-8 top-2.5 flex size-6 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white ring-[3px] ring-white">4</span>
              Saved to your dashboard · only you can see it
            </div>
          </div>
        </div>
        <dl className="space-y-6">
          {FEATURES.map((feature, index) => (
            <div key={feature.title} className="flex gap-4">
              <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] border-gray-900 text-xs font-bold text-gray-900 tabular-nums">{index + 1}</span>
              <div>
                <dt className="text-base font-semibold tracking-tight text-gray-900">{feature.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-gray-600">{feature.description}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const AUDIENCE_EXAMPLES = [
  { item: "Coffee beans", qty: "2.5 kg", price: "$18", total: "$45.00", icon: "shop" },
  { item: "Logo design", qty: "12 hrs", price: "$40", total: "$480.00", icon: "laptop" },
  { item: "Deep clean", qty: "3 visits", price: "$60", total: "$180.00", icon: "wrench" },
] as const;

const AUDIENCE_ICON_PATHS = {
  shop: "M4 10v9h16v-9M3 10l1.6-5h14.8L21 10M3 10h18M9.5 19v-5h5v5",
  laptop: "M5 6.5h14v9H5zM3 18.5h18",
  wrench:
    "M15 4a4 4 0 0 0-3.9 5l-6.6 6.6a1.9 1.9 0 0 0 2.7 2.7l6.6-6.6A4 4 0 0 0 19 7.6l-2.3 2.3-2.5-.6-.6-2.5L16 4.4A4 4 0 0 0 15 4z",
} as const;

export function WhoItsForSection() {
  return (
    <section
      aria-labelledby="who-its-for-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <SectionHeading
        id="who-its-for-heading"
        title="Who uses Invoice Engine"
        description="One simple model, quantity × unit × price, works for a box of coffee beans and a designer’s hours alike."
      />
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {AUDIENCES.map((audience, i) => {
          const ex = AUDIENCE_EXAMPLES[i];
          return (
            <div
              key={audience.title}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-sm"
            >
              {ex ? (
                <div className="rounded-xl border border-brand-line bg-brand-soft px-4 py-4">
                  <div className="flex items-baseline justify-between gap-3 tabular-nums">
                    <p className="text-xs font-medium text-gray-600">{ex.item}</p>
                    <p className="text-sm font-semibold text-brand-deep">{ex.total}</p>
                  </div>
                  <p className="mt-1.5 whitespace-nowrap text-xl font-semibold tracking-tight text-gray-900 tabular-nums">
                    {ex.qty} <span className="text-gray-500">×</span> {ex.price}
                  </p>
                </div>
              ) : null}
              <div className="flex flex-1 flex-col justify-between px-3 pb-3 pt-5">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-gray-900">
                    {ex ? (
                      <svg className="size-5 shrink-0 text-brand" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d={AUDIENCE_ICON_PATHS[ex.icon]}
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                    {audience.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{audience.description}</p>
                </div>
                <Link
                  href={audience.href}
                  className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-brand transition-colors hover:text-brand-strong"
                >
                  {audience.linkLabel}
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const AI_CHAT_REPLY = [
  { label: "Logo design", detail: "10 hours × $80.00", amount: "$800.00" },
  { label: "Tax (18%)", detail: "", amount: "$144.00" },
] as const;

const AI_TOOLS = [
  { name: "ChatGPT", Icon: ChatGptIcon, iconClass: "text-gray-900" },
  { name: "Claude", Icon: ClaudeIcon, iconClass: "" },
] as const;

/**
 * Homepage pointer to /connect: making invoices from ChatGPT and Claude. A
 * chat prompt and the invoice it makes, with the "Made in ChatGPT" mark that
 * tells chat-made invoices apart from ones made by hand.
 */
export function AiToolsSection() {
  return (
    <section
      aria-labelledby="ai-tools-heading"
      className="border-y border-gray-200/80 bg-gray-50/80"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-24">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Use with your AI tools like ChatGPT, Claude
          </p>
          <h2
            id="ai-tools-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
          >
            AI invoice generator for ChatGPT and Claude
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
            Connect Invoice Engine once, sign in, then ask for an invoice in
            plain words: &ldquo;10 hours of logo design at $80 an hour, 18%
            tax.&rdquo; It&apos;s saved to your account and you get the PDF link
            back in the chat. Free with your account.
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-600 sm:text-base">
            As an AI invoice generator it puts your business details and the
            next invoice number on every invoice, and keeps prices in the
            currency you give. Nothing is ever converted.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/connect"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              See how to connect
              <ArrowRightIcon />
            </Link>
            <Link
              href="/connect#permissions"
              className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-900 transition hover:border-gray-400 hover:bg-gray-50"
            >
              What the AI can and can&apos;t do
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-gray-700" aria-label="Works with">
            {AI_TOOLS.map(({ name, Icon, iconClass }) => (
              <li key={name} className="inline-flex items-center gap-2">
                <Icon className={`size-5 ${iconClass}`} />
                {name}
              </li>
            ))}
            <li className="text-gray-500">Sign in with email or Google</li>
          </ul>
        </div>

        <figure className="w-full">
          <div aria-hidden="true" className="mx-auto max-w-lg space-y-4">
            <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-gray-900 px-4 py-3 text-sm leading-relaxed text-white shadow-sm">
              Make an invoice for Harbour Coffee: 10 hours of logo design at $80
              an hour, 18% tax.
            </p>
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="text-base font-semibold text-gray-900">
                  Harbour Coffee, INV-2026-0012
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-deep">
                  <ChatGptIcon className="size-3.5" />
                  Made in ChatGPT
                </span>
              </div>
              <div className="mt-4 space-y-2 text-sm text-gray-600">
                {AI_CHAT_REPLY.map((line) => (
                  <div key={line.label} className="flex justify-between gap-3">
                    <span>
                      {line.label}
                      {line.detail ? <span className="text-gray-500">, {line.detail}</span> : null}
                    </span>
                    <span className="tabular-nums">{line.amount}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t border-gray-900 pt-3">
                <span className="text-sm font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
                  $944.00
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3.5 py-2 text-white">
                  <DownloadIcon className="size-3.5" />
                  Download PDF
                </span>
                <span className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-gray-900">
                  Open in Invoice Engine
                </span>
              </div>
            </div>
          </div>
          <figcaption className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-gray-500">
            The mark shows which invoices an AI app made and which you made by
            hand. Only you see it in your dashboard; your client doesn&apos;t.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
