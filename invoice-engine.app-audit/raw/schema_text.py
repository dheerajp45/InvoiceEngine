import json,re,html,sys
sys.stdout.reconfigure(encoding="utf-8")
def vis(n):
    c=json.load(open(n+".page.json",encoding="utf-8"))["content"]
    body=re.sub(r"<(script|style)\b.*?</\1>"," ",c,flags=re.S)
    txt=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",body)))
    return c,body,txt
norm=lambda s:re.sub(r"\W","",s).lower()
for i in range(1,15):
    n=f"{i:02d}"; c,body,t=vis(n)
    d=json.load(open(n+".ld.json",encoding="utf-8"))
    for b in d["blocks"]:
        x=b["data"]
        if x.get("@type")=="FAQPage":
            miss=[(q["name"],norm(q["name"]) in norm(t),norm(q["acceptedAnswer"]["text"]) in norm(t)) for q in x["mainEntity"]]
            print(n,"FAQ",len(miss),"q visible",sum(a for _,a,_ in miss),"a visible",sum(a for *_,a in miss))
        if x.get("@type")=="Article": print(n,"headline visible",x["headline"] in t,[m for m in re.findall(r".{40}(?:Updated|Published|Dheeraj).{60}",t)][:3])
    print(n,"breadcrumb nav:",bool(re.search(r'aria-label="[Bb]readcrumb',body)))
for n in ["11","12"]:
    c,body,t=vis(n); print(n,t[:2500]); print(sorted(set(re.findall(r'href="((?:https?:|mailto:)[^"]*)"',body))))
