# Action plan: invoice-engine.app

Current score: 82/100. Nothing here has been applied yet.

## Quick wins (days 1 to 7)

| # | Task | Priority | Where | Effort | Depends on | How to check | Early sign it worked |
|---|---|---|---|---|---|---|---|
| 1 | Fix the header below 380px | High | Codebase/CMS | Low | None | No sideways scrolling at 320px and 360px | Fewer early exits on small phones |
| 2 | Correct the two homepage phrases | Medium | Codebase/CMS | Low | None | New wording is live | None measurable; this is about accuracy |
| 3 | Add 'no watermark' to the generator page | Medium | Codebase/CMS | Low | None | Phrase is on the page | Impressions for 'no watermark' searches |
| 4 | Link templates and the PDF generator from the homepage body | Medium | Codebase/CMS | Low | None | Links are in the main content | More visits to those pages |
| 5 | Turn sample invoice labels into normal text | Medium | Codebase/CMS | Low | None | Heading outline shows only real sections | None measurable |
| 6 | Use 16px text in form fields on phones | Medium | Codebase/CMS | Low | None | No zoom when tapping a field on an iPhone | More completed forms on iPhone |
| 7 | Publish a support email | Medium | Codebase/CMS | Low | Owner chooses the address | Address works | Messages arrive |
| 8 | Update two descriptions and small copy errors | Low | Codebase/CMS | Low | None | Description under 160 characters | Click rate in Search Console |
| 9 | Add GitHub description and topics | Low | Off-Site Accounts | Low | None | Visible on GitHub | Clearer brand search results |

## Strategic investments (weeks 2 to 8)

| # | Task | Priority | Where | Effort | Depends on | How to check | Early sign it worked |
|---|---|---|---|---|---|---|---|
| 1 | Server-render the invoice form | High | Codebase/CMS | Medium | None; also fixes the missing HTML | CLS under 0.1 after reloading while scrolled down; form fields in raw HTML | Good CLS in Search Console once there is enough data |
| 2 | Move the form higher on the homepage | Medium | Codebase/CMS | Medium | Server-rendered form | First field is visible sooner | More PDF downloads |
| 3 | Add optional due date and client address | Medium | Codebase/CMS | High | Owner's product decision | Both show on the PDF and share page | People fill them in |
| 4 | Add real product screenshots | Medium | Codebase/CMS | Low | Best after form changes | Images with alt text are live | Image search impressions |
| 5 | Create a page on invoicing by weight or wholesale | High | Codebase/CMS | Medium | None | Page is indexed | Impressions for per-kg and wholesale searches |
| 6 | Create guides on foreign currency and invoicing without tax registration | High | Codebase/CMS | Medium | Check official sources first | Pages are indexed | Impressions for those questions |
| 7 | Earn independent mentions | High | Off-Site Accounts | High | Screenshots help | A link from a site you don't control | Referral visits |
| 8 | Profile slow mobile startup | Medium | Codebase/CMS | Medium | After the form change | Lower median blocking time | Good INP once field data exists |

## Recheck on 22 January 2027

Repeat these searches:

- Invoice Engine
- Invoice Engine invoice-engine.app review Dheeraj Panyam
- free invoice generator no sign up
- best free invoice generator for freelancers
- how to create an invoice and download it as PDF without creating an account
- invoice generator that works with any currency and custom units like hours, kg or days

Then check:

- Search Console: which searches show each page, and whether the three generator pages overlap
- Rich Results Test on the homepage and one guide
- Response headers and redirects
- Narrow phones and the page jump

**Success looks like:** no sideways scrolling, CLS under 0.1, at least one non-brand search showing the site, and at least one independent link. If the new pages get no impressions, revisit the topics before writing more.
