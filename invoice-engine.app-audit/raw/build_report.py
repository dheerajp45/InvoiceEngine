import json
L=lambda n: json.load(open(f'findings/{n}.json',encoding='utf8'))
cl,geo,bl=L('cluster'),L('geo'),L('backlinks')
C,O='Codebase/CMS','Off-Site Accounts'
def F(t,s,d,r,e,v,su=C): return dict(title=t,severity=s,description=d,recommendation=r,effort=e,surface=su,verify_check=v)
cats=[
("Technical SEO",87,22,"Crawling and indexing are clean; the header breaks on narrow phones",
 ["25 pages crawled with no broken links or orphaned pages","Sitemap, canonicals, redirects and 404s are correct","Private pages are blocked or redirect to sign-in"],
 [F("Page scrolls sideways on phones narrower than 369px","High","At 360px wide the live page measures 369px because the header buttons cannot shrink. Seen on all four pages tested; rechecked by hand on the homepage. At 375px it fits.","In src/components/landing/landing-nav.tsx, reduce the button padding and hide the arrow below about 380px.","Low","At 320px and 360px, document scrollWidth equals the viewport width."),
  F("Invoice form is missing from the server HTML","Medium","The live homepage HTML contains 0 form fields; the form appears only after JavaScript runs. Headings, copy, links and structured data are present from the start.","Server-render the form with default values, then load the saved draft. This is the same fix as the layout shift.","Medium","curl the page and count input, select and textarea tags: it should be above 0."),
  F("No IndexNow","Low","Bing and other IndexNow engines are not told about changes. Google does not use it.","Add a key file and submit changed URLs after a deploy.","Low","Bing Webmaster Tools shows submitted URLs."),
  F("No Content-Security-Policy header; HSTS covers only the main host","Low","Header absent on the homepage; HSTS has no includeSubDomains.","Start with a report-only policy. Extend HSTS only once every subdomain is known to use HTTPS.","Medium","Inspect the response headers.")]),
("Content Quality",80,23,"Clear and honest, but two claims overreach and there is no private contact",
 ["Worked examples add up correctly","Product limits are stated plainly","Titles and descriptions are unique"],
 [F("No email or private contact route","Medium","/contact offers LinkedIn, GitHub and a personal site, and /privacy sends data requests there.","Publish a support address once the owner chooses one.","Low","/contact shows a working address."),
  F("Two homepage phrases overclaim","Medium","'Who uses Invoice Engine' implies known users. 'Formatted the way your client reads them' is inaccurate: the format follows the currency or the business setting.","Use the wording in fixes/05-copy-and-offsite.md.","Low","The old phrases are gone from the live page."),
  F("No due date or client address on invoices","Medium","Neither field exists in the database model or form. The how-to guide says some invoices need the client's address and tells readers to put the due date in the note. Competing generators offer a due date.","Product decision: add both as optional fields in the form, preview, PDF and share page.","High","Both fields appear on a downloaded PDF."),
  F("'No watermark' is never mentioned","Medium","Several competitors advertise it. The PDF code adds no watermark or branding.","Add it to the generator page FAQ and intro.","Low","The phrase is on /free-invoice-generator."),
  F("Small copy inconsistencies","Low","'History of what was sent' suggests tracking; the FAQ uses INV-2026-001 while the app uses four digits; the same worked example appears on two pages; template pages have no byline.","See fixes/05-copy-and-offsite.md.","Low","Re-read the pages after the edit.")]),
("On-Page SEO",87,20,"Strong basics; the homepage hides its tool and some links",
 ["One main heading per page","Descriptive URLs","Good titles"],
 [F("Homepage form starts about 1.5 screens down","Medium","All 10 sampled results for 'free invoice generator' were tool pages. The hero panel only looks like a form.","Move the form directly under a shorter hero.","Medium","The first form field is visible sooner; try-it use rises."),
  F("Homepage body does not link to templates or the PDF generator","Medium","They are reachable from the homepage only through the footer.","Add one contextual link to each.","Low","Links appear inside the main content."),
  F("Sample invoice labels are marked as page headings","Medium","'From', 'Bill to' and 'Note' are H2/H3 headings on the guide and three template pages.","Render them as normal text.","Low","The heading outline has only real sections."),
  F("Three pages share similar intent","Low","/, /free-invoice-generator and /pdf-invoice-generator embed the same form. Overlap is not confirmed.","Keep them distinct and check Search Console before merging anything.","Low","Search Console shows different queries for each page."),
  F("Slightly long titles and descriptions","Low","Titles of 66, 62 and 61 characters; one 166-character description.","Apply fixes/04-titles-and-descriptions.csv for the descriptions.","Low","Description is under 160 characters.")]),
("Schema / Structured Data",88,10,"Valid everywhere; only small additions possible",
 ["All blocks parse and match visible text","No invented ratings"],
 [F("Article author is not linked to the creator entity","Low","The three guides describe the author without the shared @id.","Add the #creator @id in buildArticleJsonLd.","Low","The validator shows one Person entity."),
  F("Breadcrumbs are partial","Low","Markup exists only on three template pages, with no visible trail.","Add a visible trail and matching markup.","Low","The trail is visible on each page."),
  F("FAQ markup on 9 pages","Info","Google retired FAQ rich results on 7 May 2026. The markup does no harm.","No action.","Low","Not applicable.")]),
("Performance (CWV)",74,10,"Fast on desktop; the form pushes the page around if it loads late",
 ["Desktop main content appears in about 0.4 to 0.5 seconds (lab)","No layout shift on a normal load from the top","Small pages: 246 to 314 KB"],
 [F("Page jumps when the form replaces its placeholder","High","The placeholder is 896px on mobile and 704px on desktop; the form is about 2,486px and 1,263px. Reloading while scrolled below it gave a lab CLS of 1.0 on mobile and 0.28 to 0.39 on desktop (good is 0.1 or less). A normal load at the top gave 0.","Server-render the form in src/components/landing/try-it-section.tsx. A taller placeholder is a fragile stopgap.","Medium","Reload while scrolled below the form: CLS is under 0.1."),
  F("Phones are busy while the page starts","Medium","Lab blocking time of 453 to 1,154 ms on a throttled mobile profile. This is not INP.","Profile the long task before changing anything.","Medium","Median mobile blocking time falls."),
  F("Mobile main content is near the 2.5 second line","Low","Lab LCP of 2,652 ms on the homepage and 2,608 ms on the freelance template.","Confirm with real-user data first.","Medium","Field LCP at the 75th percentile is 2.5 s or less."),
  F("Prefetching adds requests","Low","Scrolling takes the homepage from 26 to 68 requests.","Turn off prefetch for footer links.","Low","Fewer requests after a full scroll.")]),
("AI Search Readiness",64,10,"Easy for AI tools to read, but few outside sources mention it",
 ["AI search crawlers are allowed","The homepage form is fully labelled for AI agents","llms.txt matches the site"],
 [F("Not found for non-brand searches","High","Absent from four non-brand test searches; present for two brand searches (US-only web search, not live assistants). Normal for a new site.","Aim at narrower topics such as invoicing by weight or in a foreign currency.","High","Repeat the six searches on 2027-01-22."),
  F("No independent mentions found","High","The four confirmed linking pages are on two sites the creator controls.","List it in relevant directories and share it openly as the creator. Never buy links or invent reviews.","High","A link appears from a site the creator does not control.",O),
  F("No product screenshots or video","Medium","No content images were found on the crawled pages.","Add real screenshots of the form and a finished PDF.","Low","Images with alt text are live."),
  F("The name is easily confused","Medium","EInvoice Engine and several code projects share similar names.","Use 'Invoice Engine (invoice-engine.app)' consistently.","Low","Brand search shows the site higher.",O),
  F("GitHub repository has no description or topics","Low","Seen on the public repository page.","Use the text in fixes/05-copy-and-offsite.md.","Low","The description shows on GitHub.",O)]),
("Images",90,5,"The few images are correct",
 ["Logo is tiny and sized correctly","Icons and social image load"],
 [F("Social image is larger than needed","Low","233 KB PNG at 1197x630.","Export at 1200x630 and compress.","Low","File is smaller and still sharp.")]),
]
score=round(sum(s*w for _,s,w,*_ in cats)/100)
assert sum(c[2] for c in cats)==100
kw=[]
for k in cl['keyword_opportunities']:
    k=dict(k); chk=k.pop('serp_checked'); nw=k.pop('target_is_new'); f=k['serp_features']; k['serp_features']=[f] if isinstance(f,str) else f
    new=nw
    ABS={'free invoice generator','free invoice generator no sign up','freelance invoice template','how to create an invoice','invoice vs receipt'}
    k['current_ranking']='Site appeared (WebSearch)' if k['cluster']=='Brand' else 'Not in sampled results (WebSearch)' if k['keyword'] in ABS else 'Searched; site presence not recorded' if chk else 'Not checked'
    if new: k['recommended_action']='New page: '+k['recommended_action']
    for x in('est_difficulty','opportunity','intent'): k[x]=k[x].capitalize()
    kw.append(k)
