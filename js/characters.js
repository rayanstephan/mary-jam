// Player models: loading, uniforms and motion.
import * as T from 'three';import {DRIBBLE} from './sim.js';
import {hash,KITS} from './teams.js';import {drawEmblem,FONT} from './logos.js';import {init as initMotion,Mover} from './motion.js';import * as H from './heads.js';export {drawEmblem};
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
let G,BIN,AM,AB,NB,B={};const TX={};
const tl=new T.TextureLoader(),load=(n,srgb=true,flip=true)=>new Promise((r,j)=>tl.load('assets/'+n+(window.MJV||''),t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.flipY=flip;t.anisotropy=4;r(TX[n.split('.')[0]]=t)},undefined,j));
export const HAIR={f:['curly01','ponytail01','braid01','bob02','long01','afro01','short02']};
export const HAIRNAME={curly01:'Long curly',ponytail01:'Ponytail',braid01:'Braid',bob02:'Bob',long01:'Long',afro01:'Afro',short02:'Short'};
export const SKINS=[['skin_fC','#ffffff',1.32],['skin_fC','#fce4c2',1.08],['skin_fC','#e6c79f'],['skin_fA','#ffe6d8'],['skin_fA','#c9a596']]; // picture, tint, brightness
export const HAIRCOL=['#1b1512','#3a2417','#6b4326','#a8743c','#d9b46c','#8e2f1a'];
export async function loadCharacters(prog=()=>{}){
  const names=['skin_mA.jpg','skin_mC.jpg','skin_fA.jpg','skin_fC.jpg','brow.webp','eye.jpg','shoes.jpg','face.jpg','eye2.jpg','brow2.webp','brow3.webp','lash.webp',...['curly01','afro01','short02','ponytail01','braid01','bob02','long01'].map(h=>`hair_${h}.webp`)];let n=0;const total=names.length+10,tick=x=>{prog(++n/total);return x};
  const j=f=>fetch('assets/'+f+(window.MJV||'')).then(r=>r.json()).then(tick),b=f=>fetch('assets/'+f+(window.MJV||'')).then(r=>r.json()).then(o=>{const t=atob(o.b64),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer}).then(tick);
  const r=await Promise.all([j('players.json'),b('players.data.json'),j('anims.json'),b('anims.data.json'),j('motion.json'),b('motion.data.json'),j('looks.json'),load('suit_normal.jpg',false).then(tick),load('suit_ao.jpg',false).then(tick),load('face_bump.jpg',false).then(tick),...names.map(x=>load(x).then(tick))]);
  G=r[0];BIN=r[1];AM=r[2];AB=new Int16Array(r[3]);NB=G.bones.length;H.init(r[6],G,BIN);initMotion(r[4],r[5],G.bones,G.arch.m0.joints);G.bones.forEach((x,i)=>B[x[0]]=i);
}
const geoCache={};
function geo(a,p){const k=a+p;if(geoCache[k])return geoCache[k];const P=G.parts[p],q=G.arch[a].parts[p],g=new T.BufferGeometry(),u=new Uint16Array(BIN,...q.pos),v=new Float32Array(u.length);for(let i=0;i<u.length;i++)v[i]=q.lo[i%3]+u[i]/65535*(q.hi[i%3]-q.lo[i%3]);
  const at=(n,A,o,s,z)=>g.setAttribute(n,new T.BufferAttribute(new A(BIN,...o),s,z));g.setAttribute('position',new T.BufferAttribute(v,3));at('normal',Int8Array,q.nor,3,true);at('uv',Uint16Array,P.uv,2,true);at('skinIndex',Uint8Array,P.ji,4);at('skinWeight',Uint8Array,P.jw,4,true);if(P.scalp)at('scalp',Uint8Array,P.scalp,1,true);g.setIndex(new T.BufferAttribute(new Uint16Array(BIN,...P.index),1));
  g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3);return geoCache[k]=g}
