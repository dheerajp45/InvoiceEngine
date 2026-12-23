import json,glob,statistics as st
from common import OUT
rows={}
for f in glob.glob(OUT+"/runs_*.json"):
    for r in json.load(open(f)): rows.setdefault((r["path"],r["profile"]),[]).append(r)
def m(v,d=0): return f"{round(st.median(v),d):g} ({round(min(v),d):g}-{round(max(v),d):g})"
for k,v in sorted(rows.items()):
    b=[sum(x[1] for x in r["bytes_load"].values())/1024 for r in v]; a=[sum(x[1] for x in r["bytes_after_scroll"].values())/1024 for r in v]
    print(k,"\n  ttfb",m([r["nav"]["ttfb"] for r in v]),"fcp",m([r["fcp"] for r in v]),"lcp",m([r["lcp"]["t"] for r in v]),"tbt",m([r["tbt"] for r in v]),"longmax",m([r["long_max"] for r in v]),"cls",m([r["cls_load"] for r in v],4),"clsScroll",m([r["cls_scrolled"] for r in v],4),"dom",v[0]["nav"]["dom"])
    print("  KB",m(b),"req",m([sum(x[0] for x in r["bytes_load"].values()) for r in v]),"KBscroll",m(a),"reqscroll",m([sum(x[0] for x in r["bytes_after_scroll"].values()) for r in v]))
    r=v[1]; print("  lcp el",r["lcp"]["el"],r["lcp"]["size"],r["lcp"]["url"]); print("  types",{t:(c,round(s/1024)) for t,(c,s) in r["bytes_load"].items()})
r=rows[("/","mobile")][1]
for q in sorted(r["requests"],key=lambda q:-(q["bytes"] or 0)): print(round((q["bytes"] or 0)/1024,1),q["type"],q["url"].replace("https://invoice-engine.app",""),q["enc"],q["cc"],q["cache"])
