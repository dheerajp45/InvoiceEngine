# Backlinks: invoice-engine.app (checked 2026-12-22 UTC)

Tier 0: Common Crawl and verification crawler only. No Bing or DataForSEO.

**Backlink Health Score: INSUFFICIENT DATA** (0 of 7 scoring factors measured).

## Source coverage
| Source | Result | Confidence |
|---|---|---|
| Common Crawl vertices, cc-main-2026-oct-nov-dec and jul-aug-sep | invoice-engine.app not listed (complete sorted-position lookup) | 0.50 |
| Common Crawl ranks and edges files | Not downloaded (over 500 MiB); no rank values exist to report for an unlisted domain | - |
| Verification crawler | 6 pages checked: 4 link to the site, 2 do not | 0.95 |

Absence from Common Crawl does not prove zero backlinks.

## Verification (Verify, 0.95)
| Source page | Status | Anchor (first match) | Follow |
|---|---|---|---|
| https://dheerajp.in/ | verified | Live site for Invoice Engine | followed |
| https://github.com/dheerajp45/InvoiceEngine | verified | invoice-engine.app | nofollow |
| https://dheerajp.in/projects | verified | Live site for Invoice Engine | followed |
| https://dheerajp.in/blog | no link found | - | - |
| https://dheerajp.in/blog/backend-engineering-fundamentals | no link found | - | - |
| https://github.com/dheerajp45 | verified | Invoice Engine | nofollow |

The two "no link found" pages are extra pages taken from the sitemap; there is no evidence they ever linked (the crawler labels this link_removed).

- Confirmed referring domains: 2 (dheerajp.in followed; github.com nofollow). This is a floor, not a total.
- Anchors seen are branded or URL form. Sample too small to rate.
- The homepage links back to dheerajp.in (parsed from raw/homepage.html). This is normal creator attribution, not a link scheme.
- Toxicity, velocity, domain quality, geography: Not assessed.

## Findings
| ID | Severity | Finding | Source | Action |
|---|---|---|---|---|
| BL-01 | High | Very thin verified link profile: only dheerajp.in and github.com confirmed, both creator-controlled | Verify (0.95); limited to URLs checked | Earn independent editorial links: relevant free-tool and SaaS directories, a launch post, a technical write-up on the dheerajp.in blog. Avoid paid or bulk links. |
| BL-02 | Medium | Domain absent from Common Crawl domain graph in the two releases checked | CC (0.50) | Treat authority as unmeasured, not zero. Recheck after new releases; check the Google Search Console Links report and register Bing Webmaster Tools. |
| BL-03 | Low | /blog and the backend article on dheerajp.in do not link to the site | Verify (0.95) | Add a contextual followed link where the project is genuinely relevant. |
| BL-04 | Low | GitHub repo has no description or topics | GitHub API (0.95) | Add a description and relevant topics for discovery. GitHub links are nofollow. |
| BL-05 | Low | http://www redirects in two hops (to https://www, then apex) | curl (0.95) | Optional; hosting platform default. One hop only if configurable. |
