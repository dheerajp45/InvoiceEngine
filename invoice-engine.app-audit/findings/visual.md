# Visual, mobile and image findings: invoice-engine.app (2026-12-23)

Pages: /, /free-invoice-generator, /how-to-create-an-invoice, /invoice-templates/freelance.
Viewports: 1920x1080, 1366x768, 768x1024, 375x812 (screenshots and DOM), 320 and 360 wide (overflow).
Browser sandbox was on. No forms were submitted.

## Findings

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| High | Header forces horizontal overflow below 369px on all four pages (affects 360px Android and 320px reflow, WCAG 1.4.10) | scrollWidth 369 at 320 and 360. Offender: `nav.flex.items-center.gap-1` (186px) with the "Get started" pill ending at x=369. At 375px only 6px right margin remains (16px on the left) | Under 380px: shrink the pill padding, hide the arrow or "Log in", or shrink the wordmark; allow the header flex row to shrink |
| Medium | Form fields use text under 16px, so iOS Safari zooms on focus | 15 of 15 fields on / and the generator, 19 of 19 on the freelance template | 16px font on input, select, textarea at mobile widths |
| Low | Comparison table on the generator page is 540px wide inside a scroller; at 375px the account column is off-screen with no cue | `table.min-w-[540px]` | Stack on mobile or add a scroll hint |
| Low | "Try it" and "FAQ" are dropped from the mobile header with no menu (footer still links FAQ) | header at 375px | Optional menu |
| Low | Homepage hero mockup shadow is clipped to a hard rectangle edge at 1920 | home_desktop.png, about x 1220-1500, y 668 | Remove the clipping on the mockup wrapper |
| Low | Small type: 12-14px carries much of the mobile text (home: 76% at 14px or less, including mockup and currency strip) | computed styles | Keep running copy at 16px |
| Info | Text links 20px high ("Start over", "Read the step-by-step guide", "Learn about PDF export", "load the freelance example") | Pass WCAG 2.5.8 through the spacing exception; below the 44-48px comfort guideline | Add vertical padding |

## Above the fold
- /: H1, value line and both CTAs visible on desktop and mobile (primary CTA at y=346 on mobile). The product mockup starts below the mobile fold. Clear.
- /free-invoice-generator: H1 and "Make my invoice" visible on both. The form starts below the H1 block (first field y=731 on desktop, below the fold on mobile), so the tool itself is one click or scroll away. Low: tighten the intro on mobile.
- /how-to-create-an-invoice: H1, byline, direct answer and CTA visible on both (mobile CTA y=598).
- /invoice-templates/freelance: H1, three actions visible on both; desktop also shows the sample invoice. Clear.

## Touch targets (WCAG 2.2 AA, 24px)
No failures found. Header links and main buttons are 44px high.

## Passes
No horizontal overflow at 375, 768, 1366 or 1920. Viewport meta correct. No console errors. No overlapping or cut-off text seen.

## Images: 90/100
- On-page images: only the logo SVG (649 bytes, width/height set, alt="" which is right beside the text wordmark). No broken images, no CSS background images. Visible SVG icons are hidden from assistive tech or labelled.
- OG/Twitter image: PNG, 1197x630 (matches declared size), 233KB, alt set. Low: compress; 1200x630 is the usual size.
- favicon.ico, icon-192.png, apple-touch-icon.png all return 200.
- Low (opportunity): the template pages render sample invoices as HTML, so there is no image with alt text that could rank in image search. A preview PNG/WebP per template would add that.

## Not checked
Accessibility-tree snapshot, contrast, keyboard behaviour, interaction states, real iOS devices. No load-speed figures by request.

## Files
screenshots/{home,free-invoice-generator,how-to-create-an-invoice,invoice-templates-freelance}_{desktop,mobile,mobile_full}.png; raw/visual_probe.json
