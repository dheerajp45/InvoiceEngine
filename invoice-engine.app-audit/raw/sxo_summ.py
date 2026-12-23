import json,glob,re,html,sys
from html.parser import HTMLParser
class T(HTMLParser):
    def __init__(s): super().__init__(); s.out=[]; s.skip=0; s.inputs=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('script','style','svg'): s.skip+=1
        if t in('input','select','textarea'): s.inputs.append(a.get('aria-label') or a.get('placeholder') or a.get('name') or a.get('id'))
        if t in('h1','h2','h3'): s.out.append('\n## ')
        elif t in('p','li','div','tr','section','button','a','dt','dd','summary'): s.out.append(' | ')
    def handle_endtag(s,t):
        if t in('script','style','svg'): s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.out.append(d)
for f in sorted(glob.glob('*.html')):
    h=open(f,encoding='utf-8').read()
    p=T(); p.feed(h)
    txt=re.sub(r'( \| )+',' | ',''.join(p.out))
    main=re.search(r'<main.*?</main>',h,re.S)
    types=re.findall(r'"@type":\s*"([^"]+)"',h)
    j=json.load(open(f[:-5]+'.parsed.json',encoding='utf-8'))
    print('\n=====',f,'| title:',j.get('title'),'| h1:',j.get('h1'),'| wc:',j.get('word_count'),'| schema:',sorted(set(types)),'| dates:',re.findall(r'"date(?:Published|Modified)":"([^"]+)"',h),'| imgs:',len(re.findall(r'<img',h)),'| tables:',h.count('<table'),'| inputs:',len(p.inputs))
    open(f[:-5]+'.txt','w',encoding='utf-8').write(txt)
