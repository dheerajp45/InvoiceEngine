# Content Quality and On-Page SEO: invoice-engine.app

Audit date 2026-12-23. All 14 sitemap pages reviewed from raw server HTML.

## Scores

- Content Quality: 80/100
- On-Page SEO: 87/100
- AI citation readiness: 78/100
- E-E-A-T (internal model, not a Google metric): 57/100. Experience 50, Expertise 68, Authoritativeness 25, Trustworthiness 80.

Scores are auditor judgement informed by the script metrics below. Authoritativeness is low because no external recognition exists or was checked (no backlink or mention research was done). Do not manufacture it.

## What works

- All 14 titles and descriptions are present, unique and hand-written; one H1 per page.
- Arithmetic checked and correct: home card, how-to example, three template samples, freelancer hourly example.
- Limits are stated honestly (no payments, tracking or receipts; no client-address or supply-date field; data kept in browser without account).
- No filler or AI-pattern hits on any page. Worked examples, tables and FAQs give answer engines quotable passages.
- Zip export, A4 page size, eight spare Excel rows, jsDelivr font and Vercel analytics statements match the code.
- No page contradicts another on price, features or account requirements; llms.txt agrees.

## Findings

### C1 [medium] No email or private contact channel
- Pages: /contact, /privacy, /terms
- Evidence: /contact offers only "Message Dheeraj Panyam on LinkedIn, or find me on GitHub" and dheerajp.in; /privacy sends data requests (including from people named on an invoice) to that page. LinkedIn needs an account and GitHub has no private messages.
- Fix: Publish a support/privacy email address on /contact and name the operator in the privacy and terms body text.

### C2 [medium] Home heading implies an existing user base
- Pages: /
- Evidence: H2 "Who uses Invoice Engine". PRODUCT.md: no user counts, testimonials or case studies exist. The cards describe intended audiences only.
- Fix: Rename to "Who it is for".

### C3 [medium] "Formatted the way your client reads them" overstates number formatting
- Pages: /
- Evidence: Home bullet: "150+ currencies, with numbers formatted the way your client reads them". PRODUCT.md: format follows the currency home locale or the business override, not the reader. The same page says "each written the way it is read at home".
- Fix: "150+ currencies, each written the way it is read where the currency is used".

### O1 [medium] Sample invoice fields are marked up as page headings
- Pages: /how-to-create-an-invoice, /invoice-templates/freelance, /invoice-templates/hourly, /invoice-templates/product-sales
- Evidence: H2 "Website redesign, milestone 2", "Consulting, 1 to 15 December", "Wholesale order 1182", followed by H3 "From", "Bill to", "Note".
- Fix: Render the sample invoice titles and labels as non-heading elements, or head the block "Sample invoice".

### O2 [medium] Home body does not link to templates, PDF generator or invoice vs receipt
- Pages: /
- Evidence: Contextual links on / are only /how-to-create-an-invoice, /invoice-generator-for-freelancers, /free-invoice-generator and signup/signin. The other hubs are reachable only from the footer.
- Fix: Add one contextual link to /invoice-templates and one to /pdf-invoice-generator.

### O4 [medium] The invoice form is absent from server HTML
- Pages: /free-invoice-generator, /pdf-invoice-generator, /, /invoice-templates/freelance
- Evidence: Raw HTML of /free-invoice-generator contains 0 input/select/textarea elements (same on /, /pdf-invoice-generator and /invoice-templates/freelance) although the copy says "Fill in the invoice below".  Rendered DOM not checked here.
- Fix: Confirm with a rendered check; consider server-rendering the form shell.

### C4 [low] "Tidy history of what was sent" suggests send tracking
- Pages: /free-invoice-generator
- Evidence: "a reliable way to issue clear invoices and keep a tidy history of what was sent". PRODUCT.md: no invoice status or tracking.
- Fix: "...and keep a tidy list of the invoices they have made".

### C5 [low] Email confirmation requirement missing where emailing is promised
- Pages: /, /pdf-invoice-generator, /invoice-generator-for-freelancers
- Evidence: Home step 3: "A free account ... lets you copy a share link or email the PDF". Only /free-invoice-generator says "Yes, once you confirm your email".
- Fix: Add "after confirming your email" once on the home page.

### C6 [low] Invoice-number format differs between guide and app
- Pages: /how-to-create-an-invoice
- Evidence: FAQ suggests "INV-2026-001"; the page example and templates use INV-2026-0042 / -0014, matching the app auto-number INV-YYYY-0001.
- Fix: Use INV-2026-0001 in the FAQ.

