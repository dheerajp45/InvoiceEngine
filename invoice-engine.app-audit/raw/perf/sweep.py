from common import *
from playwright.sync_api import sync_playwright
out=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(chromium_sandbox=True)
    for path in ("/","/free-invoice-generator","/invoice-templates/freelance"):
        for w in (320,360,390,430,640,768,1023,1024,1350,1920):
            row=dict(path=path,w=w)
            for js in (False,True):
                c=b.new_context(viewport={"width":w,"height":900},java_script_enabled=js);g=c.new_page();g.goto(BASE+path,wait_until="load")
                if js: g.wait_for_selector("#try-business",state="attached");g.wait_for_timeout(300)
                row["form" if js else "ph"]=g.evaluate("(()=>{const s=document.getElementById('try-it');return Math.round(s.firstElementChild.children[1].getBoundingClientRect().height)})()")
                c.close()
            out.append(row);print(path,w,row["ph"],row["form"],row["form"]-row["ph"],flush=True)
            json.dump(out,open(OUT+"/sweep.json","w"))
    b.close()
