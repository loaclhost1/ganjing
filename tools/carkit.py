# Shared tools for the cars made in Blender: bevelled boxes, rods, turned parts, lettering, and the small file the game reads.
import bpy,bmesh,json,base64,struct,math,os,numpy as np
from mathutils import Vector,Matrix
B={} # (part, material) -> list of (points, normals), three per triangle
def lerp(P,x):
    if P[0][0]>P[-1][0]:P=P[::-1]
    return float(np.interp(x,[p[0] for p in P],[p[1] for p in P]))
def chunk(V,F,M,part='body',angle=38,fix=True):
    me=bpy.data.meshes.new('m');names=sorted(set(M)) if isinstance(M,list) else [M]
    me.from_pydata([tuple(v) for v in V],[],F);
    for i,p in enumerate(me.polygons):p.material_index=names.index(M[i]) if isinstance(M,list) else 0
    if fix:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    keep(me,names,part,angle)
def keep(me,names,part='body',angle=38):
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.set_sharp_from_angle(angle=math.radians(angle));me.calc_loop_triangles();nt=len(me.loop_triangles)
    if not nt:return
    a=np.empty(nt*3,int);me.loop_triangles.foreach_get('loops',a);b=np.empty(nt*3,int);me.loop_triangles.foreach_get('vertices',b);k=np.empty(nt,int);me.loop_triangles.foreach_get('material_index',k)
    co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);cn=np.empty(len(me.loops)*3);me.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3)
    P=co[b].reshape(-1,3,3);N=cn[a].reshape(-1,3,3)
    for i,n in enumerate(names):
        s=k==i
        if s.any():B.setdefault((part,n),[]).append((P[s].reshape(-1,3),N[s].reshape(-1,3)))
def solid(make,M,mat,part='body',bevel=0,seg=2,angle=38):
    bm=bmesh.new();make(bm)
    if bevel:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=seg,affect='EDGES',profile=.6)
    bmesh.ops.transform(bm,matrix=M,verts=bm.verts);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();keep(me,[mat],part,angle)
def box(x,y,z,sx,sy,sz,mat,part='body',bevel=.01,rot=(0,0,0),seg=2,both=False):
    for s in ((1,-1) if both else (1,)):
        R=Matrix.Rotation(rot[2]*s,4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0]*s,4,'X')
        solid(lambda bm:bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Diagonal((sx,sy,sz,1))),Matrix.Translation((x,y*s,z))@R,mat,part,min(bevel,sx*.49,sy*.49,sz*.49),seg)
def ball(x,y,z,r,mat,part='body',sc=(1,1,1),both=False):
    for s in ((1,-1) if both else (1,)):solid(lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=r),Matrix.Translation((x,y*s,z))@Matrix.Diagonal((*sc,1)),mat,part)
def rod(P,r,mat,part='body',n=8,both=False,flat=1):
    for s in ((1,-1) if both else (1,)):
        P2=[Vector((p[0],p[1]*s,p[2])) for p in P];V=[];F=[];D=[(P2[min(i+1,len(P2)-1)]-P2[max(i-1,0)]).normalized() for i in range(len(P2))]
        ref=max((Vector((0,1,0)),Vector((0,0,1)),Vector((1,0,0))),key=lambda q:min(.45,min(d.cross(q).length for d in D))) # one steady direction for the whole rod, so it never twists
        for i,p in enumerate(P2):
            d=D[i];u=d.cross(ref);u=(u if u.length>.05 else d.cross(Vector((.6,.5,.62)))).normalized();w=d.cross(u)
            for j in range(n):
                a=j/n*math.tau;V.append(p+u*math.cos(a)*r+w*math.sin(a)*r*flat)
        for i in range(len(P2)-1):
            for j in range(n):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        F+= [tuple(range(n)),tuple(range((len(P2)-1)*n,len(P2)*n))];chunk(V,F,mat,part,50)
def spin(P,mat,part,n=40,axis='y',c=(0,0,0),angle=35): # turned round the axle; P is (radius, along the axle)
    V=[];F=[];m=len(P)
    for i in range(n):
        a=i/n*math.tau
        for r,y in P:V.append((c[0]+math.sin(a)*r,c[1]+y,c[2]+math.cos(a)*r))
    for i in range(n):
        for j in range(m-1):F.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+j+1,i*m+j+1))
    chunk(V,F,mat,part,angle)
