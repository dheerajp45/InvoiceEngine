# Agent readiness: https://invoice-engine.app/

Tested 2026-12-22 UTC (2026-12-23 local). Vendor and standards facts are dated 2026-09-23, more than 60 days old, and were not refreshed.

## Summary

- Lighthouse Agentic Browsing: not measured (mobile and desktop). PSI returned HTTP 429 (daily quota); no local Lighthouse is installed and nothing was installed. No Lighthouse version applies.
- Agent-UX heuristic (separate from Lighthouse): 100/100, complete.
- P0 failures among tested items: 0. CLS and WAF were not tested.
- No Critical, High or Medium findings.

## What works

- All textboxes, selects and buttons in the rendered try-it editor have accessible names (desktop and mobile); 0 unnamed interactive nodes of 45
- 1,112 words present without JavaScript
- robots.txt 200 with private paths disallowed; private pages require sign-in
- llms.txt served as text/plain
- Unknown URLs return 404
- Validation errors use role=alert

## Accessibility tree of the homepage invoice form

Playwright render, sandboxed, desktop and mobile. Groups 'Your business', 'Client and invoice', 'Items'. Names: Your business or name; Address (optional); Tax ID (optional); Client name; Client email (optional); Invoice number; Date; Currency; Item / product; Qty; Unit; Price; + Add item; Tax (%); Discount (%); Note (optional); Download PDF; Save to my account; Copy a share link; Email it to my client; Start over.

## Findings by severity

### Low: Homepage invoice editor exists only after JavaScript runs

Server HTML has the section heading and intro, but an empty aria-hidden placeholder where the editor goes (try-it-section.tsx, useHydrated). Rendered browsers get the full form; fetchers without JavaScript see no fields. The 1,112-word server-rendered check passes.

Fix: Optional. Server-render the default fields, or at least a short text description of them in the placeholder slot (the current placeholder is aria-hidden).
Verify: curl the homepage and look for id="try-business" or the fallback text.

### Low: No visible or announced confirmation after Download PDF (source review, not exercised)

downloadPdf() sets an error with role=alert on failure, but on success only the button label reverts. An agent or screen reader user gets no on-page success state.

Fix: Add a role="status" message such as 'PDF downloaded: invoice-INV-0001.pdf'.
Verify: Download once manually and confirm the status text appears in the accessibility tree.

### Low: llms.txt passes the Lighthouse rules but has format notes

HTTP 200, 3.5 KB. 12 link lines use a dash instead of ':' before the notes, 9 list items have no link, 2 H2 sections have no links. Community proposal hygiene only; no ranking or citation effect.

Fix: Use '- [Name](url): notes' and move the feature and scope text above the first H2 as plain paragraphs or unlinked notes.
Verify: Rerun agentic_check.py; format_notes should be empty.

### Info: Repeated line-item fields share the same accessible names

With two or more items, each row is named 'Item / product', 'Qty', 'Unit', 'Price' with no per-row group. Only one row was in the rendered tree; this follows from InvoiceItemForm.tsx. Remove buttons are already numbered.

Fix: Optional: wrap each row in role="group" with aria-label="Item N".
Verify: Add a second item and inspect the accessibility tree.

### Info: No Content-Signal preference

robots.txt has no Content-Signal line. Draft preference mechanism (Cloudflare policy; IETF individual draft expired 2026-04-04); Google states no action on it. Checked 2026-09-23.

Fix: Optional, after the owner decides a training policy. It does not change Allow or Disallow.
Verify: Rerun agentic_check.py content-signal.

### Info: No Markdown version of pages (opportunity)

Accept: text/markdown returns text/html without Vary: Accept; /index.md is 404; no alternate link. No consumer agent is confirmed to request Markdown (checked 2026-09-23).

Fix: Optional; no action needed now.
Verify: Rerun agentic_check.py markdown-delivery.

### Info: No WebMCP tools (opportunity)

0 registerTool call sites in scanned scripts and no <form> elements. WebMCP is a W3C Community Group draft, not a standard (WebKit opposes, Mozilla neutral; checked 2026-09-23).

Fix: Optional. If pursued, register an imperative tool on document.modelContext that fills the draft through the same state handlers, keeping download, share and email user-confirmed.
Verify: Lighthouse webmcp-registered-tools lists the tool.

### Info: No named AI-agent groups; ARD, API catalog, OAuth and agent-card files absent

All agents use the * group. The /.well-known probes return real 404s, and unknown URLs return 404. None of these files is needed without an API or agent service.

Fix: No action. If named robots groups are ever added, repeat every Disallow line in each: a named group replaces the * group (RFC 9309).
Verify: Rerun agentic_check.py.

## Access policy

- Training: Allowed on public pages via * (GPTBot, ClaudeBot, CCBot; Google-Extended and Applebot-Extended control tokens not restricted)
- Search: Allowed on public pages (OAI-SearchBot, Claude-SearchBot, PerplexityBot)
- User-triggered: Allowed on public pages (ChatGPT-User, Claude-User, Perplexity-User, Google-Agent); some may ignore robots.txt. /dashboard, /create, /settings, /invoice/x redirect 307 to sign-in when unauthenticated

## To get the Lighthouse fraction

Configure a Google API key (/seo google setup) or retry after the quota resets, then run lighthouse_agentic.py with --strategy both.

## Evidence

raw/agentic_check.json, raw/agent_ux.json, raw/lighthouse_agentic.json, raw/render_a11y_desktop.json, raw/render_a11y_mobile.json
