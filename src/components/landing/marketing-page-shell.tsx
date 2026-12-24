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
      <main id="main-content" className="flex-1">{children}</main>
      <LandingFooter />
    </MidnightMist>
  );
}

export type RelatedGuideLink = {
  href: string;
  title: string;
  description: string;
};

/** Related-guide card pointing at /connect, shared by the generator, guide and template pages. */
export const CONNECT_GUIDE_LINK: RelatedGuideLink = {
  href: "/connect",
  title: "AI invoice generator for ChatGPT and Claude",
  description:
    "Connect Invoice Engine to ChatGPT, Claude or Cursor and make invoices by chatting. Free with an account.",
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
            className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-brand/30 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold tracking-tight text-gray-900 group-hover:text-brand">
                {guide.title}
              </h3>
              <ArrowRightIcon className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" />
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
