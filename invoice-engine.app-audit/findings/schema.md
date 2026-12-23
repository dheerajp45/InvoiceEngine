# Schema / Structured Data

Score: 88/100 (judgment, not a Google metric). 14 sitemap pages checked; all JSON-LD blocks parse and validate. No Critical, High or Medium findings.

## Detected

| Page | Types |
|---|---|
| / | Organization, WebSite, SoftwareApplication, Person, FAQPage (7) |
| /free-invoice-generator | FAQPage (6) |
| /pdf-invoice-generator | FAQPage (6) |
| /invoice-generator-for-freelancers | Article, FAQPage (4) |
| /how-to-create-an-invoice | Article, FAQPage (4) |
| /invoice-vs-receipt | Article, FAQPage (4) |
| /invoice-templates | none |
| /invoice-templates/freelance | FAQPage (3), BreadcrumbList |
| /invoice-templates/hourly | FAQPage (3), BreadcrumbList |
| /invoice-templates/product-sales | FAQPage (3), BreadcrumbList |
| /about | none |
| /contact | none |
| /privacy | none |
| /terms | none |

## Checks

- PASS: JSON-LD syntax (14 sitemap pages)
- PASS: https://schema.org context
- PASS: Required properties for emitted types
- PASS: Absolute URLs
- PASS: ISO 8601 dates
- PASS: No placeholders
- PASS: No deprecated types
- PASS: No rating or review markup (nothing to verify by jurisdiction)
- PASS: FAQ markup matches visible text
- PASS: Raw and rendered homepage JSON-LD identical
- PASS: No Microdata or RDFa

## Findings

### SCH-01 [Info] Homepage SoftwareApplication is not eligible for the software app rich result
Google requires name, offers.price and aggregateRating or review. No rating or review exists. Do not add either without genuine, visible, independent user reviews.

Fix: No change now.

### SCH-02 [Low] Article author is not linked to the creator entity
The 3 guide pages emit an author Person without @id; the homepage Person is https://invoice-engine.app/#creator.

Fix: In buildArticleJsonLd (lib/seo.ts) add "@id": `${getSiteUrl()}/#creator` to author.

### SCH-03 [Low] No BreadcrumbList on guide, generator and template hub pages
Only the 3 template detail pages have BreadcrumbList. Missing on /free-invoice-generator, /pdf-invoice-generator, the 3 guides and /invoice-templates.

Fix: Reuse buildBreadcrumbJsonLd (add visible breadcrumbs with it). Breadcrumbs show on desktop results only.

### SCH-04 [Low] Template breadcrumbs have no visible breadcrumb trail
BreadcrumbList is emitted on /invoice-templates/{freelance,hourly,product-sales} with no visible breadcrumb navigation.

Fix: Add a visible Home > Invoice templates > page trail.

### SCH-05 [Low] /about has no structured data
It is the URL given for the Person and article author.

Fix: Optional: ProfilePage with mainEntity = Person (@id /#creator), dateModified 2026-12-23.

### SCH-06 [Low] Article uses a single 1.9:1 site-wide image and date-only timestamps
image is og-image.png (declared 1197x630) on all 3 guides; datePublished/dateModified have no time or timezone. Both are valid.

Fix: Optional: per-article images in 16:9, 4:3 and 1:1; full ISO 8601 with offset.

### SCH-07 [Low] Homepage entity graph can be slightly richer
Organization lacks description; SoftwareApplication lacks @id, image, featureList. No rich result effect.

Fix: Optional: replace the homepage @graph with fixes/01 and fixes/02.

### SCH-08 [Info] FAQPage on 9 pages
All 36 questions and answers match visible text. FAQ rich results were retired 7 May 2026; AI search benefit is unconfirmed.

Fix: Keep or remove; no action needed.

## TO CONFIRM

- Organization email or contact point (none published on the site; contact page lists LinkedIn and GitHub)
- Organization's own social or directory profiles for sameAs (the listed profiles belong to the creator, not the product)
- Organization founding date
- Organization legal name and address
- Genuine user ratings or reviews (none exist)

## Implementation notes

- fixes/01 and fixes/02 together replace the current homepage @graph (getHomeJsonLd in lib/seo.ts). Do not add them alongside it. Keep the FAQPage block as is.
- They hold only facts visible on the site or already in its markup.
- Validation was local against Google's documented requirements; the Rich Results Test was not run.
