import json,glob,os,re,sys
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.t='';s.d='';s.h=[];s.links=[];s.cur=None;s.intitle=False;s.ld=False;s.lds=[];s.text=[];s.skip=0;s.zone=[];s.a=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='title' and not s.t: s.intitle=True
        if t=='meta' and a.get('name')=='description': s.d=a.get('content','')
        if t in('h1','h2','h3'): s.cur=[t,'']
        if t in('nav','footer','header','main'): s.zone.append(t)
        if t=='a' and a.get('href'): s.a=[a['href'],'','/'.join(s.zone)]
        if t=='script':
            s.skip+=1
            if a.get('type')=='application/ld+json': s.ld=True; s.lds.append('')
        if t in ('style','svg'): s.skip+=1
        if t in('p','li','h1','h2','h3','tr','div','summary','br','section','dt','dd'): s.text.append('\n')
        if t in('td','th'): s.text.append(' | ')
    def handle_endtag(s,t):
        if t=='title': s.intitle=False
        if s.cur and t==s.cur[0]: s.h.append(tuple(s.cur)); s.cur=None
        if t in('nav','footer','header','main') and t in s.zone: s.zone.remove(t)
        if t=='a' and s.a: s.links.append(s.a); s.a=None
        if t in('script','style','svg'): s.skip-=1; s.ld=False
    def handle_data(s,d):
        if s.ld: s.lds[-1]+=d; return
        if s.intitle: s.t+=d; return
        if s.skip>0: return
        if s.cur: s.cur[1]+=d
        if s.a: s.a[1]+=d
        s.text.append(d)
meta=[]
for f in ['pages/%s.json'%x for x in sys.argv[1:]]:
    n=os.path.basename(f)[:-5]; j=json.load(open(f,encoding='utf-8'))
    html=j.get('content') or j.get('raw_content')
    p=P(); p.feed(html)
    full=re.sub(r'[ \t]+',' ',''.join(p.text)); full=re.sub(r'\n\s*\n+','\n',full)
    open(f'content/{n}.full.txt','w',encoding='utf-8').write(full)
    open(f'content/{n}.txt','w',encoding='utf-8').write(j.get('extracted_text') or '')
    url='https://invoice-engine.app'+('' if n=='home' else '/'+n.replace('__','/'))
    meta.append({'url':url,'title':p.t,'description':p.d})
    json.dump({'title':p.t,'desc':p.d,'headings':p.h,'links':p.links,'ld':p.lds,'pub':j.get('publication_date')},open(f'content/{n}.struct.json','w',encoding='utf-8'),ensure_ascii=False)
json.dump(meta,open('content/metadata.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
