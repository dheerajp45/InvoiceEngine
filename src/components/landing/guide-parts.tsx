import Link from "next/link";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  formatPageDate,
  PUBLIC_PAGES,
  siteConfig,
  type PublicPath,
} from "../../../lib/seo";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * Who wrote the guide and when it last changed, plus matching Article and
 * Home > page BreadcrumbList data. Pass the same description as the page's
 * meta description so both say the same thing.
 */
export function GuideByline({
  path,
  headline,
  description,
  breadcrumb,
}: {
  path: PublicPath;
  headline: string;
  description: string;
  /** Short name for the breadcrumb trail; defaults to the headline. */
  breadcrumb?: string;
}) {
  const { updated } = PUBLIC_PAGES[path];
  return (
    <p className="mt-4 text-sm text-gray-500">
      By{" "}
      <Link
        href="/about"
        className="font-medium text-gray-700 underline underline-offset-2 hover:text-brand"
      >
        {siteConfig.creator.name}
      </Link>
      , who builds Invoice Engine · Updated{" "}
      <time dateTime={updated}>{formatPageDate(updated)}</time>
      <JsonLd data={buildArticleJsonLd({ path, headline, description })} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: breadcrumb ?? headline, path },
        ])}
      />
    </p>
  );
}

export function GuideSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12 space-y-4 text-base leading-relaxed text-gray-600">
      <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

export function GuideTable({
  head,
  rows,
}: {
  head: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200/80 bg-gray-50/80 text-xs font-semibold uppercase tracking-wider text-gray-600">
            {head.map((label) => (
              <th key={label} scope="col" className="px-5 py-3.5">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200/80">
          {rows.map(([first, ...rest]) => (
            <tr key={first}>
              <th scope="row" className="px-5 py-4 align-top font-semibold text-gray-900">
                {first}
              </th>
              {rest.map((cell, i) => (
                <td key={i} className="px-5 py-4 align-top text-gray-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SourceLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      rel="noopener"
      className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong"
    >
      {children}
    </a>
  );
}

/** Plain reading page for about, contact, privacy and terms. */
export function TextPage({
  path,
  title,
  intro,
  children,
}: {
  path: PublicPath;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  const { updated } = PUBLIC_PAGES[path];
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-gray-600">{intro}</p>
      <p className="mt-3 text-sm text-gray-500">
        Updated <time dateTime={updated}>{formatPageDate(updated)}</time>
      </p>
      {children}
    </article>
  );
}
