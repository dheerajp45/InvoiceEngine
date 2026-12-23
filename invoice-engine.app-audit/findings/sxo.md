# SXO findings: invoice-engine.app (2026-12-23)

**SXO Gap Score (homepage, "free invoice generator"): 60/100.** This is separate from the SEO Health Score.

SERP data comes from the WebSearch tool, which returns **US-only** results. The order shown is not a verified Google ranking. invoice-engine.app appeared in none of the five result sets.

## Lead finding

**MEDIUM: homepage page-type mismatch.** All 10 results for "free invoice generator" are generator tool pages. The homepage is a landing page with the tool further down: hero, currency strip and 3-step section come first. On a 1920x1080 full-page capture the "Try it now" heading is about 1,450 px down and the form starts about 1,600 px down (about 1.5 screens). The mobile first screen (screenshots/home_mobile.png) shows copy, two buttons and an illustration, with no fields. The hero "New invoice" panel is an SVG drawing that looks like a form but cannot be typed in. The "Make an invoice, no signup" button softens this.
Fix: place the real form directly under a shorter hero, or in it. Move the currency strip and steps below the tool.

The other four keywords map to a page of the right type.

## Page-type map

| Keyword | SERP dominant type (confidence) | Our page | Our type | Verdict |
|---|---|---|---|---|
| free invoice generator | Tool (10/10) | / | Landing with embedded tool | MEDIUM |
| invoice generator no sign up | Tool (10/10) | /free-invoice-generator | Tool | ALIGNED |
| freelance invoice template | Template page with download and guidance (Hybrid 7/10, tool/gallery 2, blog 1) | /invoice-templates/freelance | Hybrid with tool | ALIGNED |
| how to create an invoice | Step guide (7/9 blog, 1 hybrid, 1 tool) | /how-to-create-an-invoice | Blog/guide | ALIGNED |
| invoice vs receipt | Explainer with comparison (9/9) | /invoice-vs-receipt | Comparison explainer | ALIGNED |

Results were classified from titles, URLs and search summaries. Portant, Wave, Sage and Square were also fetched and checked.

## SERP features and question signals

| Feature | Observation |
|---|---|
| AI Overview, Featured Snippet, PAA, ads, image/video packs, Local Pack, Related Searches | Not observable through WebSearch. Absence is not claimed. |
| Discussions/Forums | None among the returned links for the five keywords |
| Questions (**Question-mining fallback, live Google PAA box hidden in WebSearch**) | What must a freelance invoice include? What due date and payment terms? Can an invoice be used as a receipt? Invoice vs bill vs receipt? Which generator has a logo, due date and no watermark? |
| Modifiers in competitor titles | "no sign up", "no watermark", "instant PDF", "PDF/Word/Excel", "GST" |

## Findings by severity

### HIGH-1: No due date field
- Evidence: the form on /, /free-invoice-generator and /pdf-invoice-generator has no due date. Portant's generator has "Due date" (fetched). Wave lists "Issue date and payment due date" as a template field (fetched). Our /how-to-create-an-invoice asks readers to put the due date in the note.
- Fix: add an optional due date to form, preview, PDF and share page. This is a product change; PRODUCT.md does not list it as built or as deliberately excluded.

### HIGH-2: No client address field
- Evidence: "Bill to" has only name and email. Our own how-to page says a UK invoice must show the customer's name and address (GOV.UK) and that "Invoice Engine has no separate boxes for the client's address or the supply date".
- Fix: add an optional multi-line client address. Product change.

### HIGH-3: No third-party trust signals, and absent from the sampled results
- Evidence: PRODUCT.md records no testimonials, user counts, press or ratings. Portant shows a G2 rating (4.9/5, 71 reviews) and a "Trusted by 40,000+ teams" strip. The sampled SERPs include Intuit, Adobe, Canva, Mercury, Ramp, Stripe and Sage.
- Fix: do not invent proof. Earn listings and mentions over time, and aim first at narrower queries (no sign up, per-unit and multi-currency billing). This is an off-page gap, not a page defect. Search volume and current positions were not measured.

### MEDIUM-1: Homepage tool placement (lead finding above)

### MEDIUM-2: "No watermark" is never said
- Evidence: the phrase appears in titles or summaries from Portant, Invoicing Studio, PineBill, BoldSign and Accovix. None of our 7 rendered pages contains "watermark". src/app/components/InvoicePDF.tsx has no branding footer match.
- Fix: after one manual check of a downloaded PDF, add "no watermark" to the /free-invoice-generator title or intro and FAQ, and to the homepage bullets.

### MEDIUM-3: Three pages carry the same tool
- Evidence: /, /free-invoice-generator and /pdf-invoice-generator each embed the same 15-input form. The URL /free-invoice-generator targets "no sign-up" while the homepage targets "free invoice generator".
- Risk: overlap between pages. Not confirmed, as there is no Search Console query data.
- Fix: keep titles, H1s and intros distinct and keep the URLs. Check Search Console query-to-page data before merging anything.

### MEDIUM-4: Freelance template formats and variants are thin
- Evidence: ours offers one layout, an Excel file and a filled sample PDF. Wave offers 5 freelance variants in Excel, Word, PDF, Google Docs and Sheets (fetched). Several results advertise Word.
- Fix: add a blank printable PDF and a Word download. Add sections for hourly, retainer and deposit examples in the standard layout, linking to /invoice-templates/hourly. We already say Excel opens in Google Sheets.

