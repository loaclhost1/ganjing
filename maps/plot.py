import json,math
from PIL import Image,ImageDraw
Z={'purana':(26.8720,80.9085,1.35,(1500,1100)),'univ':(26.8605,80.9375,0.95,(1100,1500)),'path':(26.798,81.002,.33,(1700,2000))}
for f,(la,lo,k,sz) in Z.items():
    d=json.load(open(f'maps/{f}.json',encoding='utf8'))['elements'];kx=111320*math.cos(math.radians(la));ky=110800
    P=lambda g:((g['lon']-lo)*kx*k+sz[0]/2,-(g['lat']-la)*ky*k+sz[1]/2)
    im=Image.new('RGB',sz,'#f4efe4');D=ImageDraw.Draw(im)
    for e in d:
        t=e.get('tags',{})
        for gm in ([e['geometry']] if 'geometry' in e else [m['geometry'] for m in e.get('members',[]) if 'geometry' in m]):
            pts=[P(g) for g in gm if g]
            if len(pts)<2:continue
            if 'building' in t or t.get('leisure')=='stadium':D.polygon(pts,fill='#c98f68' if 'name' not in t else '#d0402a',outline='#5a2f18')
            elif t.get('natural')=='water' or 'waterway' in t:D.line(pts,fill='#3a7ad0',width=3)
            elif 'highway' in t:D.line(pts,fill='#222' if t['highway'] in('primary','secondary','tertiary','trunk') else '#999',width=4 if t['highway'] in('primary','secondary','tertiary','trunk') else 2)
            elif 'historic' in t or 'tourism' in t or 'leisure' in t or 'amenity' in t:D.line(pts,fill='#2a8a3a',width=2)
            n=t.get('name:en')or t.get('name')
            if n and 'highway' not in t:D.text((sum(p[0]for p in pts)/len(pts),sum(p[1]for p in pts)/len(pts)),n.encode('ascii','ignore').decode()[:26],fill='#000')
        if e['type']=='node' and e.get('tags',{}).get('name'):
            p=P(e);D.ellipse([p[0]-3,p[1]-3,p[0]+3,p[1]+3],fill='#8020a0');D.text((p[0]+4,p[1]-4),e['tags'].get('name:en',e['tags']['name']).encode('ascii','ignore').decode()[:22],fill='#602080')
    im.save(f'maps/{f}.png')
