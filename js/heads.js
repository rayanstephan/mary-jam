// The men's faces, hair, beards and builds: turns an entry of looks.js into a shape, a skin and hair.
// Everything is worked out from one shared body, so 150 different players cost one small file of face sliders (assets/looks.json).
import * as T from 'three';
import {LOOKS} from './looks.js';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let L,LB,REF,WELD;
// ref: where every point of the shared body sits before any slider. Hairlines, beards, sleeves and tattoos are laid out on it.
export function init(looks,G,BIN){
  const t=atob(looks.b64),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);L=looks;LB=u.buffer;delete looks.b64;
  const q=G.arch.m0.parts.body,p=new Uint16Array(BIN,...q.pos);REF=new Float32Array(p.length);for(let i=0;i<p.length;i++)REF[i]=q.lo[i%3]+p[i]/65535*(q.hi[i%3]-q.lo[i%3]);
  const seen=new Map();WELD=new Uint16Array(p.length/3);for(let i=0;i<WELD.length;i++){const k=p[i*3]*4294967296+p[i*3+1]*65536+p[i*3+2];if(!seen.has(k))seen.set(k,i);WELD[i]=seen.get(k)}}
export const base=(arch,part)=>L.base[arch]&&L.base[arch][part];
export const store=()=>LB;
export function browGeo(){const b=L.brow,o=new T.BufferGeometry(),ji=new Uint8Array(b.n*4),jw=new Uint8Array(b.n*4);for(let i=0;i<b.n;i++){ji[i*4]=b.head;jw[i*4]=255}o.setAttribute('uv',new T.BufferAttribute(new Uint16Array(LB,...b.uv),2,true));o.setAttribute('skinIndex',new T.BufferAttribute(ji,4));o.setAttribute('skinWeight',new T.BufferAttribute(jw,4,true));o.setIndex(new T.BufferAttribute(new Uint16Array(LB,...b.index),1));o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3);return o}
// ---------------------------------------------------------------- looks
const SKIN=['#f0cbb4','#e6bb9f','#dbab8b','#cd9872','#bb845d','#a77049','#915c3a','#7b4a2f','#643a25','#4d2b1d','#392018'];
const HAIRS={black:'#15110f',dark:'#211812',brown:'#40291a',light:'#76573a',blond:'#a98450',red:'#7a3516',grey:'#6d6a66'};
// A made-up look for anyone without an entry: fans, the referee, a new player.
function madeUp(name,h){const r=n=>((h>>>n)%97)/97,skin=[1.2,2.4,4.4,5.6,6.8,7.6,8.4][h%7],light=skin<3;return{skin,hair:light?['short','side','messy','short'][(h>>>5)%4]:['fade','curls','buzz','twists','fade'][(h>>>5)%5],beard:['none','stubble','short','goatee','full'][(h>>>8)%5],col:light?['dark','brown','light','brown'][(h>>>11)%4]:'dark',face:{long:r(3)*.6-.1,wide:r(6)*.6-.2,jaw:r(9)*.6-.3,nose:r(12)*.5-.2}}}
export function lookOf(pl,h){const l=pl.look||LOOKS[pl.name]||madeUp(pl.name,h);return{hs:1,bs:1,rec:0,tail:0,up:0,...l,face:l.face||{},on:l.on||{},col:l.col||'dark'}}
export const archOf=(pl,l)=>pl.h>2.07?'m1':l.skin<3?'m2':l.skin<5.5?'m3':'m0';
const tone=s=>{const i=clamp(s,0,10),a=Math.min(9,i|0);const c=new T.Color(SKIN[a]).lerp(new T.Color(SKIN[a+1]),i-a),g=c.r*.3+c.g*.59+c.b*.11;return c.lerp(new T.Color(g,g,g),.1)};
// How far to push each slider.
export function sliders(pl,l,arch,h){const f=l.face,s={},put=(k,v)=>{if(Math.abs(v)>.02)s[k]=(s[k]||0)+v};
  for(const k of['long','wide','jaw','chin','nose','nosew','lips','brow','cheeks','eyes','ears','fore','mouth'])put(k,(f[k]||0)*({long:1,wide:1.05,jaw:1.4,nose:1.2,nosew:1.2}[k]||1.15));
  if(f.age>0)put('age',f.age);put('smile',.22+(h%5)*.05);put('eyes',.35);put('brow',-.3);
  // the shared bodies already lean one way, so only the difference is added
  const want=l.skin<3?.9:l.skin<5.5?.45:0,has={m0:0,m1:.15,m2:.8,m3:.5}[arch];put('cauc',want-has);
  if(l.lb){const b=clamp((l.lb*.4536/(pl.h*pl.h)-24.4)/3.4,-1.2,2);if(b>0){put('heavy',b*.4);put('muscle',b*.42)}else put('lean',-b*.6)}
  return s}
// Adds the sliders to a part's points. Returns true when something moved.
export function shape(part,pos,s){let any=false;for(const k in s){const m=L.morphs[k]&&L.morphs[k][part];if(!m)continue;any=true;const r=new Uint16Array(LB,...m.r),d=new Int8Array(LB,...m.d),w=s[k]*m.q;let j=0;for(let a=0;a<r.length;a+=2)for(let i=r[a]*3,e=r[a+1]*3;i<e;i++)pos[i]+=d[j++]*w}return any}
export function normals(pos,ix,old){const n=new Float32Array(pos.length);for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ax=pos[b]-pos[a],ay=pos[b+1]-pos[a+1],az=pos[b+2]-pos[a+2],bx=pos[c]-pos[a],by=pos[c+1]-pos[a+1],bz=pos[c+2]-pos[a+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;for(const v of[ix[i],ix[i+1],ix[i+2]]){const w=WELD[v]*3;n[w]+=x;n[w+1]+=y;n[w+2]+=z}}
  const o=new Int8Array(pos.length);for(let i=0;i<pos.length/3;i++){const w=WELD[i]*3,l=Math.hypot(n[w],n[w+1],n[w+2]);for(let e=0;e<3;e++)o[i*3+e]=l>1e-12?Math.round(n[w+e]/l*127):old[i*3+e]}return o}
