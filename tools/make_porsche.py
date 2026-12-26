# Makes the light Porsche for the game from the detailed model.
# Run from the project folder: blender -b --factory-startup -P tools/make_porsche.py -- <porsche911.glb>   -> game/porsche.json
import bpy,sys,json,base64,struct,math,os,numpy as np
from mathutils import Vector
SRC=sys.argv[sys.argv.index('--')+1];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
AX,ZA=1.135,.34;SW=Vector((.262,.33,.862));SA=Vector((.19,0,-.075)).normalized()
B={} # (part, material) -> triangles
for o in list(bpy.data.objects):
    if o.type!='MESH':continue
    me=o.data;me.calc_loop_triangles();M=np.array(o.matrix_world);n=len(me.vertices);v=np.empty(n*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    t=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3);c=v[t].mean(1);k=me.materials[0].name.split('.')[0]
    part=np.zeros(len(t),int)
    if k not in('Paint','Jamb','Glass','Door card'):
        for i,(sx,sy) in enumerate(((1,1),(1,-1),(-1,1),(-1,-1))):
            r=np.hypot(c[:,0]-sx*AX,c[:,2]-ZA);w=(r<.328)&(c[:,1]*sy>(.50 if k in('Tyre','Tyre letter','Brake steel','Fuchs aluminium') else .60));part[w]=i+1
        d=c-np.array(SW);ax=d@np.array(SA);ra=np.linalg.norm(d-ax[:,None]*np.array(SA),axis=1);part[(ra<.215)&(np.abs(ax)<.05)&(part==0)&(c[:,2]<1.12)]=5
    for p in range(6):
        if p in(3,4):continue # the rear wheels reuse the front ones
        q=t[part==p]
        if len(q):B.setdefault((p,k),[]).append(v[q])
KEEP={'Paint':26000,'Black':6000,'Chrome':9000,'Glass':2600,'Leather':3600,'Tyre':1400,'Fuchs aluminium':3400,'Jamb':1000,'Rubber':1500,'Satin black':900,'Amber':700,'Tail':700,'Lamp':500,'Lens':700,'Flute':300,'Bulb':160,'Plate':200,'Piping':500,'Carpet':500,'Door card':700,'Mirror glass':160,'Dial':700,'Needle':80,'Brake steel':300,'Enamel':120,'Headliner':300,'Badge':300,'Belt':150,'Tyre letter':500}
out=bytearray();views=[];acc=[];meshes=[];tot=0
def push(a,ct,ty,target,extra=None,stride=None):
    while len(out)%4:out.append(0)
    v=dict(buffer=0,byteOffset=len(out),byteLength=a.nbytes,target=target)
    if stride:v['byteStride']=stride
    out.extend(a.tobytes());views.append(v);acc.append(dict(bufferView=len(views)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty,**(extra or {})));return len(acc)-1
mats=sorted({k for _,k in B});tri0={}
for (p,k),L in B.items():tri0[k]=tri0.get(k,0)+sum(len(a) for a in L)
prims={}
for (p,k),L in sorted(B.items()):
    a=np.concatenate(L).reshape(-1,3);u,inv=np.unique(np.round(a,5),axis=0,return_inverse=True);f=inv.reshape(-1,3);f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    me=bpy.data.meshes.new('m');me.from_pydata(u.tolist(),[],f.tolist());me.update();ob=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
    ratio=min(1,KEEP.get(k,400)/tri0[k])
    if ratio<1:
        m=ob.modifiers.new('d','DECIMATE');m.ratio=max(ratio,.012);m.use_collapse_triangulate=True
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());m2=bpy.data.meshes.new_from_object(ev);m2.polygons.foreach_set('use_smooth',np.ones(len(m2.polygons),bool));m2.set_sharp_from_angle(angle=math.radians(50 if k in('Paint','Glass') else 38))
    m2.calc_loop_triangles();nt=len(m2.loop_triangles)
    if not nt:continue
    lp=np.empty(nt*3,int);m2.loop_triangles.foreach_get('loops',lp);vi=np.empty(nt*3,int);m2.loop_triangles.foreach_get('vertices',vi);co=np.empty(len(m2.vertices)*3);m2.vertices.foreach_get('co',co);co=co.reshape(-1,3);cn=np.empty(len(m2.loops)*3);m2.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3)
    P=co[vi];N=cn[lp];org=np.array({0:(0,0,.025),1:(AX,0,ZA),2:(AX,0,ZA),5:tuple(SW)}[p]);
    if p==5: # turn the wheel so that its axle is the local z axis of the game
        pass
    P=P-org
    # Blender x forward, y left, z up  ->  game x left, y up, z forward
    P=np.stack([P[:,1],P[:,2],P[:,0]],1);N=np.stack([N[:,1],N[:,2],N[:,0]],1)
    key=np.concatenate([np.round(P*8000).astype(np.int32),np.round(N*60).astype(np.int32)],1);_,ix,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);P=P[ix];N=N[ix];I=iv.reshape(-1).astype(np.uint16 if len(ix)<65536 else np.uint32)
    q=np.zeros((len(P),4),'<i2');q[:,:3]=np.round(P*8000);nn=np.zeros((len(P),4),'i1');nn[:,:3]=np.round(np.clip(N,-1,1)*127)
    A=dict(POSITION=push(q,5122,'VEC3',34962,dict(min=q[:,:3].min(0).tolist(),max=q[:,:3].max(0).tolist()),8),NORMAL=push(nn,5120,'VEC3',34962,dict(normalized=True),4));prims.setdefault(p,[]).append(dict(attributes=A,indices=push(I,5123 if I.dtype==np.uint16 else 5125,'SCALAR',34963),material=mats.index(k)));tot+=nt
nm={0:'body',1:'wheelL',2:'wheelR',5:'steer'};parts=sorted(prims);J=dict(asset=dict(version='2.0'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(parts))))],nodes=[dict(name=nm[p],mesh=i,scale=[1/8000]*3) for i,p in enumerate(parts)],meshes=[dict(name=nm[p],primitives=prims[p]) for p in parts],materials=[dict(name=k) for k in mats],accessors=acc,bufferViews=views)
while len(out)%4:out.append(0)
J['buffers']=[dict(byteLength=len(out))];j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
g=struct.pack('<III',0x46546C67,2,28+len(j)+len(out))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(out),0x4E4942)+bytes(out)
json.dump({'glb':base64.b64encode(g).decode()},open('game/porsche.json','w'));print('PORSCHE tris',tot,'bytes',os.path.getsize('game/porsche.json'));print('before',{k:v for k,v in sorted(tri0.items(),key=lambda a:-a[1])})