qs=[]
for q in cl['paa_and_questions']:
    q=dict(q); q.pop('data_source'); a=q['answered_on_site']; q['answered_on_site']=a=='yes'; q['answer_note']=a; q['intent']=q['intent'].capitalize(); qs.append(q)
P={'P1':'High','P2':'Medium','P3':'Low'}
gaps=[{**g,'priority':P[g['priority']],'effort':g['effort'].capitalize()} for g in cl['content_gaps']]
cc=cl['competitor_comparison']
dims=[dict(dimension=d['dimension'],your_site=d['target'],competitors='; '.join(f'{c}: {d[c]}' for c in cc['competitors']),winner={'Schema':'Not compared','Pricing clarity':'Even','Tools and assets':'Mixed'}.get(d['dimension'],'Competitors')) for d in cc['dimensions']]
lim=["No Search Console, Analytics, CrUX, Bing, Matomo or DataForSEO access: traffic, positions, search volumes and real-user speed are not measured.","Web searches were US-only and do not show verified Google positions or AI Overviews.","Speed figures are lab results from one machine. PageSpeed Insights was rate-limited.","The Lighthouse agent score was not measured.","LinkedIn blocks automated reading. invoice-engine.com did not respond, so it could not be compared.","Backlink data is too thin for a score; absence from Common Crawl does not prove there are no links.","Google's Rich Results Test was not run."]
quick=["Fix the header on narrow phones","Correct the two overclaiming homepage phrases","Say 'no watermark' on the generator page","Add homepage links to templates and the PDF generator","Add a GitHub description and topics"]
strat=["Server-render the invoice form","Decide on due date and client address fields","Add real product screenshots","Publish pages on invoicing by weight, in a foreign currency and without tax registration","Earn independent mentions"]
top=["Page scrolls sideways on phones narrower than 369px","Page jumps when the invoice form loads late","No independent sites mention the product yet"]
av=geo['assistant_visibility']
data=dict(
 meta=dict(domain="invoice-engine.app",url="https://invoice-engine.app/",audit_date="2026-12-23",pages_crawled=25,sitemap_urls=14,data_sources=["Site crawl","Rendered Chromium pages","WebSearch","Common Crawl","Source code"],unavailable=["GSC","GA4","CrUX","PageSpeed Insights","Bing Webmaster Tools","DataForSEO"]),
 summary=dict(health_score=score,business_type="Free web app (SaaS-like)",top_findings=top,quick_wins=quick),
 categories=[dict(name=n,score=s,weight=w,what_works=ww,findings=f) for n,s,w,_,ww,f in cats],
 keyword_opportunities=dict(data_source="WebSearch (zero-paid-tool fallback)",note="Search volume and positions are unmeasured.",items=kw),
 paa_and_questions=dict(data_source="Question-mining fallback (live Google PAA box hidden in WebSearch)",items=qs),
 competitor_comparison=dict(selection_method=cc['selection_method'],competitors=cc['competitors'],dimensions=dims),
 content_gaps=gaps,
 ai_readiness=dict(summary=cats[5][3],score=64,citability_score=72,agentic_fraction="Not measured",llms_txt="Present",crawlers=geo['ai_crawlers']),
 assistant_visibility=av,offsite_entity=geo['offsite_entity'],
 fix_kit=dict(fixes_dir="fixes/",unconfirmed_facts=["TO CONFIRM: support or privacy email","TO CONFIRM: product's own profiles","TO CONFIRM: founding date, legal name and address","TO CONFIRM: genuine reviews"],files=[
  dict(filename=a,type=t,title=ti,target=ta,impact=i,effort="Low",ready_to_paste=False) for a,t,ti,ta,i in [("01-organization-schema.jsonld","jsonld","Organization, WebSite and Person JSON-LD","lib/seo.ts","Low"),("02-software-schema.jsonld","jsonld","Web application JSON-LD","lib/seo.ts","Low"),("04-titles-and-descriptions.csv","csv","Two template descriptions","Template page metadata","Low"),("05-copy-and-offsite.md","md","Copy and profile text","Pages and GitHub","Medium")]]),
 supplementary=dict(backlinks=bl['supplementary'],sxo=dict(score=60,page="/",query="free invoice generator"),visual_mobile=dict(overflow_below_px=369)),
 limitations=lim,recheck=dict(target_date="2027-01-22",checks=["Repeat the six searches","Check Search Console queries per page","Recheck layout shift and narrow phones"]),
 action_plan=dict(phases=[dict(name="Quick wins (days 1-7)",items=quick),dict(name="Strategic investments (weeks 2-8)",items=strat)]),
 artifacts=dict(findings_dir="findings/",screenshots_dir="screenshots/",fixes_dir="fixes/"))
