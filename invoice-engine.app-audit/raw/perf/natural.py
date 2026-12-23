from common import *
from playwright.sync_api import sync_playwright
out=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(chromium_sandbox=True)
    # tall windows: plain load at the top, no interaction
    for path in ("/","/free-invoice-generator","/invoice-templates/freelance"):
        for w,h in ((1920,1080),(2560,1440),(1024,1366)):
            c=b.new_context(viewport={"width":w,"height":h});g=c.new_page();g.add_init_script(INIT);g.goto(BASE+path,wait_until="load");g.wait_for_timeout(2500)
            v=cls(g.evaluate("window.__p.shifts"));out.append(dict(kind="tall",path=path,vp=[w,h],cls=v));print("tall",path,w,h,v,flush=True);c.close()
    # reload while scrolled below the section (browser scroll restoration), nothing held
    for prof in ("mobile","desktop"):
        for path in ("/","/free-invoice-generator"):
            p=PROFILES[prof];c=b.new_context(**p["ctx"]);g=c.new_page();g.add_init_script(INIT)
            g.goto(BASE+path,wait_until="load");g.wait_for_selector("#try-business",state="attached");g.wait_for_timeout(500)
            g.evaluate("scrollTo({top:document.getElementById('try-it').getBoundingClientRect().bottom+scrollY+100,behavior:'instant'})");g.wait_for_timeout(500)
            y=g.evaluate("scrollY")
            s=c.new_cdp_session(g);s.send("Network.enable");s.send("Network.setCacheDisabled",{"cacheDisabled":False})
            s.send("Network.emulateNetworkConditions",dict(offline=False,latency=p["latency"],downloadThroughput=p["down"]*1024/8,uploadThroughput=p["up"]*1024/8));s.send("Emulation.setCPUThrottlingRate",{"rate":p["cpu"]})
            g.reload(wait_until="load");g.wait_for_selector("#try-business",state="attached",timeout=40000);g.wait_for_timeout(2500)
            v=cls(g.evaluate("window.__p.shifts"));r=dict(kind="reload",path=path,profile=prof,y_before=y,y_after=g.evaluate("scrollY"),cls=v);out.append(r);print(r,flush=True);c.close()
    b.close()
json.dump(out,open(OUT+"/natural.json","w"))
