import json,glob,re
for f in sorted(glob.glob('*.checks.json')):
    d=json.load(open(f,encoding='utf-8')); F=d['facts']; s=f[:-12]
    html=open(s+'.html',encoding='utf-8').read(); h=json.load(open(s+'.headers.json'))
    print('##',s,'run',d['summary']['checks_run'],'robots',F['meta_robots'],'|x',F['x_robots_tag'],'|can',F['canonical'],'|words',F['word_count'],'|bytes',F['html_bytes'],'nodes',F['dom']['nodes'],'|ld',F['jsonld_blocks'],F['jsonld_invalid'],'|og:url',F['open_graph'].get('og:url'),'|og:title',F['open_graph'].get('og:title'),'|cache',h.get('X-Vercel-Cache'),h.get('X-Nextjs-Prerender'))
    for x in d['findings']: print('  ',x['severity'],x['id'],str(x.get('evidence'))[:200])