json.dump(data,open('audit-data.json','w',encoding='utf8'),indent=1,ensure_ascii=False)
def T(h,rows):
    c=lambda x:str(x).replace('|','/').replace('\n',' ')
    return '\n'.join(['| '+' | '.join(h)+' |','|'+'---|'*len(h)]+['| '+' | '.join(map(c,r))+' |' for r in rows])+'\n'
R=f"""# SEO audit: invoice-engine.app

23 December 2026

## Verdict: {score}/100

The site is healthy: search engines can reach, read and index every public page, and nothing critical was found. The biggest lever is the invoice form: rendering it on the server fixes both the page jump and the empty space that simpler crawlers see. Beyond that, growth depends on independent sites mentioning the product.

Main blockers:

1. {top[0]}.
2. {top[1]}.
3. {top[2]}.

## What was and wasn't measured

25 pages crawled, 14 sitemap pages reviewed, business type: free web app.

"""+'\n'.join('- '+l for l in lim)+"""

## Score breakdown

Category scores are judgments based on the checks, not Google metrics.

"""+T(['Category','Weight','Score','Points','Takeaway'],[(n,w,s,f'{s*w/100:.1f}',k) for n,s,w,k,*_ in cats])+"""
The Technical score was lowered from the specialist's 90 to 87 to account for the header problem. On-Page uses the lower of two specialist scores (87 and 93).

## Keyword opportunities

Volumes and positions are not measured. Difficulty and opportunity are estimates from the search results.

"""+T(['Keyword','Intent','Difficulty','Opportunity','Seen in search','Page'],[(k['keyword'],k['intent'],k['est_difficulty'],k['opportunity'],k['current_ranking'],k['target_url'].replace('https://invoice-engine.app','')+(' (new page)' if k['recommended_action'].startswith('New page') else '')) for k in kw])+"""
### Questions people may ask

These are inferred; Google's own question box was not visible.

"""+T(['Question','Answered on the site?'],[(q['question'],q['answer_note'][0].upper()+q['answer_note'][1:]) for q in qs])+"""
## Competitors

Competitor details come from their own pages and were not tested.

"""+T(['Area','Invoice Engine','Competitors'],[(d['dimension'],d['your_site'],d['competitors']) for d in dims])+"""
### Content gaps

"""+T(['Topic','Priority','Effort','Why'],[(g['topic'],g['priority'],g['effort'],g['why_it_matters']) for g in gaps])+f"""
## AI search

AI search score: 64/100. Search, training and user-triggered AI bots can all read the public pages. A local check of how usable the homepage is for AI agents scored 100/100; this is not a Lighthouse score.

### Search & Entity Grounding Check (WebSearch Proxy)

Tested 2026-12-23. These are web searches, not live assistant answers.

"""+T(['Search','Type','Appeared?'],[(q['query'],q['query_type'],'Yes' if q['appeared'] else 'No') for q in av['queries']])+"""
### Profiles

"""+T(['Platform','Links to the site?','Notes'],[('dheerajp.in','Yes','Consistent'),('GitHub profile','Yes','Consistent'),('GitHub repository','Yes','No description or topics'),('LinkedIn','Not verified','Blocks automated reading')])+"""
## Ready-to-use fixes

- Homepage bullet: "150+ currencies, each written the way it is read where the currency is used"
- Homepage heading: "Who it is for"
- Generator FAQ: "Is there a watermark on the PDF? No. The PDF contains only your invoice details, with no Invoice Engine logo or watermark."

The rest is in [fixes](fixes/README.md).

## Findings by category
"""
for n,s,w,_,ww,fs in cats:
    R+=f"\n### {n}: {s}/100\n\n**Working well:** {'; '.join(ww)}.\n\n"+T(['Severity','Finding','Evidence','Fix'],[(f['severity'],f['title'],f['description'],f['recommendation']) for f in fs])
