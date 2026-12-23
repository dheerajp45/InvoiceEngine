# Technical SEO findings: invoice-engine.app (2026-12-23)

Technical score: 90/100 (judgment-weighted, excludes Core Web Vitals). On-page: 93/100.

No Critical or High issues.

| Category | Score | Status |
|---|---|---|
| crawlability | 96 | Pass |
| indexability | 93 | Pass |
| security | 82 | Pass with gaps |
| url_structure | 97 | Pass |
| mobile_static | 90 | Pass (static checks only) |
| structured_data | 95 | Pass |
| js_rendering | 75 | Partial |
| indexnow | 0 | Fail |
| Core Web Vitals | not scored | Not measured |

## Findings

### TECH-01 [Medium] Invoice editor is absent from server HTML
- Evidence: /free-invoice-generator: 0 inputs/selects in raw HTML, 13 inputs and 1 select after Playwright render; 776 raw vs 1426 rendered words (46% only after JS). Source: try-it-section.tsx renders an empty aria-hidden placeholder until hydrated; no noscript. Same component is used on /, /pdf-invoice-generator and template pages (inferred from source; only one page rendered). Headings, copy, links, canonical and JSON-LD are all server-rendered.
- Fix: Server-render the empty form (or a static field skeleton with real labels) and load the saved draft after hydration.

### TECH-02 [Low] IndexNow is not implemented
- Evidence: No 'indexnow' reference in the repo and no key .txt in public/. Submission history in Bing Webmaster Tools was not checked.
- Fix: Add a key file in public/ and submit changed URLs after deploy. Affects Bing, Yandex, Naver; not Google.

### TECH-03 [Low] No Content-Security-Policy
- Evidence: transport_check.py csp-missing; header absent on /.
- Fix: Add a CSP in next.config.ts headers(), starting with Content-Security-Policy-Report-Only; include frame-ancestors 'none' and the analytics origins.

### TECH-04 [Low] HSTS without includeSubDomains or preload
- Evidence: Strict-Transport-Security: max-age=63072000.
- Fix: Once every subdomain is confirmed HTTPS, set max-age=63072000; includeSubDomains (preload optional).

### ONP-01 [Low] Two titles exceed 60 characters where it matters, one slightly
- Evidence: product-sales template 66, freelance template 62, /free-invoice-generator 61. Truncation in results is possible, not measured.
- Fix: Shorten, e.g. drop the brand suffix on template pages.

### ONP-02 [Low] Meta description over 160 characters
- Evidence: /invoice-templates/hourly: 166.
- Fix: Trim to 160 or fewer.

### ONP-03 [Info] Short titles and short text on utility pages
- Evidence: Titles: /about 22, /contact 24, /terms 29. /contact has 128 words (helper threshold 200).
- Fix: Optional; these pages are not search targets.

### IDX-01 [Info] Noindex pages carry homepage Open Graph tags
- Evidence: /signin, /signup, /password-reset-request: og:url https://invoice-engine.app, og:title of the homepage, while canonical is self.
- Fix: Optional: set openGraph in privatePageMetadata. Affects share previews only.

### IDX-02 [Info] Noindex is intentional and correct
- Evidence: meta noindex,nofollow on /signin, /signup, /password-reset-request; X-Robots-Tag: noindex on PDF/XLSX downloads (freelance checked); 404s carry noindex. The helper rates these Critical; they are not defects. None is in the sitemap.
- Fix: None.

### CRAWL-01 [Info] Public /contact page links to robots-blocked /settings
- Evidence: contact.html links /settings, which is Disallow'ed and 307s to /signin?next=%2Fsettings.
- Fix: Optional; harmless.

### CRAWL-02 [Info] All sitemap lastmod values are identical
- Evidence: 14 of 14 are 2026-12-23; lib/seo.ts keeps per-page dates, consistent with today's update.
- Fix: Only bump a date when that page's content changes.

### SEC-01 [Info] No Permissions-Policy header
- Evidence: transport_check.py permissions-policy-missing.
- Fix: Optionally add camera=(), microphone=(), geolocation=().

## Checks passed
- robots.txt 200, allows public pages, declares a sitemap
- Sitemap valid: 14 unique same-host URLs, matches the indexable pages crawled
- Crawl: 25 URLs, all 200 after redirects, no broken internal links, no redirect chains, no orphans
- Self-referencing canonical on all 14 public pages; ?utm_source variant canonicalizes to clean URL
- No duplicate titles/descriptions among the 14 indexable pages
- TLS 1.3, valid Let's Encrypt cert, 51 days left
- http->https one 308; www->apex 308; trailing slash 308
- Unknown paths and wrong-case /About return 404 with noindex
- nosniff, X-Frame-Options DENY, Referrer-Policy present
- viewport, lang, charset, one H1 on public pages
- JSON-LD parses; FAQ questions/answers match visible text; BreadcrumbList, Article, Organization, Person, SoftwareApplication, WebSite present

## Not measured
- Core Web Vitals lab and field data (separate agent)
- Touch target sizes, font legibility, mobile layout in a browser
- Rich Results Test / Search Console index coverage
- IndexNow submission history
- Vercel preview/alias domain duplication
- Rendered DOM of pages other than /free-invoice-generator

## Method
transport_check.py on /; page_checks.py (49 checks) with response headers on the cached page set in raw/pages/ (20 URLs fetched sequentially, including 2 downloads not run through the checks); redirect/404 probes; render_page.py on /free-invoice-generator (Chromium sandbox on); read-only repo inspection. The /settings check result reflects a 307 stub and was discarded.