### C7 [low] Same worked example on two pages
- Pages: /how-to-create-an-invoice, /invoice-templates/freelance
- Evidence: The "Website redesign, milestone 2" invoice (INV-2026-0014, parties, two lines, totals, note) is verbatim on both.
- Fix: Give the guide its own example, or shorten it and keep the existing link to the template.

### C8 [low] Byline and update date on only some pages
- Pages: /free-invoice-generator, /pdf-invoice-generator, /invoice-templates, /invoice-templates/freelance, /invoice-templates/hourly, /invoice-templates/product-sales
- Evidence: "By Dheeraj Panyam ... Updated 23 December 2026" appears on the freelancers, how-to and invoice-vs-receipt pages; about, contact, privacy and terms show a date. Templates give tax-handling advice with no byline.
- Fix: Add the same byline to the three template pages.

### C9 [low] Invoice vs receipt: weak table row and FAQ answer
- Pages: /invoice-vs-receipt
- Evidence: "Typical use case | Freelance projects, B2B services, retainers | Retail purchases, completed client payments" adds little; FAQ "Can an invoice be used as a receipt?" never says yes or no directly.
- Fix: Open the answer with "Not on its own, unless it is marked paid with the date and amount" and drop or tighten the row.

### O3 [low] About and contact have no in-body link to the product
- Pages: /about, /contact
- Evidence: Body links on /about go to external profiles and /contact only.
- Fix: Link "make a PDF without an account" on /about to /free-invoice-generator.

### O5 [low] Two template descriptions read long or awkward
- Pages: /invoice-templates/hourly, /invoice-templates/product-sales
- Evidence: Hourly description is 166 characters; product-sales ends "online with no signup, or in Excel or PDF".
- Fix: See fixes/04-titles-and-descriptions.csv.

### O6 [low] Three pages target closely overlapping "free / no signup / PDF" intent
- Pages: /, /free-invoice-generator, /pdf-invoice-generator
- Evidence: All three embed the same try-it form and lead with no-signup PDF. Titles and H1s are distinct.
- Fix: Keep them; check Search Console for query overlap before merging anything, and keep each page body specific to its angle.

## Cross-page fact consistency

- [medium] /: "the way your client reads them" vs "the way it is read at home" (the latter matches PRODUCT.md)
- [low] /how-to-create-an-invoice: INV-2026-001 vs INV-2026-0042 numbering format

## Metrics (content_quality.py on extracted text; metadata_template.py)

| Page | Words | Quality | Repetition | Density | Flags | Title/desc chars |
|---|---|---|---|---|---|---|
| / | 898 | 87 | 16 | 0.659 | - | 56/138 |
| /free-invoice-generator | 420 | 71 | 10 | 0.158 | low-density | 61/156 |
| /pdf-invoice-generator | 360 | 74 | 9 | 0.259 | - | 55/142 |
| /invoice-generator-for-freelancers | 519 | 86 | 7 | 0.706 | - | 55/144 |
| /how-to-create-an-invoice | 823 | 94 | 12 | 0.945 | - | 56/149 |
| /invoice-vs-receipt | 539 | 82 | 9 | 0.551 | - | 60/148 |
| /invoice-templates | 263 | 74 | 6 | 0.299 | thin-content | 53/150 |
| /invoice-templates/freelance | 360 | 92 | 10 | 1.0 | - | 62/148 |
| /invoice-templates/hourly | 341 | 92 | 6 | 1.0 | thin-content | 59/166 |
| /invoice-templates/product-sales | 350 | 92 | 9 | 1.0 | thin-content | 66/153 |
| /about | 209 | 73 | 3 | 0.238 | thin-content | 22/146 |
| /contact | 120 | 76 | 3 | 0.413 | thin-content | 24/110 |
| /privacy | 518 | 69 | 7 | 0.02 | low-density | 31/136 |
| /terms | 307 | 71 | 4 | 0.129 | low-density | 29/133 |

Metadata templating: site_risk low, templated_ratio 0, no shared CTA phrases. Three brand-suffix flags (contact, privacy, terms) are false positives.

Thin-content and low-density flags are not actionable on their own: about, contact, legal pages and the templates hub are short by purpose. The hub could show a small preview of each template.

## Readability

Short sentences, plain words, lists and tables throughout; suitable for a global non-native audience. No readability formula was run.

## Not verified

- External GOV.UK, Your Europe and IRS statements were not re-fetched.
- Rendered DOM, live app behaviour and search performance were not checked.
- Auth pages share the home description but are noindex, so this is not a finding.