R+="""
### Extra checks

- **Backlinks:** not enough data for a score. Four linking pages were confirmed, all on sites the creator controls.
- **Search intent:** the homepage scored 60/100 for "free invoice generator", mainly because the form is low on the page and there is no outside proof. The other four pages checked match what searchers want.
- **Mobile:** form text is under 16px, so iPhones are likely to zoom in when a field is tapped (not tested on a device). The comparison table on the generator page hides a column on phones.
- **Product decision:** all three competitors compared offer logo upload. Invoice Engine does not, so the site should not claim or target it.

Full detail is in the `findings` folder.
"""
open('FULL-AUDIT-REPORT.md','w',encoding='utf8').write(R)
allf={f['title']:f for c in cats for f in c[5]}
def A(rows): return T(['#','Task','Priority','Where','Effort','Depends on','How to check','Early sign it worked'],[(i+1,)+r for i,r in enumerate(rows)])
Q=[("Fix the header below 380px","High",C,"Low","None","No sideways scrolling at 320px and 360px","Fewer early exits on small phones"),
("Correct the two homepage phrases","Medium",C,"Low","None","New wording is live","None measurable; this is about accuracy"),
("Add 'no watermark' to the generator page","Medium",C,"Low","None","Phrase is on the page","Impressions for 'no watermark' searches"),
("Link templates and the PDF generator from the homepage body","Medium",C,"Low","None","Links are in the main content","More visits to those pages"),
("Turn sample invoice labels into normal text","Medium",C,"Low","None","Heading outline shows only real sections","None measurable"),
("Use 16px text in form fields on phones","Medium",C,"Low","None","No zoom when tapping a field on an iPhone","More completed forms on iPhone"),
("Publish a support email","Medium",C,"Low","Owner chooses the address","Address works","Messages arrive"),
("Update two descriptions and small copy errors","Low",C,"Low","None","Description under 160 characters","Click rate in Search Console"),
("Add GitHub description and topics","Low",O,"Low","None","Visible on GitHub","Clearer brand search results")]
S=[("Server-render the invoice form","High",C,"Medium","None; also fixes the missing HTML","CLS under 0.1 after reloading while scrolled down; form fields in raw HTML","Good CLS in Search Console once there is enough data"),
("Move the form higher on the homepage","Medium",C,"Medium","Server-rendered form","First field is visible sooner","More PDF downloads"),
("Add optional due date and client address","Medium",C,"High","Owner's product decision","Both show on the PDF and share page","People fill them in"),
("Add real product screenshots","Medium",C,"Low","Best after form changes","Images with alt text are live","Image search impressions"),
("Create a page on invoicing by weight or wholesale","High",C,"Medium","None","Page is indexed","Impressions for per-kg and wholesale searches"),
("Create guides on foreign currency and invoicing without tax registration","High",C,"Medium","Check official sources first","Pages are indexed","Impressions for those questions"),
("Earn independent mentions","High",O,"High","Screenshots help","A link from a site you don't control","Referral visits"),
("Profile slow mobile startup","Medium",C,"Medium","After the form change","Lower median blocking time","Good INP once field data exists")]
open('ACTION-PLAN.md','w',encoding='utf8').write(f"""# Action plan: invoice-engine.app

Current score: {score}/100. Nothing here has been applied yet.

## Quick wins (days 1 to 7)

{A(Q)}
## Strategic investments (weeks 2 to 8)

{A(S)}
## Recheck on 22 January 2027

Repeat these searches:

"""+'\n'.join('- '+q['query'] for q in av['queries'])+"""

Then check:

- Search Console: which searches show each page, and whether the three generator pages overlap
- Rich Results Test on the homepage and one guide
- Response headers and redirects
- Narrow phones and the page jump

**Success looks like:** no sideways scrolling, CLS under 0.1, at least one non-brand search showing the site, and at least one independent link. If the new pages get no impressions, revisit the topics before writing more.
""")
print(score)