def word(t,size,mat,Mx,ext=.004,part='body',res=2):
    cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.size=size;cu.extrude=ext;cu.align_x='CENTER';cu.align_y='CENTER';cu.resolution_u=res;ob=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.transform(Mx);keep(me,[mat],part,30);bpy.data.objects.remove(ob)
FR=Matrix(((0,0,1,0),(1,0,0,0),(0,1,0,0),(0,0,0,1)));BK=Matrix(((0,0,-1,0),(-1,0,0,0),(0,1,0,0),(0,0,0,1)))
# faces turned to look away from a point inside, for open shells
def shell(V,F,M,part,angle=33,ref=None):
    V=[Vector(v) for v in V];G=[]
    for f in F:
        P=[V[i] for i in f];n=Vector((0,0,0))
        for a in range(1,len(P)-1):n+=(P[a]-P[0]).cross(P[a+1]-P[0])
        c=sum(P,Vector((0,0,0)))/len(P);r=ref(c) if ref else Vector((c.x*.8,0,.7));G.append(tuple(f) if n.dot(c-r)>0 else tuple(f)[::-1])
    names=sorted(set(M)) if isinstance(M,list) else [M];me=bpy.data.meshes.new('m');me.from_pydata([tuple(v) for v in V],[],G)
    for i,p in enumerate(me.polygons):p.material_index=names.index(M[i]) if isinstance(M,list) else 0
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.to_mesh(me);bm.free();keep(me,names,part,angle)
# small whole numbers, one mesh per part; UV gives the texture place of a point for the materials that have a picture
def write(path,UV={}):
    out=bytearray();views=[];acc=[];tot=0
    def push(a,ct,ty,target,extra=None,stride=None):
        while len(out)%4:out.append(0)
        v=dict(buffer=0,byteOffset=len(out),byteLength=a.nbytes,target=target)
        if stride:v['byteStride']=stride
        out.extend(a.tobytes());views.append(v);acc.append(dict(bufferView=len(views)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty,**(extra or {})));return len(acc)-1
    mats=sorted({k for _,k in B});prims={}
    for (p,k),L in sorted(B.items()):
        P=np.concatenate([a for a,_ in L]);N=np.concatenate([b for _,b in L]);P=np.stack([P[:,1],P[:,2],P[:,0]],1);N=np.stack([N[:,1],N[:,2],N[:,0]],1);P=P.copy()
        key=np.concatenate([np.round(P*8000).astype(np.int32),np.round(N*60).astype(np.int32)],1);_,ix,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);P=P[ix];N=N[ix];I=iv.reshape(-1).astype(np.uint16 if len(ix)<65536 else np.uint32)
        q=np.zeros((len(P),4),'<i2');q[:,:3]=np.round(P*8000);nn=np.zeros((len(P),4),'i1');nn[:,:3]=np.round(np.clip(N,-1,1)*127)
        A=dict(POSITION=push(q,5122,'VEC3',34962,dict(min=q[:,:3].min(0).tolist(),max=q[:,:3].max(0).tolist()),8),NORMAL=push(nn,5120,'VEC3',34962,dict(normalized=True),4));A.update(TEXCOORD_0=push(np.array([UV[k](*v) for v in P],'<f4'),5126,'VEC2',34962)) if k in UV else None;prims.setdefault(p,[]).append(dict(attributes=A,indices=push(I,5123 if I.dtype==np.uint16 else 5125,'SCALAR',34963),material=mats.index(k)));tot+=len(I)//3
    parts=sorted(prims);J=dict(asset=dict(version='2.0'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(parts))))],nodes=[dict(name=p,mesh=i,scale=[1/8000]*3) for i,p in enumerate(parts)],meshes=[dict(name=p,primitives=prims[p]) for p in parts],materials=[dict(name=k) for k in mats],accessors=acc,bufferViews=views)
    while len(out)%4:out.append(0)
    J['buffers']=[dict(byteLength=len(out))];j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    g=struct.pack('<III',0x46546C67,2,28+len(j)+len(out))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(out),0x4E4942)+bytes(out)
    json.dump({'glb':base64.b64encode(g).decode()},open(path,'w'));print(path,'tris',tot,'bytes',os.path.getsize(path),mats)
