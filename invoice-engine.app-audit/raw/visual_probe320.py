from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(chromium_sandbox=True)
    for path in ["","free-invoice-generator","how-to-create-an-invoice","invoice-templates/freelance"]:
        for w in (320,360):
            g=b.new_page(viewport={"width":w,"height":640})
            g.goto("https://invoice-engine.app/"+path,wait_until="load",timeout=90000);g.wait_for_timeout(2000)
            print(path or "home",w,g.evaluate("""()=>{const W=document.documentElement.clientWidth;
const clipped=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement)if(getComputedStyle(p).overflowX!='visible')return true;return false};
return{sw:document.documentElement.scrollWidth,W,off:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>W+1&&!clipped(e)).slice(0,12).map(e=>[e.tagName,String(e.className).slice(0,70),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().right),e.innerText?.slice(0,30)])}}"""))
            g.close()
    b.close()
