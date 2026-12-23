import json,glob,re,collections
for f in sorted(glob.glob('*.html')):
    if 'download' in f: continue
    h=open(f,encoding='utf-8').read()
    out=[]
    def walk(o,d=0):
        if isinstance(o,dict):
            t=o.get('@type')
            if t: out.append((d,t,sorted(k for k in o if not k.startswith('@')), o))
            for v in o.values(): walk(v,d+1)
        elif isinstance(o,list):
            for v in o: walk(v,d)
    blocks=re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',h,re.S)
    for b in blocks: walk(json.loads(b))
    body=re.sub(r'<(script|style)[^>]*>.*?</\1>',' ',h,flags=re.S)
    import html as H
    norm=lambda s:re.sub(r'\W+','',H.unescape(re.sub(r'<[^>]+>','',s))).lower()
    vis=norm(body)
    print('##',f,'inputs',len(re.findall(r'<input',body)),'selects',len(re.findall(r'<select',body)),'scripts',len(re.findall(r'<script[^>]*src=',h)),'viewport',re.findall(r'<meta name="viewport"[^>]*>',h)[:1],'preload',len(re.findall(r'rel="preload"',h)),'imgs',re.findall(r'<img[^>]*>',h)[:2].__len__())
    for d,t,k,o in out:
        if t in('Question','Answer','ListItem'):
            if t=='Question' and norm(o['name']) not in vis: print('   FAQ question not visible:',o['name'])
            if t=='Answer' and norm(o.get('text',''))[:80] not in vis: print('   FAQ answer not visible:',o.get('text','')[:80])
            continue
        print('  ',d,t,k)
        if t in('Article','SoftwareApplication','Organization','Person','BreadcrumbList'): print('      ',json.dumps(o)[:700])
