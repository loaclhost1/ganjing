import json
for f in('purana','univ','path'):
    try:d=json.load(open(f'maps/{f}.json',encoding='utf8'))['elements']
    except Exception as e:print(f,e,open(f'maps/{f}.json').read(300));continue
    print('==',f,len(d))
    for e in d:
        t=e.get('tags',{})
        n=t.get('name:en') or t.get('name')
        if not n:continue
        if e['type']=='node':c=(e['lat'],e['lon']);k=''
        else:
            b=e.get('bounds');c=((b['minlat']+b['maxlat'])/2,(b['minlon']+b['maxlon'])/2);k=(round((b['maxlat']-b['minlat'])*110800),round((b['maxlon']-b['minlon'])*99300))
        kk=[f'{a}={t[a]}' for a in('building','highway','historic','tourism','amenity','natural','leisure','shop','lanes')if a in t]
        if e['type']=='node' and f!='path' and not any(x in t for x in('historic','tourism')) and t.get('amenity')not in('place_of_worship',):continue
        print(e['type'][0],e['id'],n.encode('ascii','ignore').decode()[:44],'%.5f %.5f'%c,k,*kk)
