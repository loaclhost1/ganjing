import json,math,re
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
exec(open('an2.py',encoding='utf8').read().split("print('A'")[0])
f,ax=plt.subplots(figsize=(17,15))
for e in d:
    t=e.get('tags',{})
    if e['type']!='way':
        if t.get('name') and any('a'<=c.lower()<='z' for c in t['name']):
            x,z=P(e);
            if -750<x<60 and -680<z<60:ax.plot(x,z,'r.');ax.text(x,z,t['name'][:18],fontsize=6)
        continue
    g=[P(q) for q in e['geometry']];X,Z=zip(*g)
    if 'building' in t:
        ax.fill(X,Z,color='tan',ec='k',lw=.5)
        if -750<X[0]<60 and -680<Z[0]<60:ax.text(sum(X)/len(X),sum(Z)/len(Z),str(e['id'])[-3:],fontsize=6,color='b')
    elif 'highway' in t:ax.plot(X,Z,'k-' if t['highway'] in('primary','secondary') else 'g-',lw=1.5 if t['highway']=='primary' else .6)
ax.set_xlim(-750,60);ax.set_ylim(60,-680);ax.set_aspect('equal');plt.tight_layout();plt.savefig('map.png',dpi=85)
