import Link from "next/link";
import { ArrowRightIcon } from "./landing-icons";
import { LandingFooter } from "./landing-footer";
import { LandingNav } from "./landing-nav";
import { MidnightMist } from "./midnight-mist";

type MarketingPageShellProps = {
  children: React.ReactNode;
};

export function MarketingPageShell({ children }: MarketingPageShellProps) {
  return (
    <MidnightMist>
      <LandingNav />
      <main className="flex-1">{children}</main>
      <LandingFooter />
    </MidnightMist>
  );
}

export type RelatedGuideLink = {
  href: string;
  title: string;
  description: string;
};

export function RelatedGuides({ guides }: { guides: readonly RelatedGuideLink[] }) {
  return (
    <section
      aria-labelledby="related-guides-heading"
      className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6"
    >
      <h2
        id="related-guides-heading"
        className="text-xl font-bold tracking-tight text-gray-900"
      >
        Related invoicing guides
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {guides.map((guide) => (
          <Link
            key={guide.href}
            href={guide.href}
            className="group rounded-2xl border border-gray-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-md transition hover:border-emerald-900/15 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold tracking-tight text-gray-900 group-hover:text-[#0F766E]">
                {guide.title}
              </h3>
              <ArrowRightIcon className="size-4 shrink-0 text-[#0F766E] transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
              {guide.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
