from common import *
from playwright.sync_api import sync_playwright
POS={"section_top":"ph.top-0","inside":"ph.top+450","bottom_edge":"ph.bottom-innerHeight*0.5","below":"ph.bottom+100"}
def case(b,path,prof,pos,anchor=True,draft=False,hashload=False):
    p=PROFILES[prof];c=b.new_context(**p["ctx"]);g=c.new_page();g.add_init_script(INIT)
    if draft:
        d=dict(version=1,business=dict(businessName="Test Co",address="",taxInfo=""),invoice=dict(invoiceName="",invoiceNumber="INV-0001",invoiceDate="",customerName="Client",customerEmail="",tax=0,discount=0,note="",currency="USD",items=[dict(name=f"Item {i}",quantity=1,unit="",price=1) for i in range(draft)]))
        g.add_init_script("localStorage.setItem('invoice-engine:try-draft',%s)"%json.dumps(json.dumps(d)))
    held=[];state={"open":False}
    def h(route):
        if state["open"]: route.continue_()
        else: held.append(route)
    g.route("**/_next/static/**/*.js*",h)
    g.goto(BASE+path+("#try-it" if hashload else ""),wait_until="commit")
    g.wait_for_selector("#try-it div[aria-hidden].border-dashed",state="attached");g.wait_for_timeout(2000)
    if not anchor: g.add_style_tag(content="*{overflow-anchor:none!important}");
    if pos:
        g.evaluate("(e)=>{const r=document.querySelector('#try-it div[aria-hidden].border-dashed');const b=r.getBoundingClientRect();const ph={top:document.getElementById('try-it').getBoundingClientRect().top+scrollY,bottom:b.bottom+scrollY};window.scrollTo({top:eval(e),behavior:'instant'})}",POS[pos])
    g.wait_for_timeout(1200)
    ST="()=>{const s=document.getElementById('try-it'),n=s.nextElementSibling;return{y:Math.round(scrollY),secTop:Math.round(s.getBoundingClientRect().top),secH:Math.round(s.getBoundingClientRect().height),nextTop:n&&Math.round(n.getBoundingClientRect().top)}}"
    before=g.evaluate(ST);n0=len(g.evaluate("window.__p.shifts"))
    state["open"]=True
    for r in held: r.continue_()
    g.wait_for_selector("#try-business",state="attached",timeout=30000);g.wait_for_timeout(2000)
    after=g.evaluate(ST);P=g.evaluate("window.__p");sh=P["shifts"][n0:]
    c.close()
    return dict(path=path,profile=prof,pos="hash" if hashload else pos,anchor=anchor,draft=draft,before=before,after=after,cls=cls(sh),shifts=sh)
prof=sys.argv[1];out=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(chromium_sandbox=True)
    def go(*a,**k):
        r=case(b,*a,**k);out.append(r)
        print(r["path"],r["pos"],"anchor" if r["anchor"] else "NOANCHOR","draft=%s"%r["draft"] if r["draft"] else "","cls",r["cls"],r["before"],r["after"],flush=True)
        for s in r["shifts"][:3]:
            for x in s["src"][:3]: print("     ",round(s["v"],3),x["el"][:90],x["from"],"->",x["to"])
        json.dump(out,open(f"{OUT}/tryit_{prof}_{sys.argv[2]}.json","w"),indent=1)
    if sys.argv[2]=="home":
        for pos in POS: go("/",prof,pos)
        for pos in ("inside","bottom_edge","below"): go("/",prof,pos,anchor=False)
        go("/",prof,None,hashload=True)
        go("/",prof,"bottom_edge",draft=5)
    else:
        for path in ("/free-invoice-generator","/invoice-templates/freelance"):
            for pos in ("section_top","bottom_edge","below"): go(path,prof,pos)
    b.close()
