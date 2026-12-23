# GEO findings: invoice-engine.app (2026-12-23)

**GEO Readiness Score: 64/100** (heuristic checklist, not a predicted citation rate)

| Dimension | Weight | Score |
|---|---|---|
| Citability | 25% | 72 |
| Structural Readability | 20% | 82 |
| Multi Modal | 15% | 30 |
| Authority Brand | 20% | 35 |
| Technical Accessibility | 20% | 92 |

## Findings
- **High:** Brand not present in any of the 4 non-brand queries (WebSearch proxy). Guides are dated 2026-12-22, so the site is very new.
- **High:** No independent third-party mention or review surfaced; corroboration is the owner's own properties plus an auto-generated diagram page.
- **Medium:** Brand name collides with EInvoice Engine, a DeroPay module, a ClawHub skill and several GitHub repos; own homepage ranked last (9th of 9) for the exact name.
- **Medium:** No content images, product screenshots or video on any crawled page (images_content_total 0).
- **Medium:** GitHub repo dheerajp45/InvoiceEngine has no description or topics.
- **Low:** Article author objects carry only dheerajp.in in sameAs and do not reference the homepage Person @id (#creator); SoftwareApplication has no sameAs to the repo.
- **Low:** Job title varies: Full-Stack Developer (site schema, GitHub README), Full-Stack Developer Intern (dheerajp.in), Backend-focused full-stack engineer (GitHub bio). Not a factual conflict.
- **Low:** Homepage has no visible author or updated date in the body text (footer credit only); about, contact and guides do. A 22-item currency sample list sits high in the extracted text ahead of the definition.
- **Info:** No RSL licence (/license.xml 404). Optional; a licensing decision, not a visibility fix.
- **Info:** llms.txt present and consistent with the site; no score weight and no Google ranking effect.

## AI crawler access
One `User-Agent: *` group allows `/` and disallows /dashboard, /create, /settings, /invoice/, /api/ (private areas; public pages unaffected). No bot-specific groups. Homepage returned 200 and the same size (146,822 bytes) for spoofed OAI-SearchBot, Claude-SearchBot, PerplexityBot, GPTBot, ClaudeBot, Googlebot, bingbot and ChatGPT-User user agents. This does not test IP-based bot verification.

| Bot | Status |
|---|---|
| OAI-SearchBot | allowed (ChatGPT search) |
| Claude-SearchBot | allowed (Claude search) |
| PerplexityBot | allowed (Perplexity search) |
| Googlebot | allowed (Google Search and AI Overviews) |
| bingbot | allowed (Bing and Copilot) |
| GPTBot | allowed (OpenAI training) |
| ClaudeBot | allowed (Anthropic training) |
| Google-Extended | allowed (Gemini training and grounding) |
| Applebot-Extended | allowed (Apple training) |
| CCBot | allowed (Common Crawl) |
| cohere-ai | allowed (training) |

## llms.txt and RSL
/llms.txt is present, well formed, matches the site, and has no hidden or AI-directed instructions. No score weight. /llms-full.txt, /license.xml and /.well-known/rsl.txt return 404.

## Citability and rendering
- Content is server-rendered (is_spa false; raw HTML carries the text). Sitemap has 14 URLs; crawl of 25 pages all 200.
- Strong: direct definition under 'What is Invoice Engine?' (about 55 words); guides open with a direct answer; comparison tables (account vs no account, billing arrangements, template choice) and a worked example; how-to cites gov.uk, europa.eu, irs.gov; named author and dates with Article schema on guides.
- Weak: few original data points; FAQ answers are short and product-specific; /invoice-templates is 299 words; homepage headings are mostly statements, not questions (not a problem in itself).
- Schema: home has Organization, WebSite, SoftwareApplication, Person, FAQPage. FAQPage helps machine reading; do not expect Google FAQ rich results.
- No hidden text or prompt-like instructions observed in the pages sampled or llms.txt.

## Search & Entity Grounding Check (WebSearch Proxy)
Point-in-time, directional only. Search and AI answers are non-deterministic and vary by model, session and location (this tool is US-only). This is a WebSearch proxy, not live assistant results.

Tested 2026-12-23. Recheck 2027-01-22 with the same six queries. Appeared 2/6, domain cited 2/6.

### Q1 (Brand): `Invoice Engine`
- appeared: Yes; domain_cited: Yes; factual_errors: None observed
- Own homepage listed 9th of 9 links. Answer said the name is not one well-known product and described the site, crediting Dheeraj.
- sources_cited: https://www.capterra.com/p/10296022/EInvoice-Engine/, https://github.com/danbws/invoice-engine, https://github.com/davidtorcivia/invoice-machine, https://github.com/npodrascanin9/Invoice-Engine, https://github.com/lokesh-pa/INV-Engine, https://deropay.derod.org/dero-pay/invoice-engine, https://gitdiagram.com/dheerajp45/invoiceengine, https://clawhub.ai/1kalin/skills/afrexai-invoice-engine, https://invoice-engine.app/

### Q2 (Brand): `Invoice Engine invoice-engine.app review Dheeraj Panyam`
- appeared: Yes; domain_cited: Yes; factual_errors: None observed
- Homepage 3rd of 9. No independent reviews found. EInvoice Engine is a different product.
- sources_cited: https://www.getapp.co.uk/software/2407326/einvoice-engine, https://gitdiagram.com/dheerajp45/invoiceengine, https://invoice-engine.app/, https://www.capterra.com/p/10296022/EInvoice-Engine/, https://www.capterra.co.uk/software/1351155/EInvoice-Engine, https://github.com/ArnavvDeora/invoice-engine, https://www.g2.com/products/invoiceapp/reviews, https://checkthat.ai/brands/engine/reviews, https://apps.shopify.com/reviews/1129518

### Q3 (Category): `free invoice generator no sign up`
- appeared: No; domain_cited: No; factual_errors: None observed
- Not present.
- sources_cited: https://invoicer.ai/invoice-generator, https://www.flowlu.com/tools/invoice-generator/, https://invoicequick.com/invoice-generator, https://www.portant.co/invoice-generator/, https://nethustler.com/tools/invoice-generator/, https://easyinvoicepdf.com/invoice-generator-no-login, https://invoices.tools/, https://plaininvoice.com/, http://cedarbill.com/tools/invoice-generator, https://fastinvoicebuilder.com/

### Q4 (Category): `best free invoice generator for freelancers`
- appeared: No; domain_cited: No; factual_errors: None observed
- Not present. Results are listicles, many vendor-published. Answer named Zoho Invoice, Wave, Invoice-Generator.com.
- sources_cited: https://www.deel.com/blog/best-free-invoice-generator-for-freelancers/, https://invoicemaker.com/blog/best-invoice-maker-for-freelancers/, https://breet.io/blog/best-free-online-invoice-generators, https://www.smallbusinesstools.org/guides/best-free-invoice-generators, https://plainvoices.com/blog/best-free-invoice-generator/, https://devnitys.com/blog/best-free-invoice-generator, https://invoicegenapp.com/blog/best-free-invoice-generators, https://epageusa.com/blog/best-free-invoice-generators-2026, https://freelancedesk.online/blog/best-free-invoice-generator-freelancers-2026, https://dev.to/invoicegenerator/quick-online-invoice-generator-a-free-professional-tool-for-freelancers-3afj

### Q5 (Use-Case): `how to create an invoice and download it as PDF without creating an account`
- appeared: No; domain_cited: No; factual_errors: None observed
- Not present.
- sources_cited: https://invoicemakerfree.org/, https://www.portant.co/invoice-generator/, https://invoices.tools/, https://easyinvoicepdf.com/invoice-generator-no-login, https://bizinvoicegen.com/, https://getinvoicemaker.com/, https://invoiceforpros.com/free-invoice-generator, https://getsolotools.com/, https://valuefy.app/tools/invoice-generator/

### Q6 (Use-Case): `invoice generator that works with any currency and custom units like hours, kg or days`
- appeared: No; domain_cited: No; factual_errors: None observed
- Not present. Answer said it found no listing that clearly promises both any currency and free-text units, which is this product's stated strength.
- sources_cited: https://nethustler.com/tools/invoice-generator/, https://nixx.dev/invoice-generator, https://www.sampleyogi.com/samples/invoice-generic, https://simplereceiptmaker.com/invoice-generator/, https://www.cgvizstudio.com/tools/invoice-maker, https://invoice-generator.com/, https://keygrow.co/tools/invoice-generator, https://www.portant.co/invoice-generator/, https://gpt.space/tools/invoice-maker, https://oio.app/tools/invoice-generator

**Brand-name ambiguity:** 'Invoice Engine' is generic. Use one consistent descriptor everywhere: 'Invoice Engine (invoice-engine.app), a free invoice generator by Dheeraj Panyam'.

## Off-Site Entity Consistency Matrix
| Platform | URL | Links to site | Name match | Facts | Notes |
|---|---|---|---|---|---|
| dheerajp.in | https://dheerajp.in | Yes | Yes | Consistent, minor title variation | Lists Invoice Engine as Live, links site and repo. Title: Full-Stack Developer Intern at BBETTER. |
| GitHub profile | https://github.com/dheerajp45 | Yes | Yes | Consistent, minor title variation | Website field is dheerajp.in; profile README links invoice-engine.app. Bio: Backend-focused full-stack engineer. |
| GitHub repository | https://github.com/dheerajp45/InvoiceEngine | Yes | Yes | Incomplete | Homepage field and README link the site. No description, no topics. README calls it a hands-on Next.js learning project. |
| LinkedIn | https://www.linkedin.com/in/dheerajpanyam | Unverified | Unverified | Unverified | HTTP 999 to automated fetch. Check by hand: headline, website link, Invoice Engine entry. |
| GitDiagram (auto-generated third party) | https://gitdiagram.com/dheerajp45/invoiceengine | Unverified | Yes | Not independently verified | Surfaced in both brand queries; page not opened. |
| EInvoice Engine (namesake) | https://www.capterra.com/p/10296022/EInvoice-Engine/ | No | No | Different product | Source of brand ambiguity; also on GetApp and Capterra UK. |

fact_contradictions: none found on the surfaces that could be read (LinkedIn unread). No YouTube, X, Reddit, Wikipedia or Wikidata presence is declared or surfaced in these queries; those platforms were not searched individually.

## Platform readiness (qualitative; no paid measurement)
- Google AI Overviews: crawlable and readable; authority is the limit.
- ChatGPT search: OAI-SearchBot allowed; little third-party corroboration.
- Perplexity: PerplexityBot allowed; same limit.
- Bing Copilot: bingbot allowed; Bing index status not checked (verify in Bing Webmaster Tools).

## Top 5 changes
None of these guarantees that any assistant will cite or recommend the product.

1. Get genuine independent mentions: list on relevant software directories and launch sites, answer real user questions where self-promotion is allowed with disclosure, ask real users for honest reviews. Surface: Off-Site Accounts. Effort: Ongoing, several hours to start.
2. Add real product screenshots (form, live preview, finished PDF) with alt text to home and generator pages; optionally a short demo video on YouTube. Surface: Codebase/CMS + Off-Site Accounts. Effort: 2-4 h screenshots; video extra.
3. Set the GitHub repo description and topics, using the same one-line brand description; check LinkedIn headline, website and project entry by hand. Surface: Off-Site Accounts. Effort: 30 min.
4. Unify author schema on the @id #creator with all three sameAs; add the repo URL to SoftwareApplication sameAs. Surface: Codebase/CMS. Effort: 1 h.
5. Publish a specific, checkable reference on currency and unit formatting (how amounts are written per currency, with sources and examples), and state the free/no-account facts near the top of the home page. Surface: Codebase/CMS. Effort: 3-5 h.
