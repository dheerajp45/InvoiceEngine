import Link from "next/link";
import { ArrowRightIcon } from "./landing-icons";

type LandingCtaProps = {
  heading?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export function LandingCta({
  heading = "Start invoicing in minutes",
  description = "Free online invoice generator with PDF export and secure share links.",
  ctaLabel = "Get Started",
  ctaHref = "/signup",
}: LandingCtaProps) {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="rounded-2xl border border-gray-200/80 bg-white/85 px-6 py-12 text-center shadow-sm backdrop-blur-md sm:px-12 sm:py-16">
        <h2
          id="final-cta-heading"
          className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
        >
          {heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            {ctaLabel}
            <ArrowRightIcon />
          </Link>
          <Link
            href="/signin"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Log in
          </Link>
        </div>
      </div>
    </section>
  );
}
