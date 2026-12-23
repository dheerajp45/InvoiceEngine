# Copy and off-site text

Every line here is limited to facts visible in the product or its code.

## Homepage

| Where | Now | Replace with |
|---|---|---|
| Hero bullet (`src/components/landing/hero-section.tsx:7`) | 150+ currencies, with numbers formatted the way your client reads them | 150+ currencies, each written the way it is read where the currency is used |
| Section heading (`src/components/landing/landing-sections.tsx:215`) | Who uses Invoice Engine | Who it is for |

Add one sentence with links in the homepage body:

> Start from a [free invoice template](/invoice-templates) or read how the [PDF invoice generator](/pdf-invoice-generator) works.

Add once, where emailing is mentioned: "after you confirm your email".

## /free-invoice-generator

- Replace "keep a tidy history of what was sent" with "keep a tidy list of the invoices they have made".
- New FAQ entry:
  - **Is there a watermark on the PDF?** No. The PDF contains only your invoice details, with no Invoice Engine logo or watermark.

## /how-to-create-an-invoice

- In the FAQ, replace `INV-2026-001` with `INV-2026-0001`, matching the app's own numbering.

## /invoice-vs-receipt

- **Can an invoice be used as a receipt?** Open with: "Not on its own. It needs to be marked as paid, with the date and amount received."

## GitHub repository (dheerajp45/InvoiceEngine)

- Description: `Free invoice generator: make a PDF invoice in any currency, no signup needed. https://invoice-engine.app`
- Topics: `invoice`, `invoice-generator`, `pdf`, `nextjs`, `typescript`, `freelance`

## One description to use everywhere (LinkedIn project, dheerajp.in, directories)

> Invoice Engine (invoice-engine.app) is a free invoice generator by Dheeraj Panyam. Make and download a PDF invoice in any of 150+ currencies, with your own units, without creating an account.
