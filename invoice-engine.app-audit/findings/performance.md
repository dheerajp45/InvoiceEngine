# Performance audit: https://invoice-engine.app/ (2026-12-23)

Score: 74/100. This is an analyst judgement from the lab data below, not a Lighthouse or PSI score.
Deductions: try-it layout shift (largest), mobile main-thread blocking, mobile LCP at about the 2.5 s line on two pages.

## Field data
None. No Google API key; keyless PSI returned "rate limit exceeded" again. CrUX was not queried successfully, so no p75 pass/fail can be stated.

## Lab method
- Managed Playwright Chromium 161, sandbox on, fresh context per run, 3 runs per page and profile, run sequentially, one location, one host.
- Mobile: 390x844, DPR 3, touch, CPU 4x, 562.5 ms added latency, 1474.56 Kbps down, 675 Kbps up (CDP applied throttling).
- Desktop: 1350x940, CPU 1x, 40 ms added latency, 10 Mbps.
- TTFB includes the emulated latency. TBT = sum of (long task - 50 ms) from FCP until 3 s network quiet; it is not INP.
- Host CPU was not benchmarked, so 4x is relative to this machine.

## Results: median (min-max)
Mobile
| Page | TTFB ms | LCP ms (= FCP) | TBT ms | Longest task ms | CLS load+scroll | KB / requests at load | after scroll |
|---|---|---|---|---|---|---|---|
| / | 617 (616-656) | 2652 (2344-2980) | 1154 (476-1243) | 840 (588-1032) | 0 (0-0.0003) | 279 / 26 | 376 / 68 |
| /free-invoice-generator | 626 (619-633) | 2316 (2100-2952) | 484 (459-809) | 460 (405-814) | 0 | 246 (244-308) / 18 (16-35) | 246 (244-358) / 18 (16-67) |
| /how-to-create-an-invoice | 624 (614-680) | 2448 (2260-2712) | 453 (430-620) | 673 (663-901) | 0 | 314 (236-314) / 40 (16-40) | 362 (236-362) / 68 (16-68) |
| /invoice-templates/freelance | 619 (615-638) | 2608 (2568-2644) | 748 (693-856) | 676 (573-695) | 0 | 282 / 27 | 361 / 70 |

Desktop
| Page | TTFB ms | LCP ms | TBT ms | CLS | KB / requests | after scroll |
|---|---|---|---|---|---|---|
| / | 92 (91-116) | 532 (472-584) | 51 (42-76) | 0.0009 | 279 / 26 | 375 (279-375) / 68 (26-68) |
| /free-invoice-generator | 96 (93-137) | 464 (460-480) | 19 (19-44) | 0 | 308 / 35 | 358 / 67 |
| /how-to-create-an-invoice | 92 (92-110) | 400 (392-452) | 0 | 0 | 313 / 40 | 369 / 71 |
| /invoice-templates/freelance | 117 (110-123) | 456 (440-484) | 11 (7-45) | 0 | 282 / 27 | 375 (282-376) / 76 (27-76) |

LCP elements (all text, no image): / h1#hero-heading; the other three pages the intro paragraph p.mt-5.text-lg in main#main-content.

Bytes by type at load, KB (count), mobile:
| Page | Script | Fetch | Font | Document | CSS | Image |
|---|---|---|---|---|---|---|
| / | 202 (13) | 15 (8) | 30 (2) | 18 (1) | 13 (1) | 1 (1) |
| generator | 230 (15) | 33 (16) | 20 (1) | 11 (1) | 13 (1) | 1 (1) |
| how-to | 231 (15) | 36 (21) | 20 (1) | 14 (1) | 13 (1) | 1 (1) |
| freelance | 222 (14) | 16 (9) | 20 (1) | 11 (1) | 13 (1) | 1 (1) |

Delivery is good: Brotli, immutable caching on static assets, Vercel cache HIT, LCP has no image dependency.

## Try-it placeholder: does it shift layout?
Yes, whenever content below the section is on screen at the moment of hydration. No on a normal load at the top of the page.
Source: src/components/landing/try-it-section.tsx lines 177-184.

