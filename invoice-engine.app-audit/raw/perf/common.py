import os, sys, json, time
BASE="https://invoice-engine.app"
OUT=os.path.dirname(os.path.abspath(__file__))
PROFILES={
 "mobile":dict(ctx=dict(viewport={"width":390,"height":844},device_scale_factor=3,is_mobile=True,has_touch=True),
   cpu=4,latency=562.5,down=1474.56,up=675),
 "desktop":dict(ctx=dict(viewport={"width":1350,"height":940},device_scale_factor=1),cpu=1,latency=40,down=10240,up=10240)}
INIT=r"""(()=>{
const P=window.__p={lcp:null,shifts:[],longs:[],fcp:null,ph:null,form:null};
const desc=n=>{if(!n)return null;if(n.nodeType!==1)n=n.parentElement;if(!n)return null;
 const sec=n.closest('section,header,footer,nav,main');
 return n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+'.'+String(n.getAttribute('class')||'').split(' ').slice(0,4).join('.')+' "'+(n.textContent||'').trim().slice(0,40)+'"'+(sec?' in '+sec.tagName.toLowerCase()+(sec.id?'#'+sec.id:''):'')};
const R=r=>[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
new PerformanceObserver(l=>{for(const e of l.getEntries())P.lcp={t:e.startTime,size:e.size,el:desc(e.element),url:e.url}}).observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())P.shifts.push({t:e.startTime,v:e.value,input:e.hadRecentInput,y:Math.round(scrollY),src:(e.sources||[]).map(s=>({el:desc(s.node),from:R(s.previousRect),to:R(s.currentRect)}))})}).observe({type:'layout-shift',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())P.longs.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.name==='first-contentful-paint')P.fcp=e.startTime}).observe({type:'paint',buffered:true});
const check=()=>{const s=document.getElementById('try-it');if(!s)return;
 const ph=s.querySelector('div[aria-hidden].border-dashed');
 if(ph){const h=ph.getBoundingClientRect().height;if(h)P.ph={h,secH:s.getBoundingClientRect().height,top:s.getBoundingClientRect().top+scrollY,t:performance.now()}}
 else if(!P.form){const f=s.querySelector('#try-business');if(f){const g=s.firstElementChild.children[1];P.form={h:g.getBoundingClientRect().height,secH:s.getBoundingClientRect().height,t:performance.now()}}}};
new MutationObserver(check).observe(document,{childList:true,subtree:true});
const raf=()=>{check();if(!P.form)requestAnimationFrame(raf)};requestAnimationFrame(raf);
})();"""
def cls(shifts):
    best=cur=0;first=last=None
    for s in sorted(shifts,key=lambda s:s["t"]):
        if s["input"]: continue
        if first is None or s["t"]-last>1000 or s["t"]-first>5000: cur=0;first=s["t"]
        cur+=s["v"];last=s["t"];best=max(best,cur)
    return round(best,4)
