import json,pathlib
v=json.load(open('raw/backlink-verify.json'));x=json.load(open('raw/backlink-verify-extra.json'))
res=v['data']['results']+x['data']['results']
summary={k:v['data']['summary'][k]+x['data']['summary'][k] for k in v['data']['summary']}
cc={"status":"partial","data":{"domain":"invoice-engine.app","in_crawl":False,"in_rankings":False,"pagerank":None,"pagerank_rank":None,"harmonic_centrality":None,"harmonic_centrality_rank":None,"n_hosts":None},
 "method":"Early-stop streamed lookup in the sorted domain-vertices file (about 4 MiB each). Ranks (2333 MiB) and edges (6326 MiB) not downloaded. in_rankings=false is inferred from absence in vertices.",
 "metadata":{"releases_checked":["cc-main-2026-oct-nov-dec","cc-main-2026-jul-aug-sep"],"confidence":0.5}}
report={"cc_data":cc,"verify_data":{"data":{"summary":summary,"results":res}},
 "parsed_data":{"links":{"external":[{"href":"https://dheerajp.in"}]}},
 "scoring_factors":{"total_factors":7,"factors_with_data":0,"score":None}}
json.dump(report,open('raw/backlink-report_data.json','w'),indent=2)
findings=[
 {"id":"BL-01","severity":"High","title":"Very thin verified link profile: only dheerajp.in and github.com confirmed, both creator-controlled","source":"Verify (0.95); limited to URLs checked","recommendation":"Earn independent editorial links: relevant free-tool and SaaS directories, a launch post, a technical write-up on the dheerajp.in blog. Avoid paid or bulk links."},
 {"id":"BL-02","severity":"Medium","title":"Domain absent from Common Crawl domain graph in the two releases checked","source":"CC (0.50)","recommendation":"Treat authority as unmeasured, not zero. Recheck after new releases; check the Google Search Console Links report and register Bing Webmaster Tools."},
 {"id":"BL-03","severity":"Low","title":"/blog and the backend article on dheerajp.in do not link to the site","source":"Verify (0.95)","recommendation":"Add a contextual followed link where the project is genuinely relevant."},
 {"id":"BL-04","severity":"Low","title":"GitHub repo has no description or topics","source":"GitHub API (0.95)","recommendation":"Add a description and relevant topics for discovery. GitHub links are nofollow."},
 {"id":"BL-05","severity":"Low","title":"http://www redirects in two hops (to https://www, then apex)","source":"curl (0.95)","recommendation":"Optional; hosting platform default. One hop only if configurable."}]
out={"supplementary":{"backlinks":{"tier":0,"health_score":None,"health_score_status":"INSUFFICIENT DATA","confirmed_referring_domains":["dheerajp.in","github.com"],"confirmed_linking_pages":4,"followed_pages":2,"nofollow_pages":2,"common_crawl":cc,"verification":{"summary":summary,"results":res},
 "not_assessed":["total referring domains","domain quality","toxic link ratio","link velocity","geographic relevance","PageRank / harmonic centrality values","anchor distribution (sample too small)"]}},"findings":findings}
json.dump(out,open('findings/backlinks.json','w'),indent=2)
rows="\n".join(f"| {r['source_url']} | {'verified' if r['status']=='verified' else 'no link found'} | {r['anchor_text'] or '-'} | {('nofollow' if 'nofollow' in r['rel_attributes'] else 'followed') if r['status']=='verified' else '-'} |" for r in res)
fr="\n".join(f"| {f['id']} | {f['severity']} | {f['title']} | {f['source']} | {f['recommendation']} |" for f in findings)
pathlib.Path('findings/backlinks.md').write_text(f"""# Backlinks: invoice-engine.app (checked 2026-12-22 UTC)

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
{rows}

The two "no link found" pages are extra pages taken from the sitemap; there is no evidence they ever linked (the crawler labels this link_removed).

- Confirmed referring domains: 2 (dheerajp.in followed; github.com nofollow). This is a floor, not a total.
- Anchors seen are branded or URL form. Sample too small to rate.
- The homepage links back to dheerajp.in (parsed from raw/homepage.html). This is normal creator attribution, not a link scheme.
- Toxicity, velocity, domain quality, geography: Not assessed.

## Findings
| ID | Severity | Finding | Source | Action |
|---|---|---|---|---|
{fr}
""",encoding='utf-8')