Height of the swapped block (placeholder vs form, px; same for / and the generator):
| Width | Placeholder | Form | Difference | Freelance template form |
|---|---|---|---|---|
| 320 | 896 | 2506 | +1610 | 2775 |
| 360-390 | 896 | 2486 | +1590 | 2736 |
| 430 | 896 | 2466 | +1570 | 2736 |
| 640 | 896 | 2078 | +1182 | 2336 |
| 768 | 896 | 1911 | +1015 | 2060 |
| 1023 | 896 | 1911 | +1015 | 2041 |
| 1024-1920 | 704 | 1263 | +559 | 1497 |

With a saved 5-item draft, the home form section was 3760 px (mobile) and 2505 px (desktop) against 1218 / 1010 px for the placeholder section.

CLS with scripts held until the visitor was positioned, then released (/ ; generator ; freelance):
| Position | Mobile | Desktop |
|---|---|---|
| Section top at viewport top | 0 ; 0 ; 0 | 0 ; 0 ; 0 |
| Inside placeholder, next section just visible (home only) | 0.09 | 0.159 |
| Placeholder bottom mid-viewport | 0.423 ; 0.371 ; 0.366 | 0.163 ; 0.101 ; 0.141 |
| Just past the placeholder | 1.0 ; 0.989 ; 0.985 | 0.393 ; 0.268 ; 0.378 |
| Load with #try-it (home only) | 0 | 0 |

Reload while scrolled below the section (no scripts held, throttled, browser restores scroll): mobile CLS 1.0 (/ and generator), desktop 0.393 (/) and 0.275 (generator). This is the most realistic trigger.

Plain load at the top at 1920x1080, 2560x1440, 1024x1366: CLS 0 on all three pages.

Shifting elements: the section following #try-it ("What you get, free..." on /), then "Who uses Invoice Engine" and the step row on desktop.

Scroll anchoring did not absorb the shift in Chromium 161, including with real wheel scrolling (scrollY stayed 3300, CLS 1.0), although a synthetic resize test in the same browser did anchor. The reason was not determined.

Exposure: hydration (form present) happened at 3.8-5.0 s mobile and 0.57-0.79 s desktop in these runs, against FCP of 2.1-3.0 s and 0.39-0.58 s. A first-time visitor must scroll 1 to 3 screens in that window.

The scrolled runs in the results tables show CLS 0 because scrolling started after hydration. They do not contradict the above.

## Findings
### PERF-01 High: try-it placeholder is far shorter than the form
Evidence: tables above. CLS "poor" (>0.25) on reload-when-scrolled and fast scroll.
Fix: server-render the form with the default (or template) draft instead of the empty box, then apply the saved localStorage draft, date and currency in an effect after mount. Wrap it in a disabled fieldset until hydrated so early typing is not lost, and keep date and number formatting identical on server and client to avoid hydration mismatches. This also removes the JS-only content issue. A saved draft with extra items would still change height; reserve or cap the items area if that matters.
Stopgap: raise min-height per breakpoint to the measured values (about 2486 px below 640, 2078 at 640, 1911 at 768-1023, 1263 at lg; templates need more). Fragile and width dependent.
Not tested: either fix.

### PERF-02 Medium: mobile main-thread blocking during startup
Evidence: TBT 450-1150 ms medians, single tasks up to about 1 s at 4x CPU; desktop TBT 0-51 ms. The how-to page has no try-it form and still shows 453 ms TBT and a 673 ms task, so much of it is shared framework hydration; home and template pages are higher.
Fix: profile in DevTools to attribute the long task (not done here); keep client components to islands, and hydrate the try-it editor and preview separately (own Suspense boundary, preview deferred). If PERF-01 is fixed by SSR, re-measure, since hydration work changes.

### PERF-03 Low: mobile LCP near the 2.5 s threshold
Evidence: / median 2652 ms (run range 2344-2980 ms), freelance 2608 ms; spread 2.1-3.0 s. LCP equals FCP, so it is bounded by HTML, the 13 KB CSS file and first paint, not by images or hydration.
Fix: consider inlining CSS (Next experimental.inlineCss) and measure; confirm with field data before investing.

### PERF-04 Low: link prefetching adds requests
Evidence: scrolling takes / from 26 to 68 requests and 279 to 376 KB, mostly ?_rsc= fetches for footer and nav links.
Fix: prefetch={false} on footer and low-value links.

## Not measured
Field CWV (CrUX), PSI, Lighthouse performance score, INP or any interaction latency, PDF download cost (@react-pdf import on click), Safari/Firefox/real devices, other regions, warm-cache navigation, /pdf-invoice-generator and other templates, back/forward cache.

Raw data and scripts: raw/perf/
