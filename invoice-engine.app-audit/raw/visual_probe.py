import json,sys
from playwright.sync_api import sync_playwright
JS=r"""()=>{
const W=innerWidth,H=innerHeight,vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!='hidden'&&s.display!='none'&&s.opacity!='0'};
const box=e=>{const r=e.getBoundingClientRect();return{w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y+scrollY)}};
const name=e=>(e.getAttribute('aria-label')||e.innerText||e.placeholder||e.name||e.type||e.tagName).trim().slice(0,40);
const t=[...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button]')].filter(vis);
const tg=t.map(e=>({tag:e.tagName,n:name(e),inline:getComputedStyle(e).display=='inline'&&!!e.closest('p,li'),fs:parseFloat(getComputedStyle(e).fontSize),...box(e)}));
// WCAG 2.5.8 spacing exception: 24px circle on undersized target must not hit another target
const under=tg.filter(a=>(a.w<24||a.h<24)&&!a.inline).map(a=>{const cx=a.x+a.w/2,cy=a.y+a.h/2;const hit=tg.filter(b=>b!==a).some(b=>{const dx=Math.max(b.x-cx,0,cx-b.x-b.w),dy=Math.max(b.y-cy,0,cy-b.y-b.h);if(Math.hypot(dx,dy)<12)return true;return (b.w<24||b.h<24)&&Math.hypot(cx-b.x-b.w/2,cy-b.y-b.h/2)<24});return{...a,fails:hit}});
const txt={};let tot=0;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const s=n.textContent.trim(),p=n.parentElement;if(!s||!vis(p)||p.closest('script,style,noscript,option'))continue;const f=parseFloat(getComputedStyle(p).fontSize);txt[f]=(txt[f]||0)+s.length;tot+=s.length}
const over=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&e.getBoundingClientRect().right>W+1).slice(0,8).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,80),...box(e)}));
return{W,H,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,meta:document.querySelector('meta[name=viewport]')?.content,
h1:[...document.querySelectorAll('h1')].map(e=>({t:e.innerText,...box(e),fs:getComputedStyle(e).fontSize})),
atf:tg.filter(a=>a.y<H&&a.y+a.h>0),targets:tg.length,under,lt44:tg.filter(a=>!a.inline&&(a.w<44||a.h<44)).length,
smallInputs:tg.filter(a=>/INPUT|SELECT|TEXTAREA/.test(a.tag)&&a.fs<16).length,inputs:tg.filter(a=>/INPUT|SELECT|TEXTAREA/.test(a.tag)).length,
fontPct:Object.fromEntries(Object.entries(txt).sort((a,b)=>a[0]-b[0]).map(([k,v])=>[k,Math.round(v/tot*100)])),over,
imgs:[...document.images].map(i=>({src:i.currentSrc||i.src,alt:i.getAttribute('alt'),nw:i.naturalWidth,nh:i.naturalHeight,ok:i.complete&&i.naturalWidth>0,attrW:i.getAttribute('width'),attrH:i.getAttribute('height'),lazy:i.loading,srcset:!!i.srcset,...box(i)})),
svg:[...document.querySelectorAll('svg')].filter(vis).map(s=>({hidden:!!s.closest('[aria-hidden=true]'),label:s.getAttribute('aria-label')||s.querySelector('title')?.textContent||null,w:box(s).w})),
bg:[...document.querySelectorAll('body *')].map(e=>getComputedStyle(e).backgroundImage).filter(b=>b.includes('url(')),
icons:[...document.querySelectorAll('link[rel*=icon],meta[property="og:image"],meta[name="twitter:image"]')].map(e=>({k:e.rel||e.getAttribute('property')||e.name,u:e.href||e.content,alt:document.querySelector('meta[property="og:image:alt"]')?.content||null}))}}"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch(chromium_sandbox=True)
    for path in ["","free-invoice-generator","how-to-create-an-invoice","invoice-templates/freelance"]:
        for v,(w,h) in dict(desktop=(1920,1080),laptop=(1366,768),tablet=(768,1024),mobile=(375,812),small=(320,640)).items():
            m=v in("mobile","small","tablet")
            c=b.new_context(viewport={"width":w,"height":h},is_mobile=m,has_touch=m)
            g=c.new_page();errs=[]
            g.on("console",lambda x:errs.append(x.text[:200]) if x.type=="error" else None)
            g.goto("https://invoice-engine.app/"+path,wait_until="load",timeout=90000);g.wait_for_timeout(2500)
            d=g.evaluate(JS);d["errors"]=errs
            key=(path or "home").replace("/","-")
            res[f"{key}|{v}"]=d
            if v=="mobile":
                g.screenshot(path=f"{sys.argv[1]}/{key}_mobile_full.png",full_page=True)
            c.close()
    og={}
    r=b.new_context().request
    for u in {i["u"] for d in res.values() for i in d["icons"]}|{i["src"] for d in res.values() for i in d["imgs"]}:
        x=r.get(u);og[u]=dict(status=x.status,type=x.headers.get("content-type"),bytes=len(x.body()))
    res["assets"]=og
    b.close()
json.dump(res,open(sys.argv[2],"w"),indent=1)
