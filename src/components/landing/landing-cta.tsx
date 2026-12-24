import { AuthAwareLink } from "./auth-aware-cta";
import { ArrowRightIcon } from "./landing-icons";

type LandingCtaProps = {
  heading?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export function LandingCta({
  heading = "Your next invoice, in about a minute",
  description = "Free to use. PDF download, share links and email are all included.",
  ctaLabel = "Create your first invoice",
  ctaHref = "/signup",
}: LandingCtaProps) {
  return (
    <section
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="rounded-3xl bg-brand-deep px-6 py-12 text-center sm:px-12 sm:py-16">
        <h2
          id="final-cta-heading"
          className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
        >
          {heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-teal-50/85 sm:text-lg">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <AuthAwareLink
            signedOut={{
              href: ctaHref,
              label: (
                <>
                  {ctaLabel}
                  <ArrowRightIcon />
                </>
              ),
            }}
            signedIn={{
              href: ctaHref.startsWith("/signup") ? "/create" : ctaHref,
              label: (
                <>
                  {ctaHref.startsWith("/signup") ? "Create an invoice" : ctaLabel}
                  <ArrowRightIcon />
                </>
              ),
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-deep transition hover:bg-teal-50 focus-visible:outline-white"
          />
          <AuthAwareLink
            signedOut={{ href: "/signin", label: "Log in" }}
            signedIn={null}
            className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-teal-50/90 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-white"
          />
        </div>
        <p className="mt-4 text-sm text-teal-50/70">
          Your client never needs an account.
        </p>
      </div>
    </section>
  );
}
