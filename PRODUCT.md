# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, equal priority:

- **Small businesses anywhere**: shops, traders, and service businesses. They bill physical goods by quantity and unit (kg, dozen, box) at a per-unit price, as well as services.
- **Freelancers anywhere**: designers, developers, writers, and consultants billing clients in their own currency, usually for hours, days, or fixed-price work.

No country is the focus. Copy never singles out one country, currency or tax system.

The job is the same for both: turn finished work or a sale into a correct, professional invoice and get it to the client quickly, without learning accounting software.

## Product Purpose

Invoice Engine is a free online invoice generator. Users create invoices, keep them in a private workspace, download PDFs, share read-only links, and email invoices to clients.

It is a document-creation and sharing tool. It does not process payments and is not accounting or bookkeeping software.

Success means a new user gets from landing on the site to a client-ready invoice in about a minute, and comes back for the next one.

Growth is expected to come only from organic discovery: search (SEO), answer engines (AEO), and AI assistants (GEO).

## Positioning

- **Simplest and fastest**: a client-ready invoice in about a minute, with no accounting concepts to learn.
- **Truly free core**: PDF download, share links, and email are included, with no upgrade prompts.
- **Any business, any currency**: any unit with per-unit pricing ("2.5 kg × $18"), decimal quantities, 150+ currencies, and numbers written the way they are read at home.
- **Try before signing up**: make an invoice and download the PDF on the landing page with no account; signing up carries the draft over.
- **Share link and PDF in one**: clients view the invoice online and download the PDF without creating an account.

## Operating Context

- **Visitor's workflow**: fills in the try-it section on the landing page, a generator page, or a template page and downloads the PDF, or picks Save / Share / Email, signs up, and lands on the saved invoice with that action finished.
- **Owner's workflow**:
  - Set up the business profile once in Settings (name, address, tax info, currency).
  - Create an invoice with a live preview, then save it.
  - From the invoice, download the PDF, copy the share link, or email it.
  - Return to the dashboard to search, edit, duplicate, or delete invoices.
- **Client side**: receives an email with the PDF attached and a link, opens `/share/[publicId]` in a browser, and downloads the PDF. No account needed.
- **Devices**: desktop and mobile web. Mobile has a dedicated Preview button and pinned Save/Preview actions.
- **Discovery surfaces**:
  - The landing page.
  - Five guide pages: free invoice generator, PDF invoice generator, how to create an invoice, invoice generator for freelancers, and invoice vs receipt.
  - Three invoice template pages under `/invoice-templates` (freelance, hourly, product sales), each fillable online and downloadable as Excel or a sample PDF.
  - About, contact, privacy, and terms pages.
  - `llms.txt`, the sitemap, and structured data (Organization, WebSite, SoftwareApplication, Article, BreadcrumbList, FAQPage).

## Capabilities and Constraints

- **Invoices**: name, auto-suggested number (`INV-YYYY-0001`, editable), date, currency, customer name/email/phone, line items (name, decimal quantity, optional unit, price per unit), tax %, discount %, and a multi-line note.
- **Totals**: line totals are rounded to cents; the subtotal is the sum of rounded line totals. Tax and discount are both percentages of the subtotal. Discount is capped at 100%.
- **Units**: free text up to 16 characters, optional (blank means a flat fee). Suggestions show the person's recent units first, then common ones.
- **Currencies**: 150+ active ISO 4217 codes. Money is formatted by the currency's home locale, or the business's number-format override, never by the viewer's browser. The PDF shows the ISO code when its font lacks the symbol.
- **Business settings**: business name, address, tax ID (free text), default currency (first guessed from the visitor's country), and number format. Shown on every invoice and PDF.
- **Accounts**: email/password or Google, or both (connect/disconnect in Settings; disconnect needs a password). Sign-up does not wait for email confirmation; confirming is required only before emailing a client. Password reset. Account deletion (type DELETE plus password, or a fresh Google sign-in) removes all data; share links then show "no longer available". Sign-in, sign-up, password reset, and verification emails are rate-limited.
- **Other features**: dashboard with stats, search, and pagination; duplicate; delete with confirmation; PDF export; public share links (`noindex`); and email with the PDF attached plus an online link.
- **Stack**: Next.js 16 (App Router), TypeScript, Prisma 7 + PostgreSQL (Neon), Better Auth, Resend, `@react-pdf/renderer`, Tailwind CSS 4. Deployed at https://invoice-engine.app; pushing to `main` deploys.
- **Not built, so never claim it**:
  - Logo upload or logos on invoices.
  - Structured GST fields (GSTIN field, CGST/SGST/IGST split).
  - Payment processing, invoice status or payment tracking, recurring invoices, and visual invoice designs or saved custom templates. (The public template pages are example content in the one standard layout.)
- **Open decisions**:
  - Paid plans are expected later, but what will be paid is undecided. How a paid tier fits with the "no paywalls on the core" promise is unresolved, so make no pricing claims beyond "free".
  - Whether tax should apply before or after the discount is undecided. Today both are calculated on the subtotal.

## Brand Commitments

- **Name**: Invoice Engine. **Domain**: invoice-engine.app.
- **Existing assets**: `public/logo.svg`, `public/logo-landing.svg`, `public/logo-icon-landing.svg`, `design/tab-icon.png` (kept out of `public/`; master for `favicon.ico`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`), `public/og-image.png`.
- **Current tagline**: "Invoicing, simplified."
- **Creator** (in site config and structured data): Dheeraj Panyam.

## Evidence on Hand

- A working product live at https://invoice-engine.app.
- Five long-form guide pages and the landing FAQ, all as real copy in the repo.
- No testimonials, user counts, case studies, press, ratings, or benchmarks exist. Do not invent any.

## Product Principles

1. **Speed to a sendable invoice beats feature count.** Every addition must keep the minute-to-invoice path short.
2. **The core stays free and honest.** Never imply features that are not built, and never gate the basic create, PDF, share, and email loop behind upsells.
3. **Serve both audiences with one simple model.** Quantity × unit × price per unit works for a kirana order and a consultant's hours alike; avoid audience-specific complexity unless it earns its place.
4. **The client experience is part of the product.** Shared invoices and PDFs must look professional and work with no account.
5. **Every public page must answer a real question.** Discovery comes only from search and AI assistants, so content must be accurate, specific, and directly useful.