// Skin just under the vest is drawn in a little, so it never pokes through the cloth.
const TUCK={};
export function tuck(arch,pos,nor,J,ji,edge){let t=TUCK[arch];if(!t){t=TUCK[arch]=new Float32Array(pos.length/3);const c=[];for(let i=0;i<J.length/3;i++)c.push(J[i*3],J[i*3+1],J[i*3+2]);for(let i=0;i<t.length;i++){if(REF[i*3+1]<1.55||REF[i*3+1]>1.95||Math.abs(REF[i*3])>.26)continue;let b=1;for(let k=0;k<c.length;k+=3){const x=c[k]-pos[i*3],y=c[k+1]-pos[i*3+1],z=c[k+2]-pos[i*3+2],d=x*x+y*y+z*z;if(d<b)b=d}t[i]=(REF[i*3+1]>1.76?.020:.012)*(1-sst(.010,.036,Math.sqrt(b)))}}
  for(let i=0;i<t.length;i++)if(t[i])for(let e=0;e<3;e++)pos[i*3+e]-=nor[i*3+e]/127*t[i]}
// Lets the waistband out so that it sits over the shirt and shorts all the way round, whatever the build. b: waistband, others: the clothes under it (all already shaped).
export function belt(b,others){const N=48,cloth=new Float32Array(N),band=new Float32Array(N);let lo=9,hi=-9,zc=0;for(let i=0;i<b.length;i+=3){lo=Math.min(lo,b[i+1]);hi=Math.max(hi,b[i+1]);zc+=b[i+2]*3/b.length}
  const bin=(x,z)=>((Math.atan2(x,z)/6.28318+1)%1)*N,max=(a,k,r)=>{k=(k+N)%N;if(r>a[k])a[k]=r};
  for(let i=0;i<b.length;i+=3){const k=Math.floor(bin(b[i],b[i+2]-zc)),r=Math.hypot(b[i],b[i+2]-zc);for(const d of[-1,0,1])max(band,k+d,r)}
  for(const o of others)for(let i=0;i<o.length;i+=3){if(o[i+1]<lo-.02||o[i+1]>hi+.03)continue;const k=Math.floor(bin(o[i],o[i+2]-zc)),r=Math.hypot(o[i],o[i+2]-zc);for(const d of[-2,-1,0,1,2])max(cloth,k+d,r)}
  let out=cloth.map((r,k)=>r&&band[k]?Math.min(.09,Math.max(0,r+.005-band[k])):0);for(let n=0;n<3;n++)out=out.map((v,k)=>(out[(k+N-1)%N]+2*v+out[(k+1)%N])/4);
  for(let i=0;i<b.length;i+=3){const x=b[i],z=b[i+2]-zc,f=bin(x,z)-.5,k=Math.floor(f),t=f-k,e=out[(k+N)%N]*(1-t)+out[(k+1)%N]*t,r=Math.hypot(x,z)||1;b[i]+=x/r*e;b[i+2]+=z/r*e}}
