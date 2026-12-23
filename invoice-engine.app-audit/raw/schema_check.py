import json,glob,re,sys,html
for n in [f"{i:02d}" for i in range(1,15)]+["rendered-home"]:
    p=json.load(open(n+".page.json",encoding="utf-8"))
    d=json.load(open(n+".ld.json",encoding="utf-8"))
    c=p.get("content") or ""
    print("=====",n,p.get("url"),p.get("status_code"),"blocks",d["block_count"],"sandbox",p.get("sandbox"))
    t=re.search(r"<title>(.*?)</title>",c,re.S); h=re.findall(r"<h1[^>]*>(.*?)</h1>",c,re.S)
    can=re.search(r'rel="canonical" href="([^"]*)"',c)
    print("T:",t and html.unescape(t[1]),"| H1:",[re.sub("<.*?>","",x) for x in h],"| C:",can and can[1])
    print("micro/rdfa:",len(re.findall(r"\sitemscope|\stypeof=",re.sub(r"<script.*?</script>","",c,flags=re.S))))
    for b in d["blocks"]:
        print(" ",b["valid"],json.dumps(b.get("data"),ensure_ascii=False))
