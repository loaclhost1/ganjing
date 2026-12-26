# assets.glb -> game/assets.json, with byte normals (KHR_mesh_quantization) and unused texture coordinates dropped
import base64,json,struct,re,os,numpy as np
b=open('assets.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
UV={'wall','trim','stone','step','shade','cream','plate'};out=bytearray();views=[];acc=[]
def arr(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);T={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    return a,np.frombuffer(B,T,a['count']*k,o).reshape(a['count'],k)
def add(d,a,target,stride=None):
    while len(out)%4:out.append(0)
    v=dict(buffer=0,byteOffset=len(out),byteLength=len(d),target=target)
    if stride:v['byteStride']=stride
    out.extend(d);views.append(v);a=dict(a);a['bufferView']=len(views)-1;a.pop('byteOffset',None);acc.append(a);return len(acc)-1
for m in J['meshes']:
    for p in m['primitives']:
        name=J['materials'][p['material']]['name'];A={}
        a,x=arr(p['attributes']['POSITION']);A['POSITION']=add(x.astype('<f4').tobytes(),a,34962)
        a,x=arr(p['attributes']['NORMAL']);q=np.zeros((len(x),4),'i1');q[:,:3]=np.round(np.clip(x,-1,1)*127);A['NORMAL']=add(q.tobytes(),dict(componentType=5120,normalized=True,count=len(x),type='VEC3'),34962,4)
        if name in UV:a,x=arr(p['attributes']['TEXCOORD_0']);A['TEXCOORD_0']=add(x.astype('<f4').tobytes(),a,34962)
        a,x=arr(p['indices']);p['indices']=add(x.tobytes(),a,34963);p['attributes']=A
while len(out)%4:out.append(0)
J['accessors']=acc;J['bufferViews']=views;J['buffers']=[dict(byteLength=len(out))];J['extensionsUsed']=J['extensionsRequired']=['KHR_mesh_quantization']
j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
g=struct.pack('<III',0x46546C67,2,28+len(j)+len(out))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(out),0x4E4942)+bytes(out)
json.dump({"glb":base64.b64encode(g).decode()},open('game/assets.json','w'))
sz=os.path.getsize('game/assets.json');s=open('game/main.js',encoding='utf8').read();s=re.sub(r'n/\d+(\.\d+)?e6\)',f'n/{sz/1e6:.2f}e6)',s,count=1);open('game/main.js','w',encoding='utf8',newline='\n').write(s)
import gzip;print(sz,'gz',len(gzip.compress(open('game/assets.json','rb').read())))