export function edges(ix,n){const m=new Map(),o=new Uint8Array(n);for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){const a=ix[i+e],b=ix[i+(e+1)%3],k=Math.min(a,b)*65536+Math.max(a,b);m.set(k,(m.get(k)||0)+1)}for(const[k,c]of m)if(c===1){o[k/65536|0]=1;o[k%65536]=1}return o}
export const refAttr=()=>new T.BufferAttribute(REF,3);
// ---------------------------------------------------------------- where hair grows, written once for the page and once for the graphics card
// Metres on the shared body: eyes at 2.108, mouth 2.034, chin 1.97, crown 2.24; the ears sit at about z .05.
const GLSL=`
uniform vec4 uCut; // hairline height, how far it has receded, side fade start, side fade end
uniform vec4 uBrd; // moustache, goatee, cheeks, how thick
float sm(float a,float b,float x){return smoothstep(a,b,x);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
// distance inside the hairline, in metres; negative outside it
float scalp(vec3 p){float x=abs(p.x),line=uCut.x+uCut.y*(.012+.02*sm(.015,.05,x))-.010*sm(.05,.075,x)+.003*sm(.03,0.,x);
  float front=p.y-line,side=.094+.016*sm(2.10,2.16,p.y)-.010*uCut.y-p.z,d=max(front,side);
  float low=p.y-mix(2.018,2.074,sm(.025,.05,p.z));d=min(d,low);
  vec2 e=(vec2(p.z,p.y)-vec2(.046,2.09))/vec2(.026,.037);if(x>.07)d=min(d,(length(e)-1.)*.026);return d;}
float beard(vec3 p){float x=abs(p.x),top=mix(2.086,2.046,sm(.085,.150,p.z))+.008*sm(.155,.182,p.z);
  float a=min(top-p.y,p.y-mix(1.975,1.952,sm(.05,.13,p.z)));a=min(a,p.z-.070-.03*sm(.078,.086,x)*sm(2.045,2.06,p.y));float cheek=a-(1.-uBrd.z)*1.;
  float chin=min(min(.0225-x+.010*sm(2.02,1.99,p.y),2.040-p.y),p.z-.135);chin=min(chin,p.y-1.955);float g=chin-(1.-uBrd.y);
  float mst=min(min(2.0585-p.y-.18*max(0.,x-.010),p.y-2.018),.0325-x);mst=min(mst,p.z-.12)-(1.-uBrd.x);
  float d=max(max(cheek,g),mst);
  vec2 l=(vec2(x,p.y)-vec2(0.,2.0335))/vec2(.0275,.0165);if(p.z>.1)d=min(d,(length(l)-1.)*.016);
  vec2 s=(vec2(x,p.y)-vec2(.017,2.0135))/vec2(.010,.005);if(p.z>.15)d=min(d,mix((length(s)-1.)*.006,.02,uBrd.w));
  return d;}
`;
const V3=(x,y,z)=>[x,y,z];
function scalpAt(cut,x,y,z){x=Math.abs(x);const line=cut[0]+cut[1]*(.012+.02*sst(.015,.05,x))-.010*sst(.05,.075,x),side=.094+.016*sst(2.10,2.16,y)-.010*cut[1]-z;let d=Math.max(y-line,side);d=Math.min(d,y-(2.018+.056*sst(.025,.05,z)));if(x>.07)d=Math.min(d,(Math.hypot((z-.046)/.026,(y-2.09)/.037)-1)*.026);return d}
function beardAt(b,x,y,z){x=Math.abs(x);const top=2.086-.04*sst(.085,.150,z)+.008*sst(.155,.182,z);let a=Math.min(top-y,y-(1.975-.023*sst(.05,.13,z)),z-.070-.03*sst(.078,.086,x)*sst(2.045,2.06,y))-(1-b[2]);const ch=Math.min(.0225-x+.010*(1-sst(1.99,2.02,y)),2.040-y,z-.135,y-1.955)-(1-b[1]),ms=Math.min(2.0585-y-.18*Math.max(0,x-.010),y-2.018,.0325-x,z-.12)-(1-b[0]);let d=Math.max(a,ch,ms);if(z>.1)d=Math.min(d,(Math.hypot(x/.0275,(y-2.0335)/.0165)-1)*.016);return d}
// ---------------------------------------------------------------- skin
// Average colour of each skin picture's face, so a player's own tone can replace it.
const AVG={skin_mA:[.1,.041,.0225],skin_mC:[.66,.40,.275]};
const CUT={bald:[2.176,.6,2.1,2.16],buzz:[2.176,0,2.055,2.10],fade:[2.176,0,2.075,2.165],curls:[2.176,0,2.08,2.165],afro:[2.176,0,2.03,2.06],hightop:[2.177,0,2.09,2.17],twists:[2.177,0,2.08,2.165],locs:[2.178,0,2.05,2.09],cornrows:[2.178,0,2.05,2.10],bun:[2.178,0,2.05,2.1],short:[2.174,0,2.05,2.13],side:[2.174,0,2.05,2.13],messy:[2.174,0,2.05,2.12],long:[2.174,0,2.03,2.05]};
const BRD={none:[0,0,0,0,0],stubble:[1,1,1,0,.34],moustache:[1,0,0,1,.85],goatee:[1,1,0,0,.95],short:[1,1,1,0,.93],full:[1,1,1,1,.97],big:[1,1,1,1,1]};
export function skinMaterial(std,TX,l,arch){
  const pic=l.skin<3.2?'skin_mC':'skin_mA',t=tone(l.skin),a=AVG[pic],cut=[...CUT[l.hair]||CUT.short];cut[1]=Math.max(cut[1],l.rec);const b=(BRD[l.beard]||BRD.none).slice(),hc=new T.Color(HAIRS[l.col]||HAIRS.dark),on=l.on,ink=on.ink||0;
  if(l.skin<3.2&&l.beard==='full'){b[3]=.15;b[4]=.86}
  const u=l.u={uCut:{value:new T.Vector4(...cut)},uBrd:{value:new T.Vector4(...b)},uTone:{value:new T.Vector3(t.r/a[0],t.g/a[1],t.b/a[2])},uFlat:{value:new T.Vector3(t.r,t.g,t.b)},uHair:{value:hc},uDen:{value:new T.Vector4(l.hair==='bald'?.16:l.hair==='buzz'?.9:l.hair==='cornrows'?0:1,b[4],l.hair==='cornrows'?1:0,l.skin/10)},uInk:{value:new T.Vector2(ink>=1.4||ink>0&&ink<1?ink:ink,ink>=1.4?ink:ink*.35)},uSlL:{value:new T.Vector4(0,0,0,0)},uSlR:{value:new T.Vector4(0,0,0,0)},uLeg:{value:new T.Vector4(0,0,0,0)},fBump:{value:TX.face_bump}};
  const col=(k,c)=>{if(c){const q=new T.Color(c);u[k].value.set(q.r,q.g,q.b,1)}};col('uSlL',on.sleeveL);col('uSlR',on.sleeveR);col('uLeg',on.legs);
  const m=std({map:TX[pic],roughness:.55,envMapIntensity:.7});m.customProgramCacheKey=()=>'man';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='attribute vec3 ref;varying vec3 vRef;uniform vec4 uSlL,uSlR,uLeg;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRef=ref;{float ar=dot(ref-vec3(sign(ref.x)*.239,1.822,.025),vec3(sign(ref.x)*.66,-.751,.015));float k=(ref.x>0.?uSlL.a:uSlR.a)*step(.2,abs(ref.x))*step(1.3,ref.y)*smoothstep(.13,.17,ar);k=max(k,uLeg.a*step(ref.y,1.3)*smoothstep(.27,.31,ref.y));transformed+=objectNormal*k*.005;}');
    s.fragmentShader='varying vec3 vRef;uniform sampler2D fBump;uniform vec3 uTone,uFlat,uHair;uniform vec4 uDen,uSlL,uSlR,uLeg;uniform vec2 uInk;vec2 fUv;float fK,vCloth,vHairy;\n'+GLSL+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 p=vRef;float px=max(length(fwidth(p)),1e-5);bool head=p.y>1.93&&abs(p.x)<.13;
 fUv=vec2((vMapUv.x-.70)/.30,(vMapUv.y-.335)/.30);vec2 fe=smoothstep(vec2(0.),vec2(.05),fUv)*smoothstep(vec2(0.),vec2(.05),1.-fUv);fK=fe.x*fe.y;vCloth=0.;vHairy=0.;
 vec3 c=diffuseColor.rgb*uTone;
 // keep the picture's shading but calm its strongest swings, which would blotch on a lighter tone
 float lm=dot(c,vec3(.3,.59,.11)),lt=dot(uFlat,vec3(.3,.59,.11));c*=pow(clamp(lm/lt,.05,4.),-.35);
 float palm=smoothstep(1.6,2.6,lm/lt)*step(.6,abs(p.x));c=mix(c,uFlat*vec3(1.5,1.35,1.25)+vec3(.05,.03,.02),palm*.7);
 if(head){
  float r=sm(2.165,2.185,p.y)*0.;
  // lips and cheeks a touch redder, eyelids a touch darker
  float lip=sm(1.,.72,length((vec2(p.x,p.y-2.0322))/vec2(.0285,.0172)))*step(.17,p.z);c=mix(c,uFlat*mix(vec3(.92,.56,.52),vec3(.72,.55,.55),uDen.w)*(.55+.45*min(lm/lt,1.4)),lip*.75);
  c*=1.+.10*vec3(1.,-.25,-.2)*exp(-pow((abs(p.x)-.048)/.02,2.)-pow((p.y-2.066)/.018,2.))*(1.-uDen.w*.7);
  c*=1.+.035*(vn(p*230.)-.5)+.05*(vn(p*60.)-.5);
  // hair and beard close to the skin
  // the picture has its own painted hair: cover it with plain skin first
  c=mix(c,uFlat*(.94+.1*vn(p*90.)),sm(-.034,-.012,scalp(p))*sm(2.105,2.135,p.y+.03*step(p.z,.09)));
  float g=vn(p*vec3(1150.,1150.,1150.)),fine=sm(.0016,.0004,px),st=mix(.72,sm(.25,.62,g),fine);
  float d=scalp(p),e=max(.0016,px*1.2),k=sm(-e,e,d+(g-.5)*.003*fine)*uDen.x*mix(.12,1.,sm(uCut.z,uCut.w,p.y));
  if(uDen.z>.5){float a=atan(p.x,p.y-2.112),w=a*6.4+.0;float row=abs(fract(w)-.5)*2.;k=sm(-e,e,d)*mix(.15,1.,sm(uCut.z,uCut.w,p.y))*mix(.35,1.,sm(.93,.75,row));}
  float bd=beard(p),q=sm(-e,e+mix(.012,.0035,sm(.3,.8,uDen.y)),bd+(vn(p*420.)-.5)*.004)*uDen.y*mix(.55,1.,sm(0.,.009,bd+.01*step(2.03,p.y)*step(.15,p.z)));
  float h=clamp(max(k*mix(.82,1.,st),q*mix(.3,1.12,st)),0.,1.);vHairy=h;c=mix(c,uHair*mix(.95,mix(.95,.5,sm(.25,.4,uDen.w)),sm(.0,.6,q-k)),h);
 }else if(p.y>1.3&&abs(p.x)>.2){
  float s=sign(p.x);vec3 S=vec3(s*.239,1.822,.025);float ar=dot(p-S,vec3(s*.66,-.751,.015));vec4 sl=s>0.?uSlL:uSlR;float amt=s>0.?uInk.x:uInk.y;
  float hand=dot(p-vec3(s*.463,1.567,.03),vec3(s*.492,-.483,.723))/.348;
  if(amt>0.){float cov=sm(-.05,.02,ar)*sm(.94,.84,hand);cov*=amt<.9?sm(.22,.16,ar):1.;vec3 q=p*34.;q+=2.2*vec3(vn(q*.7),vn(q*.7+9.),vn(q*.7+4.));float a=vn(q),b2=vn(q*2.3+7.),ln=sm(.075,.02,abs(a-.5))+sm(.10,.03,abs(b2-.52))*.8+sm(.62,.8,vn(q*.6+3.))*.75;
   c=mix(c,c*vec3(.22,.25,.29)+vec3(.004,.006,.008),clamp(ln,0.,1.)*cov*min(.85,.45+amt*.22));}
  float k=sl.a*sm(.150,.152,ar)*sm(.97,.965,hand);if(k>.5){c=sl.rgb*(.92+.08*sin(p.y*2400.)*sm(.002,.0005,px))+.004;vCloth=1.;}
 }else if(p.y<1.3&&uLeg.a>.5&&p.y>.29){c=uLeg.rgb+.004;vCloth=1.;}
 diffuseColor.rgb=c;}`)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec2 dx=dFdx(fUv),dy=dFdy(fUv);float h0=texture2D(fBump,fUv).r,hx=texture2D(fBump,fUv+dx).r-h0,hy=texture2D(fBump,fUv+dy).r-h0;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gr*.0007),fK*step(1e-12,abs(dt))));}')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.44+.2*texture2D(fBump,fUv).r,fK);roughnessFactor=mix(roughnessFactor,.85,max(vHairy*.9,vCloth));')
    .replace('#include <opaque_fragment>','float rf=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=diffuseColor.rgb*rf*.45*vec3(1.,.92,.85)*(1.-vHairy);\n#include <opaque_fragment>')
    .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','vec3 wr=vec3(.26,.17,.13);reflectedLight.directDiffuse+=clamp((vec3(dot(geometryNormal,directLight.direction))+wr)/(1.+wr),0.,1.)*directLight.color*BRDF_Lambert(material.diffuseColor);'))};
  return m}
// ---------------------------------------------------------------- hair
// Short hair and beards are a stack of thin layers standing off the skin, each showing only the strands that reach it.
// kind: 0 curls, 1 straight strands, 2 twists, 3 braided rows
const KIND={buzz:0,fade:0,curls:0,afro:0,hightop:0,twists:2,locs:2,cornrows:3,short:1,side:1,messy:1,long:1,bun:1};
const no=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const vno=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),e=t=>t*t*(3-2*t),a=e(x-X),b=e(y-Y),c=e(z-Z),m=(p,q,k)=>p+(q-p)*k;return m(m(m(no(X,Y,Z),no(X+1,Y,Z),a),m(no(X,Y+1,Z),no(X+1,Y+1,Z),a),b),m(m(no(X,Y,Z+1),no(X+1,Y,Z+1),a),m(no(X,Y+1,Z+1),no(X+1,Y+1,Z+1),a),b),c)};
const bandAt=(y,z)=>y-(2.158+(z-.055)*.17); // height above the middle of a headband
// How long the hair is at a point of the head, and which way it is combed.
function length(l,x,y,z,n){const s=l.hs,up=clamp((y-2.10)/.14,0,1),top=sst(2.155,2.20,y),side=1-top,ff=sst(.10,.17,z);let h=0,c=[0,0,0];
  switch(l.hair){
    case'buzz':h=.0026*s;break;
    case'fade':h=(.0025+.0085*top)*s*sst(2.075,2.13,y);break;
    case'curls':h=(.004+.024*sst(2.13,2.20,y))*s*sst(2.08,2.13,y);break;
    case'afro':{ // a ball of hair around the skull
      const qx=x,qy=y-2.145,qz=z-.045,q=Math.hypot(qx,qy,qz);h=clamp(.082+.080*s-q*(1-.12*ff),.012,.12)*(.3+.7*sst(2.03,2.09,y));if(l.on.band)h=bandAt(y,z)<0?Math.min(h,.018):h*(.35+.65*sst(.02,.075,bandAt(y,z)));break}
    case'hightop':h=(.0025+.036*sst(2.165,2.195,y))*s*sst(2.08,2.13,y);break;
    case'twists':h=(.005+.026*sst(2.13,2.19,y))*Math.min(1.7,s)*sst(2.08,2.13,y);break;
    case'cornrows':h=.0085*sst(2.05,2.09,y);break;
    case'locs':h=.013*sst(2.06,2.10,y);break;
    case'short':h=(.005+.017*sst(2.13,2.20,y))*(.35+.65*s);c=[x*.10+Math.sin(x*160+z*50)*.004*top,-.004*side,.014*s*top*(ff>.5?1:.7)];break;
    case'bun':h=.0065;c=[-x*.05,.004*side,-.010];break;
    case'side':h=(.006+.017*sst(2.13,2.19,y))*(.4+.6*s);c=[.034*s*(x>-.035?1:-.8)*top,-.012*side-(Math.abs(x+.035)>.05?.012*top:0)-.010*ff,.020*s*top*(ff>.4?1:-.3)];break;
    case'messy':{const a=vno(x*28+3,y*28,z*28)*6.28*1.5;h=(.007+.022*sst(2.12,2.19,y))*(.4+.6*s);c=[Math.cos(a)*.020*top*s+x*.1,-.012*side-.012*ff,Math.sin(a)*.014*top*s+.020*ff*s];break}
    case'long':{const bk=1-sst(.03,.11,z);h=(.016+.014*top)*(.5+.5*s);c=[x*.10+Math.sin(z*90+y*60)*.007+.020*top*(x>-.02?1:-1)*ff,-.045*s*(1-.75*top)-.012*bk,-.035*s*(top*.8+.2)+(z>.1?-.02:0)];break}
  }
  if(l.on.band){const b=Math.abs(bandAt(y,z)),k=sst(.020,.034,b);h=Math.min(h,.0015)+Math.max(0,h-.0015)*k;c=c.map(v=>v*k)}
  return[h,c]}
const beardLen=(l,x,y,z)=>{const low=1-sst(1.99,2.04,y),fr=sst(.09,.16,z);switch(l.beard){case'short':return 0;case'goatee':case'moustache':return(.0014+.0024*low)*l.bs;case'full':return(.0024+.0065*low*(.4+.6*fr))*l.bs;case'big':return(.004+.010*(1-sst(2.035,2.05,y))+.052*low*(.35+.65*fr))*l.bs;default:return 0}};
let hairN=0;
function hairMaterial(std,l,kind,len,bead){const hc=l.u.uHair.value,col=bead&&l.bcol?new T.Color(HAIRS[l.bcol]):hc,light=hc.r+hc.g+hc.b>.12,m=std({color:col,roughness:kind===1?.72:.88,envMapIntensity:.45,side:T.DoubleSide});
  const u={uCut:l.u.uCut,uBrd:l.u.uBrd,uK:{value:12},uLie:{value:kind===1?.8:0},uKind:{value:new T.Vector4(kind,bead?1:0,len,kind===2?(l.hair==='locs'?88:72/Math.max(.8,Math.min(1.3,l.hs))):0)},uSide:{value:new T.Vector2(l.hair==='afro'||l.hair==='long'||l.hair==='cornrows'?0:1,light?1:0)}};m.userData.u=u;m.customProgramCacheKey=()=>'hair';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='attribute vec3 ref,out0,comb;attribute float lay;uniform float uK,uLie;varying vec3 vRef,vOut;varying float vL;\n'+s.vertexShader.replace('#include <begin_vertex>','vL=(lay+1.)/uK;vRef=ref;vec3 off=out0*(1.-(1.-vL)*(1.-vL)*uLie-(1.-uLie)*(1.-vL))+comb*pow(vL,1.6);vOut=ref+off;vec3 transformed=position+off;');
    s.fragmentShader='varying vec3 vRef,vOut;varying float vL;uniform vec4 uKind;uniform vec2 uSide;\n'+GLSL+s.fragmentShader.replace('#include <map_fragment>',`
{vec3 p=vRef;float px=max(length(fwidth(p)),1e-5),near=sm(.0022,.0006,px),d=uKind.y>.5?beard(p):scalp(p),keep=1.,sh=1.;
 float edge=vn(p*420.);d+=(edge-.5)*.002-vL*.0012;if(d<0.)discard;
 if(uKind.y>.5&&vn(p*760.+3.)>.25+d*mix(70.,190.,uBrd.w))discard;
 if(uKind.x>.5&&uKind.x<1.5&&uKind.y<.5&&mix(.5,vn(p*620.+3.),near)>.22+d*75.)discard;
 if(uKind.y<.5&&uSide.x>.5&&mix(.55,vn(p*980.),near)>1.25*sm(uCut.z-.01,uCut.w,p.y)+.12)discard;
 if(uKind.x<.5){ // tight curls: small coils in clumps
  float f=uKind.z>.014?300.:560.;vec3 q=vOut*f;q+=1.6*vec3(vn(q*.45),vn(q*.45+7.),vn(q*.45+3.));float a=abs(vn(q)-.5)*2.,cl=vn(p*(uKind.z>.014?115.:190.)),b=vn(p*48.);
  float topc=uKind.z>.03?mix(.86,1.,cl)*mix(.92,1.,b):mix(.62,1.,cl)*mix(.86,1.,b);if(uKind.z>.006&&vL>topc)discard;
  float hole=mix(.10,.62,vL*vL)+(uKind.y>.5&&uKind.z<.007?.22:0.);if(near>.02&&a<hole*near*.9)discard;sh=mix(.45,1.6,vL*vL)*mix(.6,1.35,cl)*mix(1.,.55+.9*a,near);
 }else if(uKind.x<1.5){ // straight strands, gathered in locks and streaked the way they are combed
  vec3 q=p*520.;vec3 c=floor(q);float id=vn(p*330.),lk=vn(p*vec3(150.,60.,60.)+vn(p*40.)*2.),r=1.-vn(p*vec3(760.,560.,560.));
  if(vL>mix(.62,1.,id)*mix(.5,1.,sm(.2,.75,lk)))discard;if(near>.02&&r>mix(.86,.40,vL*vL)/max(near,.45))discard;
  float st=vn(vec3(vOut.x*900.,vOut.y*130.,vOut.z*90.)+vn(p*60.)*3.);sh=mix(.34,1.3,vL)*mix(.45,1.75,mix(.5,st,near))*mix(.55,1.25,lk);
 }else if(uKind.x<2.5){ // twists: every little square of hair rolled into one
  vec3 q=p*uKind.w;vec3 c=floor(q);float best=9.,id=0.;for(int i=0;i<8;i++){vec3 g=c+vec3(i&1,(i>>1)&1,(i>>2)&1)*sign(fract(q)-.5+1e-5);vec3 o=g+.5+.55*(vec3(h31(g),h31(g+5.),h31(g+9.))-.5);float r=length(q-o);if(r<best){best=r;id=h31(g+2.);}}
  float lm=mix(.7,1.,id);if(vL>lm)discard;float rr=mix(.60,.34,vL);if(best>rr)discard;float w=sin(vL*uKind.z*900.+atan(q.x-c.x-.5,q.z-c.z-.5)*2.);sh=mix(.4,1.2,vL)*(1.-.45*best/rr)*mix(1.,.8+.35*w,near);
 }else{ // rows braided back from the hairline
  float a=atan(p.x,p.y-2.112)*6.4,row=(fract(a)-.5)*2.,al=atan(p.y-2.10,p.z-.055)*.1;float w=al*420.+abs(row)*2.6;float bump=.72+.28*sin(w);if(vL>sqrt(max(0.,1.-row*row*1.35))*bump)discard;sh=mix(.35,1.15,vL)*mix(.75,1.15,bump*bump);}
 diffuseColor.rgb*=sh;}`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal+(vec3(vn(vOut*380.),vn(vOut*380.+11.),vn(vOut*380.+23.))-.5)*(uKind.x<.5?1.1:uKind.x<1.5?.35:.6)*smoothstep(.0022,.0006,length(fwidth(vRef))));')
    .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,outgoingLight*1.0,0.);\n#include <opaque_fragment>')};
  return m}
const LAY=new T.InstancedBufferAttribute(Float32Array.from({length:40},(_,i)=>i),1);
// g: the finished body. Makes the layered hair (or beard) mesh's shape.
function shells(g,l,bead){
  const P=g.attributes.position.array,N=g.attributes.normal.array,ix=g.index.array,cut=l.u.uCut.value.toArray(),b=l.u.uBrd.value.toArray(),D=new Float32Array(P.length/3).fill(-1),n=D.length;
  for(let i=0;i<n;i++){const x=REF[i*3],y=REF[i*3+1],z=REF[i*3+2];if(y<1.94||Math.abs(x)>.13)continue;if(bead&&Math.abs(x)<.036&&z<.162-Math.max(0,Math.abs(x)-.018)*.9&&y>1.998&&z>.03)continue;D[i]=bead?Math.min(beardAt(b,x,y,z),l.beard==='goatee'?2.019-y:1):scalpAt(cut,x,y,z)}
  const id=new Int32Array(n).fill(-1),use=[],ox=[];let far=0;for(let i=0;i<ix.length;i+=3){const a=ix[i],b2=ix[i+1],c=ix[i+2];if(Math.max(D[a],D[b2],D[c])<-.003||Math.min(D[a],D[b2],D[c])<-.03)continue;for(const v of[a,b2,c]){if(id[v]<0){id[v]=use.length;use.push(v)}ox.push(id[v])}}
  if(!use.length)return null;
  const m=use.length,pos=new Float32Array(m*3),nor=new Int8Array(m*3),ref=new Float32Array(m*3),out=new Float32Array(m*3),cmb=new Float32Array(m*3),ji=new Uint8Array(m*4),jw=new Uint8Array(m*4),JI=g.attributes.skinIndex.array,JW=g.attributes.skinWeight.array;
  use.forEach((v,i)=>{for(let e=0;e<3;e++){pos[i*3+e]=P[v*3+e];nor[i*3+e]=N[v*3+e];ref[i*3+e]=REF[v*3+e]}for(let e=0;e<4;e++){ji[i*4+e]=JI[v*4+e];jw[i*4+e]=JW[v*4+e]}
    const x=REF[v*3],y=REF[v*3+1],z=REF[v*3+2];let h,c=[0,0,0],nx=N[v*3]/127,ny=N[v*3+1]/127,nz=N[v*3+2]/127;
    // outwards from the skull rather than off every bump, so ears and folds don't comb the hair
    const rx=x/.085,ry=(y-2.13)/.11,rz=(z-.055)/.115,rl=Math.hypot(rx,ry,rz)||1;
    if(bead){h=beardLen(l,x,y,z);if(l.beard==='big')c=[0,-.022*(1-sst(1.99,2.03,y))*l.bs,.006]}
    else{[h,c]=length(l,x,y,z);nx=nx*.35+rx/rl*.65;ny=ny*.35+ry/rl*.65;nz=nz*.35+rz/rl*.65;
      if(l.hair==='hightop'){const t=sst(2.165,2.2,y);ny+=t*1.6;nx*=1-.5*t;nz*=1-.5*t}
      h*=sst(-.004,.007,D[v])*.75+.25}
    const q=Math.hypot(nx,ny,nz)||1;out[i*3]=nx/q*h;out[i*3+1]=ny/q*h;out[i*3+2]=nz/q*h;for(let e=0;e<3;e++)cmb[i*3+e]=c[e];far=Math.max(far,h)});
  const o=new T.InstancedBufferGeometry(),at=(k,a,s,z)=>o.setAttribute(k,new T.BufferAttribute(a,s,z));at('position',pos,3);at('normal',nor,3,true);at('ref',ref,3);at('out0',out,3);at('comb',cmb,3);at('skinIndex',ji,4);at('skinWeight',jw,4,true);o.setAttribute('lay',LAY);o.setIndex(ox);o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3);return[o,far]}
// Locs and braids: ropes that start on the scalp and hang, kept off the head, neck and face.
function ropes(g,l,rnd){
  const P=g.attributes.position.array,H=[];for(let i=0;i<P.length/3;i++){const x=REF[i*3],y=REF[i*3+1],z=REF[i*3+2];if(y<1.94||Math.abs(x)>.13)continue;const d=scalpAt(l.u.uCut.value.toArray(),x,y,z);if(d>.004)H.push([P[i*3],P[i*3+1],P[i*3+2],x,y,z])}
  const locs=l.hair==='locs',roots=[],gap=locs?.0145:.013,want=locs?120:10;for(let t=0;t<9000&&roots.length<want;t++){const r=H[rnd()*H.length|0];if(!r||!locs&&(r[4]>2.055||r[5]>.02)||locs&&!l.up&&r[5]>.10)continue;if(locs&&l.on.band&&Math.abs(bandAt(r[4],r[5]))<.02)continue;if(roots.every(q=>Math.hypot(q[0]-r[0],q[1]-r[1],q[2]-r[2])>gap))roots.push(r)}
  let cx=0,cy=0,cz=0,ns=0;for(const r of H){cx+=r[0];cz+=r[2];ns++}cx/=ns;cz/=ns;const top=Math.max(...H.map(r=>r[1])),dy=top-2.24,S=15,E=5,pos=[],nor=[],uv=[],ix=[];
  // an egg around the skull and a pillar around the neck keep the ropes outside
  const push=p=>{let ex=.094,ey=.115,ez=.122,q=Math.hypot((p[0]-cx)/ex,(p[1]-2.128-dy)/ey,(p[2]-.058)/ez);if(q<1){const k=1/q;p[0]=cx+(p[0]-cx)*k;p[1]=2.128+dy+(p[1]-2.128-dy)*k;p[2]=.058+(p[2]-.058)*k}
    if(p[1]<2.06+dy){const r=Math.hypot(p[0]-cx,(p[2]-.035)),m=.086+.03*sst(2.02,1.93,p[1]);if(r<m){p[0]=cx+(p[0]-cx)*m/r;p[2]=.035+(p[2]-.035)*m/r}}
    if(p[2]>.115&&p[1]<2.165+dy){const s=Math.sign(p[0]-cx)||1,w=.088;if(Math.abs(p[0]-cx)<w&&p[1]<2.15+dy){p[0]+=(s*w-(p[0]-cx))*.35;p[2]-=.004}}return p};
  roots.forEach((r,ri)=>{const knot=l.up&&locs&&(r[4]>2.17||r[5]<.0&&ri%3),len=locs?(.085+.075*l.hs)*(.8+.4*rnd()):.03+.10*l.tail,step=len/(S-1),rad=locs?.0056:.0052;let d=[(r[3]/.085)*.9,(r[4]-2.12)/.11*.35-.1,(r[5]-.055)/.12*.8+(locs?-.25:-.3)];const pts=[[r[0]-d[0]*.004,r[1]-d[1]*.004,r[2]-d[2]*.004]];
    let p=[r[0],r[1],r[2]];const a=rnd()*6.28,kx=cx+(rnd()-.5)*.03,ky=top+.014,kz=.012;
    for(let k=1;k<S;k++){const t=k/(S-1);if(knot){const s=sst(0,.45,t);if(t<.45){const q=t/.45;p=push([r[0]+(kx-r[0])*q,r[1]+(ky-r[1])*q,r[2]+(kz-r[2])*q])}else{const u=(t-.45)/.55*(.7+.6*l.hs);p=[kx+Math.cos(a)*.060*u,ky+.034*u-.11*u*u,kz-.05*u+Math.sin(a)*.045*u]}pts.push(p.slice());continue}
      d[1]-=step*(locs?95:80)*(.5+t);const q=Math.hypot(...d);d=d.map(v=>v/q);p=push(p.map((v,e)=>v+d[e]*step));if(k>1)d=p.map((v,e)=>v-pts[k-1][e]).map(v=>v/step);pts.push(p.slice())}
    const b0=pos.length/3;for(let k=0;k<S;k++){const A=pts[Math.max(0,k-1)],B=pts[Math.min(S-1,k+1)],tn=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],tl=Math.hypot(...tn)||1;let u=[tn[2]/tl,0,-tn[0]/tl],ul=Math.hypot(...u);if(ul<.05)u=[1,0,0],ul=1;u=u.map(v=>v/ul);const w=[tn[1]/tl*u[2]-tn[2]/tl*u[1],tn[2]/tl*u[0]-tn[0]/tl*u[2],tn[0]/tl*u[1]-tn[1]/tl*u[0]],R=rad*(.85+.3*Math.abs(Math.sin(ri+k*1.7)))*(k===S-1?.45:1);
      for(let e=0;e<E;e++){const an=e/E*6.283,c=Math.cos(an),s=Math.sin(an),n=[u[0]*c+w[0]*s,u[1]*c+w[1]*s,u[2]*c+w[2]*s];pos.push(pts[k][0]+n[0]*R,pts[k][1]+n[1]*R,pts[k][2]+n[2]*R);nor.push(...n);uv.push(e/E+ri,k*step*100);if(k<S-1){const i=b0+k*E+e,j=b0+k*E+(e+1)%E;ix.push(i,i+E,j,j,i+E,j+E)}}}});
  return{pos,nor,uv,ix}}
// ---------------------------------------------------------------- putting it on
export function dress(pl,l,g,B,std,add,h,lite){
  const out=[],head=B.head,rigid=(pos,nor,ix,uv)=>{const o=new T.BufferGeometry(),n=pos.length/3,ji=new Uint8Array(n*4),jw=new Uint8Array(n*4);for(let i=0;i<n;i++){ji[i*4]=head;jw[i*4]=255}o.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));o.setAttribute('normal',new T.BufferAttribute(new Float32Array(nor),3));if(uv)o.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));o.setAttribute('skinIndex',new T.BufferAttribute(ji,4));o.setAttribute('skinWeight',new T.BufferAttribute(jw,4,true));o.setIndex(ix);o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3);return o};
  let s=(h||1)%2147483647;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  const layered=(bead,kind)=>{const r=shells(g,l,bead);if(!r)return;const[o,len]=r,m=hairMaterial(std,l,kind,len,bead),u=m.userData.u,most=Math.round(clamp(6+len*620,6,38)),mesh=add(o,m,false);o.instanceCount=lite?Math.min(8,most):most;u.uK.value=o.instanceCount;
    // fewer layers when far away, all of them in a close-up
    if(!lite)mesh.onBeforeRender=(ren,sc,cam)=>{const e=mesh.skeleton.bones[head].matrixWorld.elements,c=cam.matrixWorld.elements,d=Math.hypot(e[12]-c[12],e[13]-c[13],e[14]-c[14])*(cam.fov||30)/30,k=clamp(Math.round(most*3.2/d),Math.min(most,len>.015?7:4),most);if(k!==u.uK.value){u.uK.value=o.instanceCount=k;m.uniformsNeedUpdate=true}else if(o.instanceCount!==k)o.instanceCount=k};
    out.push(mesh)};
  const kd=KIND[l.hair];if(kd!==undefined)layered(false,kd);
  if(beardLen(l,0,2,.15)>0&&!(lite&&l.beard!=='big'))layered(true,0);
  if(l.hair==='locs'||l.hair==='cornrows'&&l.tail>0){const r=ropes(g,l,rnd);if(r.ix.length){const m=std({color:l.u.uHair.value.clone().multiplyScalar(1.5),roughness:.85,envMapIntensity:.45});m.defines={USE_UV:''};m.customProgramCacheKey=()=>'rope';m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','{float a=fract(vUv.x)*6.2832,w=sin(vUv.y*'+(l.hair==='locs'?'9.':'14.')+'+a*2.);diffuseColor.rgb*=.75+.4*w;}')};out.push(add(rigid(r.pos,r.nor,r.ix,r.uv),m,true))}}
  if(l.hair==='bun'){const P=g.attributes.position.array;let y=0,z=0,b=9;for(let i=0;i<P.length/3;i++){const d=Math.hypot(REF[i*3],REF[i*3+1]-2.205,REF[i*3+2]+.018);if(d<b){b=d;y=P[i*3+1];z=P[i*3+2]}}
    const k=new T.IcosahedronGeometry(1,3),a=k.attributes.position,pos=[],R=.024+.008*l.hs;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),w=1+.09*Math.sin(Math.atan2(Y,X)*3+Z*7);pos.push(X*R*1.05*w,y+.010+Y*R*w,z-.014+Z*R*.95*w)}
    out.push(add(rigid(pos,a.array,[...Array(a.count).keys()]),std({color:l.u.uHair.value.clone().multiplyScalar(1.2),roughness:.8,envMapIntensity:.45}),true));k.dispose()}
  if(l.on.band){ // a ring laid over the widest point in every direction
    const P=g.attributes.position.array,n=56,R=new Float32Array(n),pt=[];let cx=0,dy=-9;for(let i=0;i<P.length/3;i++)if(REF[i*3+1]>2.05&&Math.abs(REF[i*3])<.115){if(P[i*3+1]>dy)dy=P[i*3+1];if(Math.abs(bandAt(REF[i*3+1],REF[i*3+2]))<.02&&!(Math.abs(REF[i*3])>.08&&REF[i*3+1]<2.142))pt.push(i)}
    let my=0;for(const i of pt)my+=P[i*3+1]-(P[i*3+2]*.17);my/=pt.length;const cz=.055;for(const i of pt){const a=Math.atan2(P[i*3+2]-cz,P[i*3]),r=Math.hypot(P[i*3],P[i*3+2]-cz),k=Math.round((a/6.28318+1)*n)%n;R[k]=Math.max(R[k],r)}for(let t=0;t<6;t++)for(let i=0;i<n;i++)if(!R[i])R[i]=R[(i+1)%n]||R[(i+n-1)%n];
    for(let q=0;q<3;q++){const c=R.slice();for(let i=0;i<n;i++)R[i]=Math.max(c[i],(c[i]*2+c[(i+1)%n]+c[(i+n-1)%n])/4)}
    const pos=[],nor=[],ix=[],pr=[[-.021,-.002],[-.0195,.002],[-.01,.0034],[.01,.0034],[.0195,.002],[.021,-.002]],pad=/afro|curls|twists|locs|long|messy|side/.test(l.hair)?.0035:.0015;for(const[y,o]of pr)for(let i=0;i<n;i++){const a=i/n*6.28318,r=R[i]+o+pad,z=cz+Math.sin(a)*r;pos.push(Math.cos(a)*r,my+z*.17+y,z);nor.push(Math.cos(a),y*18,Math.sin(a))}
    for(let k=0;k<pr.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}
    out.push(add(rigid(pos,nor,ix),std({color:l.on.band,roughness:.92,envMapIntensity:.5,side:T.DoubleSide}),true))}
  if(l.on.glasses){const P=g.attributes.position.array;let nose=null,b=9;for(let i=0;i<P.length/3;i++){const d=Math.hypot(REF[i*3],REF[i*3+1]-2.107,REF[i*3+2]-.177);if(d<b){b=d;nose=i}}const y=P[nose*3+1],z=P[nose*3+2]+.007,pos=[],nor=[],ix=[],bar=(a,b,r)=>{const o=pos.length/3,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=Math.hypot(...d),u=Math.abs(d[1]/q)>.9?[1,0,0]:[0,1,0],v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]].map(x=>x/q);for(const p of[a,b])for(let e=0;e<5;e++){const c=Math.cos(e*1.2566),s=Math.sin(e*1.2566),n=u.map((x,i)=>x*c+v[i]*s);pos.push(...p.map((x,i)=>x+n[i]*r));nor.push(...n)}for(let e=0;e<5;e++)ix.push(o+e,o+e+5,o+(e+1)%5,o+(e+1)%5,o+e+5,o+5+(e+1)%5)};
    for(const sd of[-1,1]){const c=[sd*.0345,y-.002],k=18;for(let i=0;i<k;i++){const q=j=>{const a=j/k*6.283,cs=Math.cos(a),sn=Math.sin(a),f=v=>Math.sign(v)*Math.pow(Math.abs(v),.6);return[c[0]+f(cs)*.0265,c[1]+f(sn)*.019,z-Math.abs(c[0]+f(cs)*.0265)*.12]};bar(q(i),q(i+1),.0021)}bar([sd*.061,y+.008,z-.008],[sd*.094,y+.004,.05],.0019)}bar([-.009,y+.004,z],[.009,y+.004,z],.002);out.push(add(rigid(pos,nor,ix),std({color:l.on.glasses,roughness:.3}),true))}
  return out}
