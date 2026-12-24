import Link from "next/link";
import { AuthAwareLink } from "./auth-aware-cta";
import { HeroIllustration } from "./hero-illustration";
import { ArrowRightIcon, CheckIcon } from "./landing-icons";

const PROOF_POINTS = [
  "Any item, any unit: hours, kilos, pieces or your own",
  "150+ currencies, with numbers formatted the way your client reads them",
  "PDF, share link and email free. Your client never needs an account.",
] as const;

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-4 pb-14 pt-6 sm:px-6 sm:pb-16 sm:pt-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-x-10 lg:gap-x-16 lg:pb-24 lg:pt-14"
    >
      <div className="flex flex-col">
        <h1
          id="hero-heading"
          className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl"
        >
          Free invoice generator for{" "}
          <span className="text-brand">any business</span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:mt-6 sm:text-lg">
          Bill hours, items or projects in your own currency. Your client gets
          a PDF and a link in about a minute.
        </p>

        <div className="mt-7 sm:mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              id="hero-cta"
              href="#try-it"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              Make an invoice, no signup
              <ArrowRightIcon />
            </Link>
            <AuthAwareLink
              signedOut={{ href: "/signup", label: "Create a free account" }}
              signedIn={{ href: "/dashboard", label: "Go to dashboard" }}
              className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-900 transition hover:border-gray-400 hover:bg-gray-50"
            />
          </div>
          <p className="mt-3 text-sm text-gray-500">
            The PDF needs no account. Saving, share links and email do, and
            it&apos;s free.
          </p>
        </div>

        <ul className="mt-8 space-y-2.5 border-t border-gray-200/80 pt-6 text-sm text-gray-700 sm:text-[0.9375rem]">
          {PROOF_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-center md:justify-center">
        <HeroIllustration className="max-w-[24rem] lg:max-w-[26rem]" />
      </div>
    </section>
  );
}