// The parts the men share with the girls' shapes, for the four men's bodies.
function base(a,p){const k=a+p,b=H.base(a,p);if(geoCache[k])return geoCache[k];if(!b)return geo(a,p);const g=p==='brow3'?H.browGeo():geo('f0',p).clone(),u=new Uint16Array(H.store(),...b.pos),v=new Float32Array(u.length);for(let i=0;i<u.length;i++)v[i]=b.lo[i%3]+u[i]/65535*(b.hi[i%3]-b.lo[i%3]);g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(H.store(),...b.nor),3,true));return geoCache[k]=g}
// One man's own version of a part: the shared shape with his sliders added.
function own(a,p,s){const g=base(a,p),v=g.attributes.position.array.slice();if(!H.shape(p,v,s)&&p!=='body'&&p!=='belt')return g;if(p==='belt')H.belt(v,['jersey','shorts'].map(q=>{const w=base(a,q).attributes.position.array.slice();H.shape(q,w,s);return w}));const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);o.boundingSphere=g.boundingSphere;o.setAttribute('position',new T.BufferAttribute(v,3));if(p==='body'){{const j=base(a,'jersey');H.tuck(a,v,g.attributes.normal.array,j.attributes.position.array,0,H.edges(j.index.array,j.attributes.position.count))}o.setAttribute('normal',new T.BufferAttribute(H.normals(v,g.index.array,g.attributes.normal.array),3,true));o.setAttribute('ref',H.refAttr())}o.userData.own=true;return o}
const lum=c=>{const h=new T.Color(c);return h.r*.3+h.g*.59+h.b*.11};
function uniform(t,pl,home,img){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const[base,trim,trim2,ink,edge]=home?KITS[t.id]||[t.c1,t.c2,'#ffffff',lum(t.c2)>.12?t.c2:'#ffffff',t.c1]:['#f4f4f2',t.c1,t.c2,t.c1,t.c2];
  x.fillStyle=base;x.fillRect(0,0,S,S);x.globalAlpha=.07;for(let y=0;y<S;y+=4){x.fillStyle=y%8?'#000':'#fff';for(let i=(y/4%2)*3;i<S;i+=6)x.fillRect(i,y,2,2)}x.globalAlpha=1;
  // side panels and trim, laid out for the flat jersey pattern
  for(const [l,r] of[[18,346],[433,709]]){x.fillStyle=trim;x.fillRect(l,175,26,215);x.fillRect(r-26,175,26,215);x.fillStyle=trim2;x.fillRect(l+26,175,5,215);x.fillRect(r-31,175,5,215)}
  x.lineWidth=17;x.strokeStyle=trim;x.beginPath();x.ellipse(182,12,58,38,0,0,Math.PI);x.stroke();x.beginPath();x.ellipse(572,30,58,44,0,0,Math.PI);x.stroke();
  for(const[a,b,cx,d]of[[84,40,70,150],[282,40,296,150],[470,48,462,150],[676,48,684,150]]){x.lineWidth=9;x.beginPath();x.moveTo(a,b);x.lineTo(cx,d);x.stroke()}
  const txt=(s,cx,y,sz,maxw,st)=>{x.font=`${sz}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';const w=x.measureText(s).width;x.save();x.translate(cx,y);x.scale(Math.min(1,maxw/w)*1.02,1);x.lineJoin='round';x.lineWidth=st;x.strokeStyle=edge;x.strokeText(s,0,0);x.fillStyle=ink;x.fillText(s,0,0);x.restore()};
  const last=pl.star?pl.name.toUpperCase():pl.name.replace(/ (Jr\.|III|II)$/,'').split(' ').slice(-1)[0].toUpperCase();
  txt(t.name.toUpperCase(),572,170,40,190,5);txt(String(pl.num),572,262,132,170,12);txt(last,182,112,30,150,2);txt(String(pl.num),182,222,165,200,13);
  // shorts
  x.save();x.fillStyle=trim;x.beginPath();x.moveTo(205,440);x.lineTo(238,440);x.lineTo(262,780);x.lineTo(205,780);x.fill();x.beginPath();x.moveTo(596,440);x.lineTo(630,440);x.lineTo(630,780);x.lineTo(574,780);x.fill();x.restore();
  drawEmblem(x,130,640,34,t,img);drawEmblem(x,690,640,34,t,img);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.trim=trim;tex.base=base;return tex}
const rimLight=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rf=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=diffuseColor.rgb*rf*.55*vec3(1.,.92,.85);\n#include <opaque_fragment>')};return m};
// Cloth: the shirt hangs over the waistband, the shorts swing a little behind the legs, and both have folds that pull along the body's twist.
const clothing=(m,wear)=>{const f=m.onBeforeCompile;m.customProgramCacheKey=()=>'cloth';m.onBeforeCompile=s=>{f(s);s.uniforms.uW=wear.w;s.uniforms.uLag=wear.lag;s.uniforms.uTw=wear.tw;
  s.vertexShader='uniform vec4 uW;uniform vec3 uLag;varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vRest=vec3(position.x,position.y-uW.y,position.z)/uW.w;{float up=vRest.y,an=atan(position.x,position.z),sd=uW.z;
float bl=smoothstep(-.03,.002,up)*(1.-smoothstep(.03,.19,up)),am=.017+.008*sin(an*6.+sd)+.006*sin(an*11.-sd*2.);
transformed+=vec3(objectNormal.x,0.,objectNormal.z)*bl*am*uW.w;transformed.y-=bl*(.016+.012*sin(an*5.+sd*3.))*uW.w;
float he=clamp((uW.x-position.y)/uW.w/.5,0.,1.);he*=he;transformed+=(uLag*he*smoothstep(-.15,.6,dot(objectNormal.xz,uLag.xz)/(length(uLag.xz)+1e-4))+vec3(objectNormal.x,0.,objectNormal.z)*he*(.016+.012*sin(an*4.+sd)))*uW.w;transformed.y-=he*.03*uW.w;}`);
  s.fragmentShader='uniform float uTw;uniform vec4 uW;varying vec3 vRest;float gFold;\n'+s.fragmentShader.replace('#include <common>',`#include <common>
float fh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float fn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float folds(vec3 p){float an=atan(p.x,p.z+.02),sh=step(p.y,0.);p.y+=(p.x*sign(p.z)*(.5+uTw*2.5))*(1.-sh);vec3 q=mix(vec3(an*1.3,p.y*7.,uW.z),vec3(an*3.4+p.y*1.2,p.y*2.6,uW.z+7.),sh);float a=fn(q),b=fn(q*vec3(1.7,2.1,1.)+9.);a=1.-abs(2.*a-1.);b=1.-abs(2.*b-1.);return a*a*.82+b*b*.18;}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
gFold=folds(vRest);diffuseColor.rgb*=mix(.86,1.05,smoothstep(.05,.7,gFold))*mix(.8,1.,smoothstep(0.,.03,abs(vRest.y)));`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(gFold)*r1+dFdy(gFold)*r2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gr*.0085),step(1e-12,abs(dt))));}`)};return m};
// ---------------------------------------------------------------- motion
const sampleInto=(clip,f,out,wrap)=>{const C=AM.clips[clip];let i0=Math.floor(f),k=f-i0,i1=i0+1;if(wrap){i0=((i0%C.n)+C.n)%C.n;i1=(i0+1)%C.n}else{i0=Math.max(0,Math.min(C.n-1,i0));i1=Math.min(C.n-1,i1<0?0:i1)}const a=C.q/2+i0*NB*4,b=C.q/2+i1*NB*4;
  for(let j=0;j<NB*4;j+=4){const s=AB[a+j]*AB[b+j]+AB[a+j+1]*AB[b+j+1]+AB[a+j+2]*AB[b+j+2]+AB[a+j+3]*AB[b+j+3]<0?-1:1;let l=0;for(let e=0;e<4;e++){const v=AB[a+j+e]*(1-k)+AB[b+j+e]*k*s;out[j+e]=v;l+=v*v}l=1/Math.sqrt(l);for(let e=0;e<4;e++)out[j+e]*=l}
  for(let e=0;e<3;e++)out[NB*4+e]=C.hips[i0][e]*(1-k)+C.hips[i1][e]*k;return out};
const mixInto=(o,p,w,mask)=>{for(let j=0;j<NB;j++){const m=mask?w*mask[j]:w;if(m<=0)continue;const i=j*4,s=o[i]*p[i]+o[i+1]*p[i+1]+o[i+2]*p[i+2]+o[i+3]*p[i+3]<0?-1:1;let l=0;for(let e=0;e<4;e++){o[i+e]=o[i+e]*(1-m)+p[i+e]*m*s;l+=o[i+e]**2}l=1/Math.sqrt(l);for(let e=0;e<4;e++)o[i+e]*=l}const h=NB*4,m=mask?w*mask[0]:w;for(let e=0;e<3;e++)o[h+e]=o[h+e]*(1-m)+p[h+e]*m};
const buf=()=>new Float32Array(NB*4+3);let t1,t2,UP,RP,RM;
const v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),q1=Q(),q2=Q(),q3=Q();
const mvReset=f=>{for(const s of'LR')Object.assign(f[s],{on:false,st:0,ox:0,oy:0,oz:0})};
const far0=dt=>dt<=0||dt>.09;
const E0=new T.Euler();
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export class Player{
  constructor(pl,t,home,opt={}){
    t1||=buf();t2||=buf();UP||=Float32Array.from(G.bones,(b,i)=>/thigh|shin|foot|toe|hips/.test(b[0])?0:b[0]==='spine'?.5:1);
    const h=hash(pl.name),girl=!!pl.girl,L=girl?null:H.lookOf(pl,h);this.arch=girl?'f0':H.archOf(pl,L);const A=this.A=G.arch[this.arch];this.pl=pl;
    this.root=new T.Group();this.tilt=new T.Group();this.root.add(this.tilt);this.scale=pl.h/A.height;this.tilt.scale.setScalar(this.scale);
    this.bones=G.bones.map((b,i)=>{const o=new T.Bone(),q=A.joints[i],p=b[1]<0?[0,0,0]:A.joints[b[1]];o.position.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);return o});G.bones.forEach((b,i)=>b[1]>=0&&this.bones[b[1]].add(this.bones[i]));this.tilt.add(this.bones[0]);
    this.root.updateMatrixWorld(true);this.root.position.set(0,0,0);const inv=this.bones.map((b,i)=>new T.Matrix4().makeTranslation(-A.joints[i][0],-A.joints[i][1],-A.joints[i][2]));this.sk=new T.Skeleton(this.bones,inv);
    const[skin,tint,lit=1]=girl?SKINS[pl.skin??1]:['skin_mA','#ffffff'],hair=girl?pl.hair:null,sl=L&&H.sliders(pl,L,this.arch,h);
    const hc=HAIRCOL[pl.hairCol??1];const std=o=>new T.MeshStandardMaterial(o);
    const uni=this.uni=uniform(t,pl,home,opt.img),cloth={map:uni,normalMap:TX.suit_normal,normalScale:new T.Vector2(1.1,1.1),aoMap:TX.suit_ao,roughness:.82,envMapIntensity:.7,side:T.DoubleSide};
    const mats={body:L?H.skinMaterial(std,TX,L):rimLight(std({map:TX[skin],color:new T.Color(tint).multiplyScalar(lit),roughness:.52,envMapIntensity:.75})),jersey:clothing(rimLight(std(cloth)),this.wear={w:{value:new T.Vector4(A.parts.belt.lo[1],A.parts.belt.hi[1],h%97,A.height/2.24)},lag:{value:V()},tw:{value:0}}),eyes:std({map:TX.eye,roughness:.12,envMapIntensity:1.4}),brows:std({map:TX.brow,color:new T.Color(hc).multiplyScalar(.35),transparent:true,depthWrite:false,roughness:.9}),shoes:std({map:TX.shoes,color:L&&L.on.shoes||(home?new T.Color('#ffffff').lerp(new T.Color(t.c2),.35):'#ffffff'),roughness:.5}),socks:std({color:'#f2f2f0',roughness:.95})};mats.shorts=mats.jersey;mats.belt=rimLight(std({color:uni.base,normalMap:TX.suit_normal,roughness:.8,side:T.DoubleSide}));
    if(girl){const star=!!pl.star,h=new T.Color(hc).multiplyScalar(star?.55:.8),f=mats.body.onBeforeCompile;mats.body.customProgramCacheKey=()=>'girl'+star;mats.body.onBeforeCompile=s=>{f(s);s.uniforms.hcol={value:h};s.vertexShader='attribute float scalp;varying float vSc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSc=scalp;');
      s.fragmentShader='varying float vSc;uniform vec3 hcol;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nFACE\ndiffuseColor.rgb=mix(diffuseColor.rgb,hcol,smoothstep('+(star?'.1,.7':'.15,.95')+',vSc)*.92);');
      if(star){TX.face.anisotropy=8;s.uniforms.fMap={value:TX.face};s.uniforms.fBump={value:TX.face_bump};
        // a sharper close-up picture over the face, fine skin relief, and light that softens and warms at the shadow edge like real skin
        s.fragmentShader='uniform sampler2D fMap,fBump;\nvec2 fUv;float fK;\n'+s.fragmentShader.replace('FACE','fUv=vec2((vMapUv.x-.70)/.30,(vMapUv.y-.335)/.30);vec2 fe=smoothstep(vec2(0.),vec2(.05),fUv)*smoothstep(vec2(0.),vec2(.05),1.-fUv);fK=fe.x*fe.y;vec3 fc=texture2D(fMap,fUv).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,fc*diffuse,fK);')
          .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec2 dx=dFdx(fUv),dy=dFdy(fUv);float h0=texture2D(fBump,fUv).r,hx=texture2D(fBump,fUv+dx).r-h0,hy=texture2D(fBump,fUv+dy).r-h0;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gr*.0006),fK*step(1e-12,abs(dt))));}')
          .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.46+.2*texture2D(fBump,fUv).r,fK);roughnessFactor=mix(roughnessFactor,1.,smoothstep(.1,.6,vSc));')
          .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','vec3 wr=vec3(.3,.19,.15);reflectedLight.directDiffuse+=clamp((vec3(dot(geometryNormal,directLight.direction))+wr)/(1.+wr),0.,1.)*directLight.color*BRDF_Lambert(material.diffuseColor);'))}
      else s.fragmentShader=s.fragmentShader.replace('FACE','')};
    }
    {const star=!!pl.star;if(star||L){mats.eyes=std({map:TX.eye2,roughness:.06,envMapIntensity:1.1});const e=A.eye;mats.eyes.onBeforeCompile=s=>{s.vertexShader='varying float vEy;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvEy=(position.y-${e[0].toFixed(5)})/${e[1].toFixed(5)};`);s.fragmentShader='varying float vEy;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\ndiffuseColor.rgb*=mix(1.,.5,smoothstep(.05,.45,vEy))*mix(1.,${L?'.42':'.72'},smoothstep(${L?'.05':'.2'},.55,-vEy));`)};
        const hair=(m,col,op=1)=>std({opacity:op,map:TX[m],color:col,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.3,side:T.DoubleSide});mats[L?'brow3':'brow2']=hair(L?'brow3':'brow2',L?L.u.uHair.value.clone().multiplyScalar(L.skin<3.2?1.1:.7):new T.Color('#4a2f20'),L?.72:1);mats.lash=hair('lash',new T.Color(L?'#0a0706':'#1a100c'),L?.6:.8)}}
    mats.body.roughness*=.8;mats.body.envMapIntensity*=1.35;const add=(p,m,sh=true)=>{const s=new T.SkinnedMesh(typeof p!=='string'?p:L?own(this.arch,p,sl):geo(this.arch,p),m);s.bind(this.sk,new T.Matrix4());s.frustumCulled=false;s.castShadow=sh;s.receiveShadow=true;this.tilt.add(s);return s};
    this.mesh={};for(const p of['body','jersey','shorts','belt','shoes','socks','eyes',...(L?['brow3','lash']:pl.star?['brow2','lash']:['brows'])])this.mesh[p]=add(p,mats[p],!/eyes|brow|lash|socks|belt/.test(p));
    if(hair&&hair!=='none'){const m=std({map:TX['hair_'+hair],color:new T.Color(hc).multiplyScalar(hair==='curly01'?3.4:1.5),roughness:hair==='curly01'?.72:.55,alphaTest:hair==='curly01'?.28:.35,side:T.DoubleSide,envMapIntensity:hair==='curly01'?.45:.8});
      if(hair==='curly01')m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float r=1.-vMapUv.y,k=floor(vMapUv.x*420.);diffuseColor.a*=smoothstep(0.,.008,r-.014*fract(sin(k*12.9898)*43758.5));diffuseColor.rgb*=mix(.55,1.,smoothstep(0.,.16,r));}')};
      this.mesh.hair=add('hair_'+hair,m)}
    if(L){this.mesh.more=H.dress(pl,L,this.mesh.body.geometry,B,std,add,h,pl.num===''&&pl.name!=='Referee');this.hb=Math.pow(pl.h/2,.45)*.242/(.27*this.scale)}
    this.o=buf();this.shown=buf();this.gap=buf();this.gapT=9;this.src='';this.mover=new Mover();this.fl={L:{st:0,x:0,z:0,ox:0,oy:0,oz:0},R:{st:0,x:0,z:0,ox:0,oy:0,oz:0}};this.lastAct='';this.ph=(h%100)/100;this.sp=0;this.mv=0;this.side=0;this.k=A.joints[0][1]/AM.refHip;this.look=0;this.handR=V();this.handL=V();this.px=null;this.idle=h%50;
    this.len=[A.joints[B.larmL],A.joints[B.handL]];sampleInto('idle',0,this.o,true);this.shown.set(this.o);
  }
  dispose(){this.uni.dispose();this.root.traverse(o=>{if(o.material)o.material.dispose();if(o.geometry&&(o.geometry.userData.own||this.mesh.more&&this.mesh.more.includes(o)))o.geometry.dispose()});this.sk.dispose()}
  // Players lean into a push-off, back when braking and inward on a cut, from how their speed is changing.
  leaning(vx,vz,f,dt){const k=1-Math.exp(-dt*14),ox=this.lvx||0,oz=this.lvz||0,big=Math.hypot(vx,vz)>16;this.lvx=big?0:ox+(vx-ox)*k;this.lvz=big?0:oz+(vz-oz)*k;const ax=big?0:(this.lvx-ox)/dt,az=big?0:(this.lvz-oz)/dt,j=1-Math.exp(-dt*9),lim=v=>Math.max(-.24,Math.min(.24,v));
    this.lf=(this.lf||0)+(lim((ax*Math.sin(f)+az*Math.cos(f))*.012)-(this.lf||0))*j;this.lr=(this.lr||0)+(lim((ax*Math.cos(f)-az*Math.sin(f))*.012)-(this.lr||0))*j}
  // q: {x,z,y,f,act,t,k,dur,tb,hung,hd} ; c: {ball:Vector3 of ball, holding, dr, defending, hoopX, arcade, big}
  update(q,c,dt){
    const o=this.o;if(this.px!==null&&dt>0){const vx=(q.x-this.px)/dt,vz=(q.z-this.pz)/dt,s=Math.min(11,Math.hypot(vx,vz)),k=1-Math.exp(-dt*12),far=Math.hypot(vx,vz)>16;this.vx=far?0:vx;this.vz=far?0:vz;if(far){mvReset(this.fl);this.mover.fresh=true}this.sp+=(s-this.sp)*k;this.leaning(vx,vz,q.f,dt);const fw=vx*Math.sin(q.f)+vz*Math.cos(q.f),sd=vx*Math.cos(q.f)-vz*Math.sin(q.f);this.mv+=(fw-this.mv)*k;this.side+=(sd-this.side)*k}this.px=q.x;this.pz=q.z;
    const act=q.act;if(act==='spin'&&this.lastAct!=='spin'){this.sd=q.hd<0?1:-1;this.spins=(this.spins|0)+1}const mv=act==='cross'||act==='back'||act==='spin'||act==='step',hs=this.hs=(this.hs??1)+((q.hd<0?-1:1)-(this.hs??1))*(1-Math.exp(-dt*17));this.lastAct=act;
    if(!isFinite(this.sp)){this.sp=this.mv=this.side=0;this.mover=new Mover()}const sp=this.sp,mo=this.mover,Sm=this.scale*this.k;let src='run',turn=0;mo.square=!!c.defending||sp<1.2;
    // Defenders watch the ball, but legs only go so fast sideways or backwards: backing up they turn side-on and slide, and to really
    // cover ground they turn their hips and run, as people do. The head keeps looking at the ball.
    {const vx=this.vx||0,vz=this.vz||0,s=Math.hypot(vx,vz);let tw=0;if(c.defending&&!act&&sp>1.3&&s>1.1){let b=(Math.atan2(vx,vz)-q.f)%(2*Math.PI);if(b>Math.PI)b-=2*Math.PI;if(b<-Math.PI)b+=2*Math.PI;
        const lim=1.65-1.3*ease((sp-3.2)/1),e=Math.abs(b)>2.6?Math.sign(this.tw)||Math.sign(b):Math.sign(b),bb=Math.abs(b)>2.6&&Math.sign(b)!==e?b+2*Math.PI*e:b;if(Math.abs(bb)>lim)tw=bb-e*lim;tw=Math.max(-2.9,Math.min(2.9,tw))*ease((sp-1.3)/.8)}
      this.tw=(this.tw||0)+Math.max(-5.5*dt,Math.min(5.5*dt,(act?0:tw)-(this.tw||0)))}const face=q.f+this.tw;
    mo.sense(this.vx||0,this.vz||0,face,Sm,dt);
    const own=act==='shoot'||act==='layup'||act==='jump'||act==='dunk'||act==='fall'||act==='stun'||act==='cheer'||act==='fake'; // these have their own pose; everything else is the motion library
    if(act==='spin'){src='spin';turn=mo.spin(q.t/DRIBBLE.spin,this.sd,o,this.spins|0)}else if(own){src=act;mo.fresh=true}else mo.step(c.holding&&!q.nod?'b':c.defending?'d':'f',q.hd<0?-1:1,dt,o);
    let ikR=0,ikL=0,spin=0,flip=0,tilt=0,yo=0;const TR=v5,TL=v6,fx=Math.sin(face+turn),fz=Math.cos(face+turn),H=this.pl.h,loc=(v,r,u,f)=>v.set(q.x+fx*f-fz*r,q.y+u,q.z+fz*f+fx*r); // r = to the player's right
    const full=(clip,f)=>{sampleInto(clip,f,o,false)};
    if(act==='shoot')full('shoot',4+q.t*30*.96);
    else if(act==='fake')full('shoot',4+Math.min(q.t,Math.max(0,.4-q.t))*30*1.5);
    else if(act==='layup'){full('layup',19+q.t*30*.98);const y=o[NB*4+1],R=AM.refHip;if(y>R)o[NB*4+1]=R+(y-R)*.55}
    else if(act==='jump'){full('jump',2+q.t*30);const w=ease((q.t-.04)/.24)*ease((.9-q.t)/.25);ikR=w;ikL=w;loc(TR,.16,H*1.33+o[NB*4+1]*.45*this.scale-.35,.25);loc(TL,-.16,H*1.33+o[NB*4+1]*.45*this.scale-.35,.25)}
    else if(act==='dunk'){const s=Math.min(1,q.t/(q.dur||.8));full('layup',s<.12?26+s*30:36+s*4);o[NB*4+1]=AM.refHip*.98;const A=ease(s*3);const kind=q.k;if(c.arcade){if(kind===1)spin=ease(s)*Math.PI*2;if(kind===2)flip=ease((s-.08)/.8)*Math.PI*2;if(kind===4)spin=-ease(s)*Math.PI*4}
      sampleInto('stance',0,t1,false);const tuck=Math.sin(Math.min(1,s)*Math.PI);if(tuck>0)mixInto(o,t1,tuck*.75*(kind%2?1:.6),this.legs||=UP.map((v,i)=>v?0:i?1:0));
      const w=ease(s*4),wind=kind===3?Math.sin(s*Math.PI)*1:0;ikR=w;loc(TR,.18+wind*.5,H*(.75+.5*ease((s-.15)/.5))-wind*.5,.3-.35*Math.sin(Math.min(1,s*1.3)*Math.PI));if(kind===0||kind===2){ikL=w;loc(TL,-.12,H*(.75+.5*ease((s-.15)/.5)),.35-.35*Math.sin(Math.min(1,s*1.3)*Math.PI))}
      if(s>.82){const u=ease((s-.82)/.18);v4.set(c.hoopX-Math.sign(c.hoopX)*.18,3.13,0);TR.lerp(v4,u);if(ikL){v4.z=.14;TL.lerp(v4,u)}}if(flip||spin){ikR*=1-tuck*.0}}
    else if(act==='fall'){const s=q.t;tilt=-ease(s/.3)*1.32*(1-ease((s-.95)/.5));yo=-ease(s/.3)*.1*this.pl.h*(1-ease((s-.95)/.5));full('stance',0);loc(TR,.6,.5,-.5);}
    else if(act==='stun'){const w=Math.sin(Math.min(1,q.t/.45)*Math.PI);tilt=-w*.2;full('stance',0);ikR=ikL=w*.8;loc(TR,.75,H*.62,.1);loc(TL,-.75,H*.68,.05)}
    else if(act==='cheer'){const n=this.pl.star||hash(this.pl.name)%2?'cheer':'dance',l=AM.clips[n].n-1,f=(q.t*30)%(2*l);full(n,f>l?2*l-f:f);}
    else if(act==='pass'){sampleInto('pass',8+q.t*46,t1,false);mixInto(o,t1,ease(q.t/.08)*ease((.45-q.t)/.12),UP)}
    else if(act==='shove'){const w=ease(q.t/.1)*ease((.4-q.t)/.15);ikR=ikL=w;loc(TR,.2,H*.72,.7);loc(TL,-.2,H*.72,.7)}
    else if(act==='steal'){const w=ease(q.t/.1)*ease((.4-q.t)/.15);ikR=w;loc(TR,-.15,H*.45,.75)}
    else if(act==='sign'&&c.sign)[ikR,ikL]=c.sign.arms(q,H,loc,TR,TL); // the referee, see ref.js
    // celebrating after a basket: arms only, so it works while running back on defence
    const ce=this.cel;if(ce){ce.t+=dt;if(c.holding||act&&act!=='cheer'||ce.t>ce.dur)this.cel=null;else if(!act&&ce.t>0){const t=ce.t,w=ease(t/.22)*ease((ce.dur-t)/.4);ikR=w;
      if(ce.k==='arms'){const b=Math.sin(t*10)*.05;ikL=w;loc(TR,.3,H*1.17+b,.12);loc(TL,-.3,H*1.17+b,.12)}else if(ce.k==='pump'){const b=.5+.5*Math.cos(t*15);loc(TR,.3,H*(.76+.24*b),.34)}
      else if(ce.k==='three')loc(TR,.24,H*1.19,.1);else if(ce.k==='point')loc(TR,.12,H*.98+Math.sin(t*8)*.03,.62);else{const b=Math.abs(Math.sin(t*11))*.17;ikL=w;loc(TR,.04+b,H*.76,.4);loc(TL,-.04-b,H*.76,.4)}}}
    this.settle(src,dt);
    {const w=(act===''&&!c.holding&&!c.defending?1:0)*(1-ease(sp/1.1));this.rx=(this.rx||0)+(w-(this.rx||0))*Math.min(1,dt*7);if(this.rx>.01){if(!RP){RP=buf();for(let i=0;i<NB;i++)RP[i*4+3]=1;const set=(n,e,tw,z)=>{q1.setFromEuler(new T.Euler(...e));if(tw)q1.multiply(q2.setFromAxisAngle(v1.set(z,-1,0).normalize(),z*tw));q1.toArray(RP,B[n]*4)};for(const s of'LR'){const z=s==='L'?1:-1;set('uarm'+s,[.02,0,-z*.76]);set('larm'+s,[-.1,0,z*.12],.5,z);set('hand'+s,[0,0,z*.42],.3,z)}RP[NB*4+1]=AM.refHip;RM=G.bones.map(b=>/uarm|larm|hand/.test(b[0])?1:/fing|thumb/.test(b[0])?0:.65)}mixInto(o,RP,this.rx,RM)}}
    this.alive(c,dt,src);
    // write bones
    for(let i=0;i<NB;i++)this.bones[i].quaternion.set(o[i*4],o[i*4+1],o[i*4+2],o[i*4+3]);const hb=this.bones[0].position;hb.set(o[NB*4]*this.k,o[NB*4+1]*this.k,o[NB*4+2]*this.k);
    this.bones[B.head].scale.setScalar((c.big?1.7:1)*(this.hb||1));
    const r=this.root,hh=H*.55;r.position.set(q.x,q.y+yo,q.z);r.rotation.set(0,face+spin+turn,0);const lk=!act||mv||act==='steal'||act==='pass'?1:0;this.lk=(this.lk||0)+(lk-(this.lk||0))*Math.min(1,dt*12);this.tilt.rotation.set(tilt+flip+((this.lf||0)+Math.max(0,Math.min(.05,(sp-2.2)*.016)))*this.lk,0,-(this.lr||0)*this.lk);this.tilt.position.set(0,flip?hh-Math.cos(flip)*hh:0,flip?-Math.sin(flip)*hh:0);
    // head follows the ball
    let ly=Math.atan2(c.ball.x-q.x,c.ball.z-q.z)-face;ly=((ly+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;ly=Math.max(-1,Math.min(1,ly))*(act&&act!=='pass'?.2:1)*(Math.abs(ly)>2.4?0:1);this.look+=(ly-this.look)*Math.min(1,dt*8);q1.setFromAxisAngle(v1.set(0,1,0),this.look*.45);this.bones[B.neck].quaternion.premultiply(q1);this.bones[B.head].quaternion.premultiply(q1);
    for(const s of'LR'){const z=s==='L'?1:-1;q1.setFromAxisAngle(v1.set(.35,0,1).normalize(),-z*(c.holding||act==='shoot'?.35:.78-.3*(this.rx||0)+.12*Math.sin(this.life*.7+z)));this.bones[B['fing'+s]].quaternion.multiply(q1)}
    r.updateMatrixWorld(true);
    if(!tilt&&!flip&&act!=='dunk'){const b=this.bones[B.head];b.getWorldQuaternion(q1);v1.set(0,1,0).applyQuaternion(q1);const y=v1.y;if(y>.2&&y<.985){v2.set(v1.x*.5,v1.y,v1.z*.5).normalize();q1.setFromUnitVectors(v1,v2);b.parent.getWorldQuaternion(q2);q3.copy(q2).invert().multiply(q1).multiply(q2);b.quaternion.premultiply(q3);b.updateMatrixWorld(true)}} // people keep their head nearly level when the body leans
    this.feet(dt,this.rx>.6&&src==='run'&&sp<.3?3:q.y>.02||tilt||flip?0:src==='run'||src==='spin'?mo.down:src==='shoot'||src==='stun'||src==='cheer'?-1:0,q.y>.02||tilt||flip);
    // hands
    this.ballY=null;
    if(c.holding&&q.nod&&(act===''||act==='steal')){ // the dribble is over, or a throw-in: the ball is held in both hands
      const b=c.out;loc(b,.05*hs,H*.66,.3);if(this.lastBall&&dt>0){const k=1-Math.exp(-dt*16);b.lerpVectors(this.lastBall,b,k)}(this.lastBall||=V()).copy(b);this.ballY=0;TR.set(b.x-fz*.12,b.y,b.z+fx*.12);TL.set(b.x+fz*.12,b.y,b.z-fx*.12);ikR=ikL=1}
    else if(c.holding&&(act===''||act==='steal'||mv)){const u=((c.dr%1)+1)%1,run=ease(sp/4),yT=H*(.47+.05*run),bh=.12,a=Math.abs(2*u-1),swap=1-Math.min(1,Math.abs(hs)),y=(bh+(yT-bh)*Math.pow(a,.75))*(1-swap)+(bh+.1+(act==='back'?.25:0))*swap,br=(.3+.04*run)*hs,bf=(.34+.16*run)*(1-swap)+(act==='back'?-.3:.42)*swap;c.out.set(q.x+fx*bf-fz*br,y,q.z+fz*bf+fx*br);
      const hy=Math.max(y,yT*.74)+.1,wr=ease(hs*1.6+.3),wl=ease(-hs*1.6+.3);loc(TR,br,hy,bf-.06);loc(TL,br,hy,bf-.06);ikR=wr;ikL=wl;if(sp<3||mv){if(wr<.5){this.reach('R',loc(v4.clone(),.34,H*.55,.28),.7*(1-wr))}else this.reach('L',loc(v4.clone(),-.34,H*.55,.28),.7*(1-wl))}}
    const pre=(act==='shoot'&&q.t<.3||act==='fake'||act==='layup'&&q.t<.4)&&c.holding;
    // standing about: now and then hands go to the hips, onto the knees or to the hem of the shorts
    if(this.hp>.01&&!ikR&&!ikL){const u=this.hp,k=this.hk;for(const s of'LR'){const z=s==='R'?1:-1;if(k===1)loc(v4,z*.19,H*.585,-.02);else if(k===2)loc(v4,z*.13,H*.5,.17);else if(z>0)loc(v4,.05,H*.6,.24);else continue;v4.add(v3.set(0,this.bones[0].position.y*this.scale-H*.55,0));this.reach(s,v4.clone(),u)}}
    if(ikR>0)this.reach('R',TR,ikR);if(ikL>0)this.reach('L',TL,ikL);
    // no arm moves faster than a person could swing it, so catching the ball or being bumped never makes one snap
    {const A=this.arms||=['uarmR','larmR','uarmL','larmL'].map(n=>({b:this.bones[B[n]],q:null})),m=Math.max(.05,dt*(act==='shoot'||act==='dunk'?22:17));for(const a of A){if(a.q&&!far0(dt)){const d=a.q.angleTo(a.b.quaternion);if(d>m){a.b.quaternion.copy(a.q.slerp(a.b.quaternion,m/d));a.b.updateMatrixWorld(true)}}(a.q||=Q()).copy(a.b.quaternion)}}
    this.tip('R',this.handR);this.tip('L',this.handL);
    if(this.ballY===0){}else if(c.holding&&act&&act!=='steal'&&!mv){if(act==='dunk'&&!(q.k===0||q.k===2)||act==='layup'&&q.t>.42)c.out.copy(this.handR);else c.out.copy(this.handR).add(this.handL).multiplyScalar(.5);if(act==='shoot'&&q.t>.3)c.out.y+=.08;else if(act==='dunk'||act==='layup')c.out.y+=.08;if(q.t<.22&&this.lastBall)c.out.lerpVectors(this.lastBall,c.out,ease(q.t/.22));
      if(pre){this.reach('R',v5.set(c.out.x-fz*.12,c.out.y-.03,c.out.z+fx*.12),.8);this.reach('L',v6.set(c.out.x+fz*.12,c.out.y-.03,c.out.z-fx*.12),.8)}}
    else if(c.holding)(this.lastBall||=V()).copy(c.out);
  }
  // Nobody stands like a statue: weight goes from one leg to the other, the chest breathes, eyes wander from the ball and come back.
  alive(c,dt,src){const o=this.o,w=this.rx||0,t=this.life=(this.life??this.idle*1.7)+dt,rnd=n=>{const v=Math.sin(n*127.1+this.ph*311.7)*43758.5453;return v-Math.floor(v)},A=(i,x,y,z,k)=>{q1.setFromEuler(E0.set(x*k,y*k,z*k));const j=i*4;q2.set(o[j],o[j+1],o[j+2],o[j+3]).premultiply(q1);o[j]=q2.x;o[j+1]=q2.y;o[j+2]=q2.z;o[j+3]=q2.w};
    const n=Math.floor(t/2.6),to=(rnd(n)<.5?-1:1)*(.45+.55*rnd(n+.5)),g=Math.floor(t/1.7+.4),gy=rnd(g+.2)<.45?(rnd(g+.7)-.5)*1.5:0,gx=(rnd(g+.9)-.5)*.3,want=w>.7&&!c.busy&&rnd(Math.floor(t/4.3)+.3)<(c.dead?.75:.28);
    this.ws=(this.ws||0)+(to-(this.ws||0))*Math.min(1,dt*2.4);this.gy=(this.gy||0)+(gy-(this.gy||0))*Math.min(1,dt*6);this.gx=(this.gx||0)+(gx-(this.gx||0))*Math.min(1,dt*5);
    if(!(this.hp>.02))this.hk=c.dead?1+Math.floor(rnd(Math.floor(t/4.3)+.6)*2.99):3-2*(rnd(Math.floor(t/4.3)+.6)<.5);this.hp=(this.hp||0)+((want?1:0)-(this.hp||0))*Math.min(1,dt*(want?4:7));
    const lean=(this.hk===2?this.hp:0)+(c.dead?0:.22),s=this.ws,br=Math.sin(t*1.9+this.ph*6);
    if(w>.01){o[NB*4]+=s*.055*w;o[NB*4+1]-=(.012+.02*Math.abs(s)+.07*lean)*w;A(B.hips,0,s*.09,-s*.05,w);A(B.spine,lean*.55,-s*.05,s*.075,w);A(B.chest,.022*br+lean*.2,s*.04,s*.03,w);A(B.neck,this.gx*.5-lean*.35,this.gy*.45,0,w);A(B.head,this.gx*.5-lean*.25,this.gy*.45,-s*.05,w);A(B.uarmL,.04*Math.sin(t*.8+s),0,.05*s,w);A(B.uarmR,.04*Math.sin(t*.9+2),0,.05*s,w)}
    // running without the ball: the shoulders turn against the hips and the arms swing with the opposite leg
    {const r=(src==='run'&&!c.holding&&!c.defending&&!this.cel?1:0)*ease((this.sp-1.6)/2);this.sw=(this.sw||0)+(r-(this.sw||0))*Math.min(1,dt*7);if(this.sw>.02){const d=Math.max(-.6,Math.min(.6,o[B.thighR*4]-o[B.thighL*4]));A(B.chest,.03,d*.34,0,this.sw);A(B.neck,0,-d*.3,0,this.sw);A(B.uarmR,-d*.6,0,0,this.sw);A(B.uarmL,d*.6,0,0,this.sw)}}
    // how the shorts trail and the shirt pulls
    const W=this.wear,L=W.lag.value,vx=this.vx||0,vz=this.vz||0,f=(this.root.rotation.y||0),fw=Math.max(-.1,Math.min(.1,(vx*Math.sin(f)+vz*Math.cos(f))*.018)),sd=Math.max(-.07,Math.min(.07,(vx*Math.cos(f)-vz*Math.sin(f))*.018)),fl=Math.min(1,this.sp/4)*.035*Math.sin(t*17);if(dt>0){const k=Math.min(1,dt*10);L.x+=(-sd-L.x)*k;L.z+=(-fw+fl-L.z)*k;L.y=0}W.tw.value=Math.max(-.4,Math.min(.4,s*.12*w+this.side*.05+fl*4))}
  // Clips are joined by carrying the difference between the old pose and the new one over the join and letting it fade,
  // so the body keeps moving through a change instead of freezing or snapping.
  settle(src,dt){
    const o=this.o,w=this.shown,g=this.gap,n=NB*4,T=src==='shoot'||src==='dunk'?.16:.26;if(src!==this.src||src==='run'&&this.mover.jumped){for(let i=0;i<n;i+=4){const ax=w[i],ay=w[i+1],az=w[i+2],aw=w[i+3],bx=-o[i],by=-o[i+1],bz=-o[i+2],bw=o[i+3];g[i]=aw*bx+ax*bw+ay*bz-az*by;g[i+1]=aw*by-ax*bz+ay*bw+az*bx;g[i+2]=aw*bz+ax*by-ay*bx+az*bw;g[i+3]=aw*bw-ax*bx-ay*by-az*bz;if(g[i+3]<0)for(let e=0;e<4;e++)g[i+e]*=-1}for(let e=0;e<3;e++)g[n+e]=w[n+e]-o[n+e];this.gapT=0;this.src=src}
    this.mover.jumped=false;this.gapT+=dt;const k=this.gapT<T?1-ease(this.gapT/T):0;
    if(k>0){for(let i=0;i<n;i+=4){let x=g[i]*k,y=g[i+1]*k,z=g[i+2]*k,a=1+(g[i+3]-1)*k;const l=1/Math.hypot(x,y,z,a);x*=l;y*=l;z*=l;a*=l;const bx=o[i],by=o[i+1],bz=o[i+2],bw=o[i+3];o[i]=a*bx+x*bw+y*bz-z*by;o[i+1]=a*by-x*bz+y*bw+z*bx;o[i+2]=a*bz+x*by-y*bx+z*bw;o[i+3]=a*bw-x*bx-y*by-z*bz}for(let e=0;e<3;e++)o[n+e]+=g[n+e]*k}
    w.set(o)}
  // A foot that is on the floor stays exactly where it landed until the captured step lifts it. `down` has a bit for each foot
  // (left 1, right 2); -1 means judge by height.
  feet(dt,down,air){const lim=.24*this.scale;let bit=1;for(const s of'LR'){const F=this.fl[s],toe=this.bones[B['toe'+s]],rest=this.A.joints[B['toe'+s]][1]*this.scale,p=v1.setFromMatrixPosition(toe.matrixWorld),c=down<0?p.y<rest+.035:!!(down&bit);bit=2;
      // Left too far behind, a planted foot takes a quick step of its own to where the body needs it, one foot at a time.
      const other=this.fl[s==='L'?'R':'L'],k=Math.exp(-dt*13);let lift=0;
      if(F.st>0){F.st-=dt/.19;if(air||!c)F.st=0;else{const u=ease(1-Math.max(0,F.st)),le=Math.min(.09,.16/(this.sp+.01)),lx=(this.vx||0)*le,lz=(this.vz||0)*le;F.ox=F.sx+(lx-F.sx)*u;F.oz=F.sz+(lz-F.sz)*u;lift=Math.sin(Math.min(1,1-F.st)*Math.PI)*.055*this.scale;F.on=false}}
      else if(!c||F.spent){F.on=false;F.ox*=k;F.oz*=k;if(!c)F.spent=false}else{if(!F.on){F.on=true;F.x=p.x+F.ox;F.z=p.z+F.oz}F.ox=F.x-p.x;F.oz=F.z-p.z;const l=Math.hypot(F.ox,F.oz);if(l>lim*(other.st>0?1.7:1)){if(this.sp>3.4)F.spent=true;else F.st=1;F.on=false;F.sx=F.ox;F.sz=F.oz;}}
      const low=air?0:lift?lift+Math.max(0,rest-p.y):F.on?Math.max(-.07,Math.min(.12,rest-p.y)):Math.max(0,rest-p.y);F.oy+=(low-F.oy)*(1-Math.exp(-dt*30));
      if(Math.abs(F.ox)+Math.abs(F.oz)+Math.abs(F.oy)>.003)this.step(s,F.ox,Math.max(F.oy,air?0:rest-p.y),F.oz)}}
  // The middle of a shoe on the floor plan, and how far it is above where it rests.
  sole(e){const s=e?'R':'L',a=this.bones[B['foot'+s]].matrixWorld.elements,b=this.bones[B['toe'+s]].matrixWorld.elements,v=this.sv||=V();return v.set((a[12]+b[12])/2,Math.max(0,b[13]-this.A.joints[B['toe'+s]][1]*this.scale),(a[14]+b[14])/2)}
  step(s,x,y,z){const th=this.bones[B['thigh'+s]],sh=this.bones[B['shin'+s]],ft=this.bones[B['foot'+s]],H=v1.setFromMatrixPosition(th.matrixWorld),K=v2.setFromMatrixPosition(sh.matrixWorld),F=v3.setFromMatrixPosition(ft.matrixWorld),keep=ft.getWorldQuaternion(Q()),T0=v4.set(F.x+x,F.y+y,F.z+z),a=H.distanceTo(K),b=K.distanceTo(F),d=Math.min(H.distanceTo(T0),(a+b)*.998),dir=T0.sub(H).normalize(),Tg=dir.clone().multiplyScalar(d).add(H),pole=K.clone().sub(H);pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<1e-6)pole.set(Math.sin(this.pf||0),0,Math.cos(this.pf||0));pole.normalize();
    const ca=Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))),K2=H.clone().addScaledVector(dir,a*ca).addScaledVector(pole,a*Math.sqrt(1-ca*ca));this.aim(th,K.clone().sub(H),K2.sub(H));th.updateMatrixWorld(true);const K3=v2.setFromMatrixPosition(sh.matrixWorld),F3=v3.setFromMatrixPosition(ft.matrixWorld);this.aim(sh,F3.sub(K3).clone(),Tg.sub(K3));sh.updateMatrixWorld(true);sh.getWorldQuaternion(q2);ft.quaternion.copy(q2.invert().multiply(keep));ft.updateMatrixWorld(true)}
  tip(s,out){const h=this.bones[B['hand'+s]],f=this.bones[B['fing'+s]];out.setFromMatrixPosition(h.matrixWorld);v1.setFromMatrixPosition(f.matrixWorld);return out.lerp(v1,1.25)}
  reach(s,target,w){const ua=this.bones[B['uarm'+s]],la=this.bones[B['larm'+s]],ha=this.bones[B['hand'+s]];const S=v1.setFromMatrixPosition(ua.matrixWorld),E=v2.setFromMatrixPosition(la.matrixWorld),Hn=v3.setFromMatrixPosition(ha.matrixWorld);
    const T0=v4.copy(Hn).lerp(target,w),a=S.distanceTo(E),b=E.distanceTo(Hn),d=Math.min(S.distanceTo(T0),(a+b)*.995),dir=T0.sub(S).normalize();const Tg=dir.clone().multiplyScalar(d).add(S);const pole=E.clone().sub(S);pole.y-=.12*w;pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<1e-5)pole.set(0,-1,0);pole.normalize();
    const ca=Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))),E2=S.clone().addScaledVector(dir,a*ca).addScaledVector(pole,a*Math.sqrt(1-ca*ca));this.aim(ua,E.clone().sub(S),E2.clone().sub(S));ua.updateMatrixWorld(true);const E3=v2.setFromMatrixPosition(la.matrixWorld),H3=v3.setFromMatrixPosition(ha.matrixWorld);this.aim(la,H3.sub(E3).clone(),Tg.sub(E3));la.updateMatrixWorld(true)}
  aim(bone,from,to){q1.setFromUnitVectors(from.normalize(),to.normalize());bone.parent.getWorldQuaternion(q2);q3.copy(q2).invert().multiply(q1).multiply(q2);bone.quaternion.premultiply(q3)}
}
export const boneIndex=()=>B; // bone name to its place in Player.bones
export const poseStill=(p,clip,f)=>{p.bones[B.head].scale.setScalar(p.hb||1);sampleInto(clip,f,p.o,true);for(let i=0;i<NB;i++)p.bones[i].quaternion.set(p.o[i*4],p.o[i*4+1],p.o[i*4+2],p.o[i*4+3]);p.bones[0].position.set(p.o[NB*4]*p.k,p.o[NB*4+1]*p.k,p.o[NB*4+2]*p.k);p.root.updateMatrixWorld(true)};
