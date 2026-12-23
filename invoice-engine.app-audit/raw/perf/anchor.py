from common import *
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(chromium_sandbox=True)
    c=b.new_context(**PROFILES["mobile"]["ctx"]);g=c.new_page();g.add_init_script(INIT)
    # sanity: does this headless build scroll-anchor at all?
    g.set_content("<div id=a style='height:100px'></div>"+"<p style='height:200px'>x</p>"*20)
    g.evaluate("scrollTo(0,1000)");g.wait_for_timeout(500)
    g.evaluate("document.getElementById('a').style.height='900px'");g.wait_for_timeout(500)
    print("synthetic resize: scrollY",g.evaluate("scrollY"))
    g.evaluate("scrollTo(0,1000)");g.wait_for_timeout(500)
    g.evaluate("document.getElementById('a').insertAdjacentHTML('afterend','<div style=height:700px></div>')");g.wait_for_timeout(500)
    print("synthetic insert: scrollY",g.evaluate("scrollY"))
    # live page, real wheel scrolling while scripts are held
    held=[];open_=[False]
    g.route("**/_next/static/**/*.js*",lambda r:r.continue_() if open_[0] else held.append(r))
    g.goto(BASE+"/",wait_until="commit");g.wait_for_selector("#try-it",state="attached");g.wait_for_timeout(2000)
    g.mouse.move(200,400)
    for _ in range(40):
        if g.evaluate("document.getElementById('try-it').getBoundingClientRect().bottom")<0: break
        g.mouse.wheel(0,300);g.wait_for_timeout(100)
    g.wait_for_timeout(1500)
    y=g.evaluate("scrollY");n=len(g.evaluate("window.__p.shifts"));open_[0]=True
    for r in held: r.continue_()
    g.wait_for_selector("#try-business",state="attached");g.wait_for_timeout(2000)
    sh=g.evaluate("window.__p.shifts")[n:]
    print("wheel below: y",y,"->",g.evaluate("scrollY"),"cls",cls(sh),[s["input"] for s in sh])
    b.close()
