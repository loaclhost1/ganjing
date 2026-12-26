import * as THREE from 'three';
import {rng} from './textures.js';

// Light colours are sRGB swatches. Intensities and the sky shader work in linear light.
export const TIMES={
 day:{
  name:'Day',sun:[.54,.86,-.36],sc:'#fff1d5',si:2.55,top:'#357dc7',mid:'#81b7ed',hor:'#f6e7ce',
  hs:'#dfedff',hg:'#bea991',hi:1.18,fog:'#c0d2df',fd:.00265,exp:.93,env:.52,
  win:0,lamp:0,halo:0,pool:0,sign:.36,room:.82,fairy:.08,head:.08,beam:0,bloom:.12,pt:0,cloud:.88
 },
 evening:{
  name:'Sunset',sun:[-.74,.29,.50],sc:'#ffba80',si:2.22,top:'#284d91',mid:'#8e87bd',hor:'#ffb579',
  hs:'#c8defa',hg:'#a18478',hi:1.14,fog:'#d6a99e',fd:.00315,exp:.95,env:.56,
  win:.85,lamp:2.15,halo:.45,pool:.17,sign:1.30,room:1.3,fairy:.94,head:1.05,beam:.35,bloom:.27,pt:10,cloud:.84
 },
 night:{
  name:'Night',sun:[-.47,.48,-.73],sc:'#adccff',si:.61,top:'#081436',mid:'#193565',hor:'#726581',
  hs:'#97baff',hg:'#796a87',hi:.74,fog:'#494766',fd:.0041,exp:1.02,env:.48,
  win:1.18,lamp:2.65,halo:.59,pool:.28,sign:1.45,room:1.46,fairy:1,head:1.65,beam:1,bloom:.32,pt:16,cloud:.46
 }
};

// Build one seamless cloud field. Mipmaps keep the distant layers stable as the camera turns.
function cloudNoise(){
 const size=256, R=rng(1703), field=new Float32Array(size*size);
 let weight=1,sum=0;
 for(let n=4;n<=size;n*=2){
  const grid=Float32Array.from({length:n*n},R);
  const at=(x,y)=>grid[(x%n)+(y%n)*n],smooth=x=>x*x*(3-2*x);
  for(let y=0;y<size;y++){
   const v=y*n/size,j=Math.floor(v),b=smooth(v-j);
   for(let x=0;x<size;x++){
    const u=x*n/size,i=Math.floor(u),a=smooth(u-i);
    const lo=at(i,j)*(1-a)+at(i+1,j)*a,hi=at(i,j+1)*(1-a)+at(i+1,j+1)*a;
    field[y*size+x]+=weight*(lo+(hi-lo)*b);
   }
  }
  sum+=weight;weight*=.57;
 }
 const map=new THREE.DataTexture(Uint8Array.from(field,v=>255*v/sum),size,size,THREE.RedFormat);
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}

export function skyMaterial(){
 return new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{
   top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},
   sun:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},noiseMap:{value:cloudNoise()},
   cl:{value:0},ni:{value:0},t:{value:0},hide:{value:0}
  },
  vertexShader:`
   varying vec3 d;
   void main(){
    d=position;
    gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;
   }`,
  fragmentShader:`
   uniform vec3 top,mid,hor,sun,sc;
   uniform sampler2D noiseMap;
   uniform float cl,ni,t,hide;
   varying vec3 d;
   float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   void main(){
    vec3 v=normalize(d);
    float y=max(0.,v.y),m=clamp(dot(v,sun),0.,1.);
    vec3 c=mix(hor,mid,smoothstep(0.,.32,y));
    c=mix(c,top,smoothstep(.22,.82,y));
    float daylight=1.-ni;
    c+=sc*(.06+.94*daylight)*(.43*pow(m,9.)+.9*pow(m,95.)+1.9*pow(m,650.));
    if(ni>.5 && y>.06){
     vec2 grid=v.xz/(y+1.)*205.;
     vec2 cell=floor(grid);
     float k=hash(cell);
     vec2 offset=vec2(hash(cell+7.),hash(cell+31.))*.6+.2;
     float star=1.-smoothstep(.015,.145,length(fract(grid)-offset));
     c+=vec3(.78,.88,1.)*star*smoothstep(.976,1.,k)*smoothstep(.07,.45,y);
    }
    if(hide<.5){
     float radius=mix(.017,.021,ni);
     float disc=1.-smoothstep(radius-.0014,radius+.0014,length(v-sun));
     c+=disc*mix(sc*7.,vec3(1.55,1.83,2.25),ni);
    }
    if(y>.008){
     vec2 p=v.xz/(y+.095);
     vec2 uv=p*vec2(.132,.186)+vec2(.00068,.00019)*t;
     float a=texture2D(noiseMap,uv).r;
     float detail=texture2D(noiseMap,uv*3.9+vec2(.1,t*.00051)).r;
     float f=a*.78+detail*.22;
     float opacity=smoothstep(.468,.655,f)*cl*smoothstep(.012,.18,y);
     float rim=clamp(.5+(a-texture2D(noiseMap,uv+sun.xz*.029).r)*4.,0.,1.);
     vec3 bottom=mix(mid*.59+hor*.14,mid*.52,ni);
     vec3 edge=mix(sc*(.78+pow(m,4.)*.87)+hor*.27,mid*1.25,ni);
     c=mix(c,mix(bottom,edge,rim*(1.-smoothstep(.55,.79,f)*.75)),opacity);
     float veil=smoothstep(.53,.77,texture2D(noiseMap,p*vec2(.14,.62)-t*.0003).r);
     c=mix(c,edge,veil*.145*cl*smoothstep(.05,.42,y));
    }
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
}
