# Sitemap findings: https://invoice-engine.app/ (2026-12-23)

Result: PASS. No Critical, High, Medium or Low issues.

Sitemap: https://invoice-engine.app/sitemap.xml (declared in robots.txt, urlset, 14 URLs, 1,498 bytes).

## Validation

| Check | Result | Evidence |
|---|---|---|
| Reachable, valid XML | Pass | HTTP 200, parsed |
| Declared in robots.txt | Pass | `Sitemap:` line present |
| URL and size limits | Pass | 14 URLs, 1,498 bytes |
| Duplicates, invalid or cross-host locs, tokens in URLs | Pass | none |
| Status codes | Pass | 14/14 return 200 without redirect |
| Canonical matches loc | Pass | 14/14 exact match (homepage without trailing slash in both) |
| Indexability | Pass | no meta robots or X-Robots-Tag on any listed URL |
| lastmod present and valid | Pass | 14/14, W3C date |
| lastmod accuracy | Pass | all 2026-12-23; see below |
| priority / changefreq | Pass | not used |
| Coverage against crawl | Pass | complete crawl of 25 URLs; no indexable page missing, no orphans |
| Location page quality gate | Not applicable | no location pages |

## lastmod
All 14 share one date. This would normally be a Low flag, but the pages did change that day (commits deebb82, d0c75b0, e83bc97). The visible "Updated" date (on freelancers, how-to, invoice-vs-receipt, about, contact, privacy, terms) reads 23 December 2026, and `dateModified` (the first three) is 2026-12-23. The remaining pages show no date.

## Crawled but not in sitemap (11, all correct)

| URL | Live behaviour |
|---|---|
| /invoice-templates/{freelance,hourly,product-sales}/download/{pdf,xlsx} (6) | 200, X-Robots-Tag: noindex |
| /signin, /signup, /signup?next=%2Fsettings, /password-reset-request | 200, meta noindex, nofollow |
| /settings | 307 to /signin?next=%2Fsettings; disallowed in robots.txt |

Pages in `src/app` that are not listed are account pages, app pages or share pages.

Extra pages in sitemap (404 or redirected): none.

## Info
1. `crawl-summary.json` shows `/settings` as 200 with 0 redirect hops, but it returns 307. The duplicate title, H1 and description between `/settings` and `/signin` are therefore crawl artifacts, not site defects.
2. `lastmod` dates are set by hand in `PUBLIC_PAGES` (`lib/seo.ts`). Bump a date only when that page's content changes, including template text in `lib/invoice-templates.ts`.
3. `/sitemap_index.xml`, `/sitemap-index.xml` and `/wp-sitemap.xml` return 404. These are guessed paths, not declared; no action.
4. Host variants are consistent: http and www return 308 to the https apex; `/about/` returns 308 to `/about`.

No new sitemap XML is needed.