### MEDIUM-5: /invoice-vs-receipt is shallow next to the sampled leader
- Evidence: 767 words. Sage's article (updated September 2026) has about 2,000+ words with types of each, sample invoice and receipt images and dispute/tax sections. "Invoice vs bill" recurs in question mining (Bluevine, InvoiceOffice, Briskly) and our page does not answer it.
- Fix: add "Is a bill the same as an invoice?", an explicit "Can a paid invoice serve as a receipt?" answer and a visual receipt example. Do not pad to a word count. State that receipts are not a product feature (the page already does).

### LOW
- How-to page: add a short Net 7/14/30/due-on-receipt table beside "Payment terms you can copy". Sampled guides and freelancer articles cover these terms.
- Generator and template pages have no SoftwareApplication/WebApplication schema (they carry FAQPage, plus BreadcrumbList on the freelance template). The homepage has it. See /seo schema.
- Generator pages show no author or update date; guide pages do. The "file is made in your browser" privacy point sits in the FAQ and could sit next to Download PDF.
- Header "Get started" leads to sign-up, which competes with the no-signup message on tool pages.
- /invoice-generator-for-freelancers (767 words) has no embedded tool. It links to one. It was not one of the target keywords.

## Product decisions (searcher expectations not built)

| Expectation | Evidence | Note |
|---|---|---|
| Logo upload | Portant form field and FAQ; Wave template field; question mining | Product decision. Likely the largest expectation gap. |
| Alternative designs | Canva and Adobe Express results; Wave variants | Product decision |
| Online payments, status, reminders, recurring | Square and Wave pages | Product decision; do not claim |
| Structured GST fields | NextBill "Free GST Invoice Generator" in results | Product decision; free-text tax ID exists |

Related gaps seen on competitors and not in our form, also for the owner to decide: fixed-amount discount (Portant offers % or fixed; ours is % only).

## SXO Gap Score (homepage)

| Dimension | Score | Evidence |
|---|---|---|
| Page type | 10/15 | Tool present but about 1.5 screens down |
| Content depth | 12/15 | Steps, audiences, 7 FAQs; no due date guidance |
| UX signals | 10/15 | Clear no-signup button; decorative form in hero; sign-up CTAs compete |
| Schema | 12/15 | Organization, Person, WebSite, SoftwareApplication, Offer, FAQPage |
| Media | 6/15 | Logo images and SVG illustration; no real screenshot, sample PDF image or video |
| Authority | 4/15 | Named developer only; no reviews or mentions |
| Freshness | 6/10 | Sitemap lastmod present (all 2026-12-23); no visible date |
| **Total** | **60/100** | |

## User stories

1. Awareness: as a first-time invoicer, I want to know what goes on an invoice, because I want to be paid without queries, but I am unsure which fields are required. (Signal: "how to create an invoice" results are step guides with field lists.)
2. Decision: as a one-off biller, I want a PDF now, because the job is done, but I fear a sign-up wall or watermark. (Signal: "no sign up, no watermark, instant PDF" titles.)
3. Consideration: as a freelancer, I want a reusable template in my editor, because I bill repeatedly, but formats vary. (Signal: "Excel, Word, PDF" titles.)
4. Awareness: as a buyer or seller, I want to know which document proves payment, because I need records, but invoice, bill and receipt blur together. (Signal: "vs" explainers and question mining.)
5. Decision: as a small business owner, I want my invoice to look like my brand, but free tools restrict or omit logos. (Signal: Adobe, Canva, Portant logo field.)

## Persona scores (weakest first)

Judgment estimates from page content, not user testing.

| Persona (page) | Relevance | Clarity | Trust | Action | Total | Rating |
|---|---|---|---|---|---|---|
| Brand-conscious owner (/) | 8 | 10 | 10 | 8 | 36 | Critical mismatch (product decision) |
| Generator comparer (/) | 20 | 15 | 12 | 19 | 66 | Good |
| Receipt-or-invoice asker (/invoice-vs-receipt) | 18 | 23 | 16 | 14 | 71 | Good |
| Freelancer template seeker (/invoice-templates/freelance) | 20 | 21 | 13 | 21 | 75 | Good |
| First-time invoicer (/how-to-create-an-invoice) | 21 | 21 | 17 | 20 | 79 | Good |
| No-signup one-off biller (/free-invoice-generator) | 23 | 21 | 14 | 22 | 80 | Excellent |

Improvements, in order: brand-conscious owner (decide on logo upload; until then keep claiming nothing), comparer (move the form up), receipt asker (add bill and paid-invoice answers), template seeker (blank PDF and Word), first-time invoicer (terms table), one-off biller ("no watermark", privacy line by the button). Trust is the weakest dimension across personas.

## Limitations
- WebSearch is US-only and hides AI Overview, snippets, PAA, ads and packs. Ranking positions, search volume and click data were not measured.
- PageSpeed Insights hit a quota error (raw/lighthouse_agentic.json), so speed is not assessed.
- Invoice Simple returned HTTP 403 and Mercury's page returned no content to WebFetch. Competitor claims not fetched come from search summaries.
- The Excel files, a downloaded PDF and signed-in screens were not inspected. The form was not submitted.
- Word counts from the parser include currency option text on tool pages, so tool-page counts are inflated.

Raw evidence: raw/sxo/ (rendered HTML, parsed JSON, text extracts, full-page capture).
