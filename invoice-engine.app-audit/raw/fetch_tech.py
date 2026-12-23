import json,re,sys
slug=sys.argv[1]
raw=open(slug+'.hdr',encoding='latin-1').read().strip().split('\n\n')[-1].splitlines()
h={}
for l in raw[1:]:
    if ':' in l:
        k,v=l.split(':',1); h[k.strip()]=v.strip()
json.dump(h,open(slug+'.headers.json','w'))
