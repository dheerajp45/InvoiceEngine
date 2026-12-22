import Link from "next/link";
import {
  ArrowRightIcon,
  BuildingIcon,
  DocumentIcon,
  DownloadIcon,
  LinkIcon,
  LockIcon,
  MailIcon,
} from "./landing-icons";

const STEPS = [
  {
    number: "01",
    title: "Create your workspace",
    description:
      "Sign up free and save your business name, address, currency, and tax details once.",
  },
  {
    number: "02",
    title: "Customize the invoice",
    description:
      "Add your client, line items, quantities, units, taxes, discounts, and notes in a clean editor.",
  },
  {
    number: "03",
    title: "Download PDF or share a link",
    description:
      "Export a print-ready PDF, copy a secure read-only link, or email the link directly to your client.",
  },
] as const;

const FEATURES = [
  {
    title: "Create & manage invoices",
    description:
      "Draft, edit, search, and duplicate invoices from one organized dashboard.",
    icon: DocumentIcon,
    href: "/free-invoice-generator",
    linkLabel: "Explore free generator",
  },
  {
    title: "Professional PDF export",
    description:
      "Download crisp, client-ready PDF invoices with automatic subtotal, tax, and discount totals.",
    icon: DownloadIcon,
    href: "/pdf-invoice-generator",
    linkLabel: "Learn about PDF export",
  },
  {
    title: "Secure public share links",
    description:
      "Send a unique read-only URL so clients can view and download their invoice without signing in.",
    icon: LinkIcon,
  },
  {
    title: "Business profile settings",
    description:
      "Store your business name, address, tax information, and currency so every invoice stays consistent.",
    icon: BuildingIcon,
  },
  {
    title: "Email client a view link",
    description:
      "Deliver a clean invoice link straight to your client’s inbox right from your invoice page.",
    icon: MailIcon,
  },
  {
    title: "Private workspace",
    description:
      "Every invoice belongs to your authenticated account with email/password or Google sign-in.",
    icon: LockIcon,
  },
] as const;

const AUDIENCES = [
  {
    title: "Freelancers & consultants",
    description:
      "Bill hourly work, retainers, or fixed-scope projects cleanly without wrestling with spreadsheets.",
    href: "/invoice-generator-for-freelancers",
    linkLabel: "Invoicing for freelancers",
  },
  {
    title: "Small businesses",
    description:
      "Keep professional invoices, client details, and PDF copies organized in one lightweight workspace.",
    href: "/how-to-create-an-invoice",
    linkLabel: "How to create an invoice",
  },
  {
    title: "Independent creators",
    description:
      "Send clear, professional invoices to international clients using your preferred currency and format.",
    href: "/invoice-vs-receipt",
    linkLabel: "Invoice vs receipt guide",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          How it works
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
        >
          From draft to client-ready PDF in three steps
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600">
          Invoice Engine is a free online invoice generator built to keep
          billing simple, accurate, and fast.
        </p>
      </div>

      <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map((step) => (
          <li
            key={step.number}
            className="rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md"
          >
            <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#0F766E] ring-1 ring-emerald-100/80">
              Step {step.number}
            </span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight text-gray-900">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {step.description}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-10 text-center">
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          Get Started
          <ArrowRightIcon />
        </Link>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section
      aria-labelledby="features-grid-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          Features
        </p>
        <h2
          id="features-grid-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
        >
          Everything you need to create and share invoices
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600">
          Focused document tools with zero accounting bloat—built for speed and
          clarity.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-gray-200/80 pt-10 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title} className="flex items-start gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#0F766E] ring-1 ring-emerald-100/80">
                <Icon className="size-4" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-tight text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                  {feature.description}
                </p>
                {"href" in feature && feature.href ? (
                  <Link
                    href={feature.href}
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-[#0F766E] transition-colors hover:text-[#047857]"
                  >
                    {feature.linkLabel}
                    <ArrowRightIcon className="size-3.5" />
                  </Link>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function WhoItsForSection() {
  return (
    <section
      aria-labelledby="who-its-for-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          Built for global work
        </p>
        <h2
          id="who-its-for-heading"
          className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
        >
          Who uses Invoice Engine
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600">
          Simple online invoicing that works across industries, currencies, and
          client locations.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {AUDIENCES.map((audience) => (
          <div
            key={audience.title}
            className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-md"
          >
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-gray-900">
                {audience.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {audience.description}
              </p>
            </div>
            <Link
              href={audience.href}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] transition-colors hover:text-[#047857]"
            >
              {audience.linkLabel}
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
