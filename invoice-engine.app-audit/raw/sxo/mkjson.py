import json,sys
def f(i,s,t,e,fx,d=False): return dict(id=i,severity=s,title=t,evidence=e,fix=fx,product_change=d)
data={"supplementary":{"sxo":{
"date":"2026-12-23","serp_source":"WebSearch (US-only; positions not verified)","site_in_results":False,"sxo_gap_score":60,"score_scope":"homepage / free invoice generator",
"dimensions":{"page_type":[10,15],"content_depth":[12,15],"ux":[10,15],"schema":[12,15],"media":[6,15],"authority":[4,15],"freshness":[6,10]},
"page_types":[dict(keyword=k,serp_type=t,consensus=c,url=u,verdict=v) for k,t,c,u,v in [
("free invoice generator","Tool","10/10","/","MEDIUM"),
("invoice generator no sign up","Tool","10/10","/free-invoice-generator","ALIGNED"),
("freelance invoice template","Hybrid template page","7/10","/invoice-templates/freelance","ALIGNED"),
("how to create an invoice","Blog/guide","7/9","/how-to-create-an-invoice","ALIGNED"),
("invoice vs receipt","Comparison explainer","9/9","/invoice-vs-receipt","ALIGNED")]],
"findings":[
f("HIGH-1","HIGH","No due date field","Form lacks it; Portant and Wave include due date","Add optional due date",True),
f("HIGH-2","HIGH","No client address field","Bill to has name and email only; our how-to cites GOV.UK requiring customer address","Add optional client address",True),
f("HIGH-3","HIGH","No third-party trust signals; absent from sampled results","No reviews or mentions; Portant shows G2 rating","Earn mentions; target narrower queries; invent nothing"),
f("MEDIUM-1","MEDIUM","Homepage tool about 1.5 screens down","Full-page capture: form starts ~1600px at 1920x1080","Move form into or directly under hero"),
f("MEDIUM-2","MEDIUM","'No watermark' never stated","Recurring in competitor titles; absent from 7 rendered pages","Verify a PDF, then say it"),
f("MEDIUM-3","MEDIUM","Same tool on three pages (overlap risk, unconfirmed)","/, /free-invoice-generator, /pdf-invoice-generator","Keep copy distinct; check Search Console"),
f("MEDIUM-4","MEDIUM","Freelance template formats and variants thin","Excel + sample PDF vs Wave's 5 variants and Word/Docs","Add blank PDF, Word, more examples"),
f("MEDIUM-5","MEDIUM","Invoice vs receipt misses 'bill' and is shallow","767 words vs Sage ~2000+","Add bill and paid-invoice answers, receipt example"),
f("LOW-1","LOW","No Net terms table on how-to","Sampled guides cover terms","Add table"),
f("LOW-2","LOW","No SoftwareApplication schema on generator/template pages","Parsed schema","Add schema"),
f("LOW-3","LOW","No author/date or near-button privacy line on generator pages","Rendered pages","Add"),
f("LOW-4","LOW","Header 'Get started' competes with no-signup","Rendered header","Review CTA")],
"product_decisions":["logo upload","alternative designs","payment processing/status/recurring","structured GST fields","fixed-amount discount"],
"personas":[dict(name=n,url=u,scores=s,total=sum(s)) for n,u,s in [
("Brand-conscious owner","/",[8,10,10,8]),("Generator comparer","/",[20,15,12,19]),("Receipt-or-invoice asker","/invoice-vs-receipt",[18,23,16,14]),
("Freelancer template seeker","/invoice-templates/freelance",[20,21,13,21]),("First-time invoicer","/how-to-create-an-invoice",[21,21,17,20]),("No-signup one-off biller","/free-invoice-generator",[23,21,14,22])]],
"limitations":["US-only WebSearch","SERP features not observable","No volume or position data","PSI quota error","Downloads and signed-in screens not inspected"]}},
"question_signals":{"method":"Question-mining fallback (live Google PAA box hidden in WebSearch)","questions":["What must a freelance invoice include?","What due date and payment terms should I use?","Can an invoice be used as a receipt?","Invoice vs bill vs receipt?","Which generator has logo, due date and no watermark?"]}}
json.dump(data,open(sys.argv[1],'w',encoding='utf-8'),indent=1)
