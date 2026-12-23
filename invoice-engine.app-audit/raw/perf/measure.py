from common import *
from playwright.sync_api import sync_playwright
def run(b,path,prof,i,scroll):
    p=PROFILES[prof];c=b.new_context(**p["ctx"]);g=c.new_page();g.add_init_script(INIT)
    s=c.new_cdp_session(g);s.send("Network.enable")
    s.send("Network.emulateNetworkConditions",dict(offline=False,latency=p["latency"],downloadThroughput=p["down"]*1024/8,uploadThroughput=p["up"]*1024/8))
    s.send("Emulation.setCPUThrottlingRate",{"rate":p["cpu"]})
    reqs={};last=[time.time()]
    def rr(e): reqs.setdefault(e["requestId"],{}).update(url=e["response"]["url"],type=e.get("type"),status=e["response"]["status"],h={k.lower():v for k,v in e["response"]["headers"].items()});last[0]=time.time()
    def lf(e): reqs.setdefault(e["requestId"],{})["bytes"]=e["encodedDataLength"];last[0]=time.time()
    s.on("Network.responseReceived",rr);s.on("Network.loadingFinished",lf)
    def settle():
        t=time.time()
        while time.time()-t<25:
            g.wait_for_timeout(250)
            if time.time()-last[0]>3: break
    g.goto(BASE+path,wait_until="load",timeout=60000);settle()
    nav=g.evaluate("()=>{const n=performance.getEntriesByType('navigation')[0];return{ttfb:n.responseStart,req:n.requestStart,dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd,dom:document.getElementsByTagName('*').length}}")
    P=g.evaluate("window.__p")
    def tally():
        o={}
        for r in reqs.values():
            if "url" not in r or r["url"].startswith("data:"): continue
            k=o.setdefault(r.get("type") or "Other",[0,0]);k[0]+=1;k[1]+=r.get("bytes",0)
        return o
    loadb=tally()
    fcp=P["fcp"] or 0
    tbt=sum(max(0,(st+d-max(st,fcp))-50) for st,d in P["longs"] if st+d>fcp)
    res=dict(path=path,profile=prof,run=i,nav=nav,fcp=fcp,lcp=P["lcp"],tbt=round(tbt),long_max=round(max([d for _,d in P["longs"]],default=0)),cls_load=cls(P["shifts"]),shifts_load=P["shifts"],ph=P["ph"],form=P["form"],bytes_load=loadb)
    if scroll:
        h=p["ctx"]["viewport"]["height"];y=0
        while True:
            g.evaluate(f"window.scrollBy(0,{int(h*.8)})");g.wait_for_timeout(300)
            done=g.evaluate("scrollY+innerHeight>=document.documentElement.scrollHeight-2")
            if done: break
        settle()
        P2=g.evaluate("window.__p");res["cls_scrolled"]=cls(P2["shifts"]);res["shifts_after"]=P2["shifts"][len(P["shifts"]):];res["bytes_after_scroll"]=tally()
    res["requests"]=[dict(url=r.get("url"),type=r.get("type"),status=r.get("status"),bytes=r.get("bytes"),enc=r.get("h",{}).get("content-encoding"),cc=r.get("h",{}).get("cache-control"),cache=r.get("h",{}).get("x-vercel-cache")) for r in reqs.values() if "url" in r]
    c.close();return res
path="/"+sys.argv[1].strip("/") if sys.argv[1]!="home" else "/";name=path.strip("/").replace("/","-") or "home"
out=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(chromium_sandbox=True)
    for prof in sys.argv[2:]:
        for i in (1,2,3):
            r=run(b,path,prof,i,True);out.append(r)
            l=r["lcp"] or {}
            print(prof,i,"ttfb",round(r["nav"]["ttfb"]),"fcp",round(r["fcp"]),"lcp",round(l.get("t",0)),"tbt",r["tbt"],"cls",r["cls_load"],r["cls_scrolled"],"ph",r["ph"] and round(r["ph"]["h"]),"form",r["form"] and round(r["form"]["h"]),"KB",round(sum(v[1] for v in r["bytes_load"].values())/1024),sum(v[0] for v in r["bytes_load"].values()),flush=True)
            json.dump(out,open(f"{OUT}/runs_{name}_{'_'.join(sys.argv[2:])}.json","w"))
    print("chromium",b.version)
    b.close()
