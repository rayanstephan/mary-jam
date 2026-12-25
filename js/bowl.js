// The building around the court: one continuous bowl of seats with aisles, tunnels, suites, an upper deck and a roof, and everyone sitting in it.
// The people are pictures of made-up spectators (assets/crowd.webp) with a second picture (crowdm.webp) saying which part is them (green) and which part is a shirt the game may dye (red).
import * as T from 'three';
import {drawEmblem} from './characters.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let seed=9;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pic={};const img=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u+(window.MJV||'')});
export const loadArena=async()=>{const[a,b,c]=await Promise.all([img('assets/crowd.webp'),img('assets/crowdm.webp'),img('assets/maple.webp')]);Object.assign(pic,{crowd:a,mask:b,maple:c})};
export const maple=()=>pic.maple;
// Plan of the bowl: straight sides joined by round corners. LX and LZ are where the straights end, R0 the corner radius of the front wall.
const LX=15.2,LZ=7.4,R0=3.8,ROWS=20,RISE=.4,TREAD=.88,D0=.55,UP0=15.6,URISE=.55,UTREAD=.86;
const rowD=r=>D0+r*TREAD,rowY=r=>.4+r*RISE,upD=r=>UP0+r*UTREAD,upY=r=>12+r*URISE;
const H=Math.PI/2,line=(x0,z0,x1,z1,nx,nz,ais)=>({len:()=>Math.hypot(x1-x0,z1-z0),at:(t,d)=>[x0+(x1-x0)*t+nx*(R0+d),z0+(z1-z0)*t+nz*(R0+d),nx,nz],n:1,ais}),arc=(cx,cz,a0)=>({len:d=>H*(R0+d),at:(t,d)=>{const a=a0+t*H,c=Math.cos(a),s=Math.sin(a);return[cx+c*(R0+d),cz+s*(R0+d),c,s]},n:9,ais:[.5],round:1});
// aisles are given in metres from the middle of a straight side
const SIDE=[-LX,-7.6,0,7.6,LX],END=[-LZ,-2.6,2.6,LZ];
const FAR=[line(LX,LZ,LX,-LZ,1,0,END),arc(LX,-LZ,-H),line(LX,-LZ,-LX,-LZ,0,-1,SIDE),arc(-LX,-LZ,-Math.PI),line(-LX,-LZ,-LX,LZ,-1,0,END)];
const NEAR=[arc(-LX,LZ,H),line(-LX,LZ,LX,LZ,0,1,SIDE),arc(LX,LZ,0)];
// walk the corners in the same direction as the straights
FAR[1].at=flip(FAR[1].at);FAR[3].at=flip(FAR[3].at);NEAR[0].at=flip(NEAR[0].at);NEAR[2].at=flip(NEAR[2].at);const ALL=[...FAR,...NEAR];ALL.forEach((s,i)=>s.before=ALL.slice(0,i)); // all the way round, back to the start
function flip(f){return(t,d)=>f(1-t,d)}
// Pull a profile [[d,y,shade],...] along the bowl.
function sweep(segs,prof,{uvw=1,vv}={}){const P=[],N=[],C=[],U=[],I=[];const st=[];let run=0;for(const s of segs[0].before||[])run+=s.len(prof[0][0]);for(const s of segs){const L=s.len(prof[0][0]);for(let i=0;i<=s.n;i++)st.push([s,i/s.n,run+L*i/s.n]);run+=L}
  for(let k=0;k<prof.length-1;k++){const[a,ya,ca]=prof[k],[b,yb,cb]=prof[k+1];const l=Math.hypot(b-a,yb-ya);if(l<1e-6)continue;const h=-(yb-ya)/l,v=(b-a)/l,o=P.length/3;for(const[s,t,u]of st){for(const[d,y,c,q]of[[a,ya,ca,0],[b,yb,cb,1]]){const p=s.at(t,d);P.push(p[0],y,p[1]);N.push(p[2]*h,v,p[3]*h);const e=c??1;C.push(e,e,e);U.push(-u*uvw,vv?q:y)}}
    const e=i=>[P[(o+i)*3],P[(o+i)*3+1],P[(o+i)*3+2]],[A,D,E]=[e(0),e(1),e(2)],x=D.map((q,i)=>q-A[i]),y=E.map((q,i)=>q-A[i]),n=(x[1]*y[2]-x[2]*y[1])*N[o*3]+(x[2]*y[0]-x[0]*y[2])*N[o*3+1]+(x[0]*y[1]-x[1]*y[0])*N[o*3+2];for(let i=0;i<st.length-1;i++){const j=o+i*2;n>0?I.push(j,j+1,j+2,j+2,j+1,j+3):I.push(j,j+2,j+1,j+2,j+3,j+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
export const PRESS=5; // photographers sitting on the floor on each side of a basket
const PORT=[-11.4,3.8]; // tunnels, on the long sides
function crowdMaterial(u){const mk=(i,srgb)=>{const t=new T.Texture(i||undefined);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.needsUpdate=!!i;return t};const map=mk(pic.crowd,true),mask=mk(pic.mask,false);
  const m=new T.MeshBasicMaterial({map,alphaTest:.45,alphaToCoverage:true,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.time=u.time;s.uniforms.hype=u.hype;s.uniforms.mask={value:mask};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 inf;attribute vec3 dye;attribute vec3 face;uniform float time,hype;varying vec3 vDye;varying vec2 vLit,vAt;varying float vOdd;`).replace('#include <uv_vertex>',`
vec3 at=instanceMatrix[3].xyz;float id=inf.y;
float up=step(id,hype*(.82+.4*max(0.,sin(at.x*.24+at.z*.2-time*3.2))));
float beat=fract(id*41.+time*(up>.5?.45+id*.5:.05+id*.09));
float alt=up>.5?step(.5,beat):step(.52,beat);
vec2 lo=vec2(up>.5?-.62:-.41,up>.5?0.:face.z),hi=vec2(-lo.x,up>.5?2.2:1.52);
vec2 q=mix(lo,hi,uv);float sx=inf.w<0.?-1.:1.;
vec2 cell=vec2(mod(inf.x,7.)*2.+alt,floor(inf.x/7.)*2.+up);
vMapUv=vec2((cell.x+clamp(q.x*sx/1.2775+.5,.01,.99))*146./2048.,1.-(cell.y+1.-clamp(q.y/2.24+.012,.006,.994))/8.);
vDye=dye;vAt=q;vOdd=fract(inf.y*31.7+inf.x*.113);vLit=vec2(inf.z,q.y);`).replace('#include <begin_vertex>',`
vec2 tc=normalize(cameraPosition.xz-at.xz),fw=normalize(mix(face.xy,tc,.6));
vec3 transformed=vec3(fw.y*q.x,q.y,-fw.x*q.x)*abs(inf.w);
transformed.xz+=vec2(fw.y,-fw.x)*(fract(id*77.7)-.5)*.34*max(0.,q.y-.5);transformed.y*=.93+.1*fract(id*53.3);transformed.y+=up*max(0.,sin(time*(7.+id*4.)+id*90.))*.16;transformed.xz+=vec2(fw.y,-fw.x)*sin(time*(.5+id)+id*60.)*.018*q.y;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mask;varying vec3 vDye;varying vec2 vLit,vAt;varying float vOdd;').replace('#include <map_fragment>',`
vec4 mk=texture2D(mask,vMapUv,.35);if(mk.g<.2)discard;vec3 pc=texture2D(map,vMapUv,1.15).rgb;
// not only plain shirts: open jackets, stripes, darker shoulders
vec3 dy=vDye;{float k=fract(vOdd*19.3),x=abs(vAt.x);vec3 alt=mix(vec3(.05),vec3(.8,.78,.74),step(.5,fract(vOdd*7.1)));if(k<.26)dy=mix(alt,dy,smoothstep(.05,.075,x));else if(k<.38)dy=mix(dy,alt,.75*step(.5,fract(vAt.y*9.)));else if(k<.5)dy=mix(dy,alt,smoothstep(1.02,1.06,vAt.y));}
pc*=mix(vec3(1.),dy,smoothstep(.15,.85,mk.r));{float g=dot(pc,vec3(.3,.59,.11));pc=mix(vec3(g),pc,.8);}diffuseColor=vec4(pc*vLit.x*mix(.38,1.,smoothstep(.3,1.05,vLit.y))*mix(vec3(.8,.88,1.12),vec3(1.06,.98,.88),clamp(vLit.x*.75,0.,1.)),mk.g);`)};
  m.userData.done=()=>{map.dispose();mask.dispose()};return m}
export function buildBowl(g,near,home,emblem,hi,u){
  seed=9;const M=o=>new T.MeshLambertMaterial(o),B=o=>new T.MeshBasicMaterial(o),ob=new T.Object3D(),done=[];
  const conc=M({color:'#6d6f76',vertexColors:true}),dark=(k,f)=>Math.max(.1,f*(1-.028*k));
  // lower bowl
  const low=[[0,0,.35],[0,.95,.35],[.14,.95,.5],[.14,.4,.15],[rowD(0),.4,.25]];for(let r=0;r<ROWS;r++){const y=rowY(r);low.push([rowD(r),y,dark(r,.62)],[rowD(r)+.3,y,dark(r,.4)],[rowD(r+1),y,dark(r,.12)],[rowD(r+1),y+RISE,dark(r,.42)])}
  const top=rowD(ROWS)+.5,ty=rowY(ROWS);low.push([top,ty,.2]);
  // upper deck
  const UR=hi?14:10,upper=[[top,11.2,.1],[UP0-.35,11.2,.16],[UP0-.35,12.75,.16],[UP0-.2,12.75,.3],[UP0-.2,12,.1]];for(let r=0;r<UR;r++){const y=upY(r);upper.push([upD(r),y,.26],[upD(r)+.3,y,.2],[upD(r+1),y,.07],[upD(r+1),y+URISE,.2])}upper.push([upD(UR)+1.5,upY(UR),.12],[upD(UR)+1.5,upY(UR)+9,.02]);
  // suites: lit rooms behind glass, with people standing about
  const[wc,wx]=cv(1024,128);wx.fillStyle='#0a0b0f';wx.fillRect(0,0,1024,128);for(let i=0;i<8;i++){const X=i*128,gr=wx.createLinearGradient(0,0,0,128),w=.45+R()*.55;gr.addColorStop(0,`rgba(255,214,160,${w})`);gr.addColorStop(.55,`rgba(170,120,80,${w*.7})`);gr.addColorStop(1,'rgba(30,24,22,1)');wx.fillStyle=gr;wx.fillRect(X+5,14,118,98);wx.fillStyle=`rgba(255,240,215,${w})`;for(let k=0;k<4;k++)wx.fillRect(X+16+k*27,18,12,3);if(R()<.6){wx.fillStyle='#7fa6d8';wx.fillRect(X+20+R()*50,34,26,15)}
    for(let k=0;k<5;k++){if(R()<.3)continue;const x=X+14+k*22+R()*8,y=56+R()*8;wx.fillStyle=['#14151a','#2a2422','#1c2433','#3a2a26'][R()*4|0];wx.beginPath();wx.arc(x,y,5,0,7);wx.fill();wx.beginPath();wx.ellipse(x,y+27,9,22,0,0,7);wx.fill()}wx.fillStyle='rgba(8,9,13,.92)';wx.fillRect(X+5,98,118,14);wx.fillStyle='rgba(255,255,255,.07)';wx.beginPath();wx.moveTo(X+20,14);wx.lineTo(X+60,14);wx.lineTo(X+30,98);wx.lineTo(X+5,98);wx.fill()}
  const wt=tex(wc);wt.wrapS=T.RepeatWrapping;const suite=B({map:wt,color:'#c9c4bd'});
  // moving boards on the front wall and on the edge of the upper deck
  const[lc,lx]=cv(2048,64),lt=tex(lc);lt.wrapS=T.RepeatWrapping;const words=['MARY JAM',home.name.toUpperCase(),'LET IT FLY',`${home.city} ${home.name}`.toUpperCase(),'MAKE SOME NOISE'];lx.fillStyle=home.c1;lx.fillRect(0,0,2048,64);const lg=lx.createLinearGradient(0,0,0,64);lg.addColorStop(0,'rgba(255,255,255,.10)');lg.addColorStop(1,'rgba(0,0,0,.35)');lx.fillStyle=lg;lx.fillRect(0,0,2048,64);lx.font='40px Anton,Impact,"Arial Narrow",sans-serif';lx.textBaseline='middle';let px=30;for(let i=0;px<1980;i++){const w=words[i%5];lx.fillStyle=i%2?'#fff':home.c2;const m=lx.measureText(w).width;if(px+m>2030)break;lx.fillText(w,px,34);px+=m+60;if(px+50<2030)drawEmblem(lx,px+25,32,25,home,emblem);px+=110}
  lx.globalAlpha=.16;lx.fillStyle='#000';for(let x=0;x<2048;x+=4)lx.fillRect(x,0,1,64);for(let y=0;y<64;y+=4)lx.fillRect(0,y,2048,1);lx.globalAlpha=1;
  const led=B({map:lt,color:new T.Color(1.12,1.12,1.12)}),led2=B({map:lt,color:new T.Color(.85,.85,.85)});
  const cap=M({color:new T.Color(home.c1).multiplyScalar(.6)});
  // chairs: a back and a pan. Only empty ones need the pan.
  const chair=(pan)=>{const a=new T.BoxGeometry(.47,.5,.05).toNonIndexed();a.rotateX(-.16);a.translate(0,.74,-.02);const l=[a];if(pan){const b=new T.BoxGeometry(.46,.44,.07).toNonIndexed();b.rotateX(-.25);b.translate(0,.66,.09);l.push(b)}const o=new T.BufferGeometry();for(const n of['position','normal']){const f=new Float32Array(l.reduce((s,x)=>s+x.attributes[n].array.length,0));let k=0;for(const x of l){f.set(x.attributes[n].array,k);k+=x.attributes[n].array.length}o.setAttribute(n,new T.BufferAttribute(f,3))}return o};
  const seatM=M({}),step=M({color:'#8b8d92'}),nose=B({color:'#8a8468'});
  const team=[home.c1,home.c2].map(c=>new T.Color(c)),plain=['#f2f2ee','#d4d4d2','#22252c','#2d3340','#8f959e','#5b616c','#6b3a3a','#36507a','#4c5b45','#c9b89a','#a9b2bd','#15171c','#1b1d22','#3a3f48','#27303f','#4a4038'].map(c=>new T.Color(c)),cm=crowdMaterial(u);done.push(cm.userData.done);
  const fill=(segs,to)=>{
    const st=new T.Mesh(sweep(segs,low),conc);st.receiveShadow=false;to.add(st);const ud=new T.Mesh(sweep(segs,upper),conc);ud.layers.set(1);to.add(ud);
    const ring=(d,y0,y1,m,o)=>{const all=ALL.reduce((a,s)=>a+s.len(d),0),q=new T.Mesh(sweep(segs,[[d,y0],[d,y1]],{vv:1,uvw:Math.round(all*o.uvw)/all}),m);to.add(q);return q};
    ring(-.02,.1,.9,led,{uvw:1/(.8*32)});ring(UP0-.37,11.45,12.5,led2,{uvw:1/(1.05*32)});ring(top-.02,ty+.05,11.2,suite,{uvw:1/22}).layers.set(1);to.add(new T.Mesh(sweep(segs,[[-.06,.93],[-.06,1],[.16,1],[.16,.93]]),cap));
    // people and chairs, nearest rows first
    const seats=[],steps=[],ports=[];
    for(const s of segs)if(s.ais===SIDE)for(const p of PORT)ports.push([s,(p+LX)/(2*LX)]);
    const walk=(r,upr)=>{const d=(upr?upD(r):rowD(r))+.46,y=upr?upY(r):rowY(r);for(const s of segs){const L=s.len(d);const cut=s.round?[0,.5*L,L]:s.ais.map(a=>a+s.len(0)/2);
        for(let k=0;k<cut.length;k++){const q=s.at(Math.min(1,Math.max(0,cut[k]/L)),d-.46);if(!upr||r)steps.push([q,y,upr])}
        for(let k=0;k<cut.length-1;k++){const a=cut[k]+(s.round&&k===0?.62:.62),b=cut[k+1]-.62,n=Math.floor((b-a)/.55);for(let i=0;i<n;i++){const t=a+(b-a)*(i+.5)/n;if(!upr&&s.ais===SIDE&&r>=8&&r<=13&&PORT.some(p=>Math.abs(p+LX-t)<1.65))continue;const p=s.at(t/L,d);seats.push([p[0],y,p[1],p[2],p[3],r,upr])}}}};
    for(let r=0;r<ROWS;r++)walk(r,false);const lowN=seats.length;for(let r=0;r<UR;r++)walk(r,true);
    // courtside: folding chairs right on the floor
    const cs=(x,z,nx,nz)=>seats.unshift([x,0,z,nx,nz,-1,false]);
    const[me]=segs;if(me===FAR[2]){for(const sx of[-1,1]){for(let i=0;i<9;i++)cs(sx*(10.0+i*.56),-10.45,0,-1);for(let i=0;i<2;i++)cs(sx*(3.75+i*.6),-10.4,0,-1);for(let i=0;i<9;i++)cs(sx*(4.0+i*.62),-10.98,0,-1)}for(let i=0;i<9;i++)cs(-2.7+i*.675,-10.62,0,-1)}else if(me===FAR[0]||me===FAR[4]){const sx=me===FAR[0]?1:-1;for(const sz of[-1,1])for(let i=0;i<13;i++){cs(sx*17.9,sz*(1.25+i*.56),sx,0);if(i<PRESS)seats.unshift([sx*17.12,-.34,sz*(2.5+i*.82),sx,0,-2,false])}}else if(me===NEAR[1])for(let i=0;i<48;i++)cs(-15+i*.638,10.45,0,1);
    const gaps=(x,z)=>{const v=Math.sin(x*.9+z*.7)+Math.sin(x*.37-z*1.1+2)+Math.sin(x*1.9+z*1.3+4)*.6;return v>1.1?1.1:v>0?.42:.18};const chairs=[[],[]],fans=[[],[]];for(const s of seats){const empty=R()<(s[5]<0?.02:gaps(s[0],s[2])*(s[6]?.5:.1+.02*s[5]));if(s[5]>-2)chairs[s[6]?1:0].push([s,empty]);if(!empty)fans[s[6]?1:0].push(s)}
    const base=new T.Color(home.c1),c=new T.Color();
    for(const k of[0,1]){if(k&&!hi)break;const im=new T.InstancedMesh(chair(k===0),seatM,chairs[k].length);chairs[k].forEach(([s,e],i)=>{ob.position.set(s[0]+s[3]*.12,s[1],s[2]+s[4]*.12);ob.rotation.set(0,Math.atan2(-s[3],-s[4]),0);ob.updateMatrix();im.setMatrixAt(i,ob.matrix);c.copy(base).lerp(new T.Color('#1b1d24'),.35).multiplyScalar(k?.16:dark(Math.max(0,s[5]),.55));im.setColorAt(i,c)});im.computeBoundingSphere();im.layers.set(1);to.add(im)}
    for(const k of[0,1]){const l=fans[k],qg=new T.PlaneGeometry(1,1),im=(qg.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.7),new T.InstancedMesh(qg,cm,l.length)),inf=new Float32Array(l.length*4),dye=new Float32Array(l.length*3),fc=new Float32Array(l.length*3);
      l.forEach((s,i)=>{const r=s[5],fw=r<0?-.27:-.2;ob.rotation.set(0,0,0);ob.position.set(s[0]+s[3]*fw+(R()-.5)*.08,s[1],s[2]+s[4]*fw+(R()-.5)*.08);ob.updateMatrix();im.setMatrixAt(i,ob.matrix);const lit=(k?.42-.012*r:r<0?1.12:1-.036*r)*(.7+R()*.5),sc=.97+R()*.08;inf.set([R()*28|0,.12+R()*.95,lit,R()<.5?-sc:sc],i*4);
        const f=R();c.copy(f<.24?team[0]:f<.4?team[1]:plain[R()*plain.length|0]);if(f<.4)c.lerp(plain[9],.16);if(r<-1||r<0&&s[4]===-1&&Math.abs(s[0])<10)c.copy(plain[[2,3,11,12,13,14][R()*6|0]]);c.multiplyScalar(.8+R()*.45);dye.set([c.r*1.25,c.g*1.25,c.b*1.25],i*3);{const a=(R()-.5)*(r<0?.5:1.5),C=Math.cos(a),S=Math.sin(a);fc.set([-s[3]*C+s[4]*S,-s[4]*C-s[3]*S,r<=0?0:.28],i*3)}});
      qg.setAttribute('inf',new T.InstancedBufferAttribute(inf,4));qg.setAttribute('dye',new T.InstancedBufferAttribute(dye,3));qg.setAttribute('face',new T.InstancedBufferAttribute(fc,3));im.computeBoundingSphere();if(k)im.layers.set(1);to.add(im)}
    // stairs: a half step in front of every row, with a pale edge
    const sm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),step,steps.length),nm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),nose,steps.length*2);steps.forEach(([p,y,upr],i)=>{const rise=upr?URISE:RISE,a=Math.atan2(-p[2],-p[3]);ob.rotation.set(0,a,0);ob.scale.set(1.02,rise/2,.46);const o=upr?-.18:-.2;ob.position.set(p[0]+p[2]*o,y-rise*.75,p[1]+p[3]*o);ob.updateMatrix();sm.setMatrixAt(i,ob.matrix);sm.setColorAt(i,c.setScalar(upr?.12:.27));for(const h of[0,1]){ob.scale.set(1,.012,.05);const oo=h?.03:o-.21;ob.position.set(p[0]+p[2]*oo,y-(h?0:rise/2)+.006,p[1]+p[3]*oo);ob.updateMatrix();nm.setMatrixAt(i*2+h,ob.matrix);nm.setColorAt(i*2+h,c.setScalar(upr?.2:.5))}});ob.scale.set(1,1,1);
    for(const q of[sm,nm]){q.computeBoundingSphere();q.layers.set(1);to.add(q)}
    // tunnels into the hallway behind the seats
    if(ports.length){const[pc,pw]=cv(256,196);const gr=pw.createLinearGradient(0,0,0,196);gr.addColorStop(0,'#d9c6a4');gr.addColorStop(.3,'#a18e74');gr.addColorStop(1,'#4a4038');pw.fillStyle='#17181d';pw.fillRect(0,0,256,196);pw.fillStyle=gr;pw.fillRect(26,30,204,166);pw.fillStyle='#6b5d4c';pw.beginPath();pw.moveTo(26,196);pw.lineTo(80,150);pw.lineTo(176,150);pw.lineTo(230,196);pw.fill();pw.fillStyle='#5b5146';pw.beginPath();pw.moveTo(26,30);pw.lineTo(80,62);pw.lineTo(80,150);pw.lineTo(26,196);pw.moveTo(230,30);pw.lineTo(176,62);pw.lineTo(176,150);pw.lineTo(230,196);pw.fill();pw.fillStyle='#fff3da';pw.fillRect(100,40,56,7);pw.fillRect(112,56,32,4);pw.fillStyle='#e8ebf2';pw.font='bold 17px Arial,sans-serif';pw.textAlign='center';
      const pt=tex(pc),pm=B({map:pt,color:'#7d776e'}),wall=M({color:'#2a2c33'});ports.forEach(([s,t])=>{const p=s.at(t,rowD(8)-.02),y=rowY(8),a=Math.atan2(-p[2],-p[3]),o=new T.Group();o.position.set(p[0],y,p[1]);o.rotation.y=a;const f=new T.Mesh(new T.PlaneGeometry(2.9,2.25),pm);f.position.set(0,1.12,.02);const b=new T.Mesh(new T.BoxGeometry(3.1,2.3,5.2),wall);b.position.set(0,1.12,-2.6);const l=new T.Mesh(new T.BoxGeometry(3.1,.05,.05),cap);l.position.set(0,2.75,0);const l2=l.clone();l2.position.y=2.5;o.add(f,b,l,l2);to.add(o)})}
  };
  // one stretch of the bowl at a time, so that whatever the camera can't see is skipped
  for(const s of FAR)fill([s],g);for(const s of NEAR)fill([s],near);
  // roof: trusses, lamps, speakers and banners
  const bars=[],bar=(a,b,w)=>bars.push([a,b,w]);for(let i=-4;i<=4;i++){const x=i*7;bar([x,24.5,-38],[x,24.5,38],.22);bar([x,22.6,-38],[x,22.6,38],.18);for(let k=-9;k<9;k++){const z=k*4;bar([x,k%2?22.6:24.5,z],[x,k%2?24.5:22.6,z+4],.09)}}for(const z of[-24,-12,0,12,24]){bar([-36,22.6,z],[36,22.6,z],.16);bar([-36,24.5,z],[36,24.5,z],.16)}for(const z of[-13,13]){bar([-22,20.4,z],[22,20.4,z],.12);for(const x of[-18,-6,6,18])bar([x,20.4,z],[x,22.6,z],.05)}
  const rm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),B({color:'#15171d'}),bars.length),va=new T.Vector3(),vb=new T.Vector3();bars.forEach(([a,b,w],i)=>{va.set(...a);vb.set(...b);ob.position.copy(va).add(vb).multiplyScalar(.5);ob.scale.set(w,w,va.distanceTo(vb));ob.lookAt(vb);ob.updateMatrix();rm.setMatrixAt(i,ob.matrix)});ob.scale.set(1,1,1);rm.frustumCulled=false;rm.layers.set(1);g.add(rm);
  const lamps=[];for(const z of[-13,13])for(let i=0;i<20;i++)lamps.push([-20.9+i*2.2,20.1,z]);for(const x of[-24,24])for(let i=0;i<7;i++)lamps.push([x,20.4,-9+i*3]);const lm=new T.InstancedMesh(new T.BoxGeometry(.75,.2,.5),B({color:new T.Color(6,5.9,5.6)}),lamps.length),hm=new T.InstancedMesh(new T.BoxGeometry(.95,.5,.7),B({color:'#0c0d11'}),lamps.length);lamps.forEach((p,i)=>{ob.position.set(...p);ob.lookAt(0,0,0);ob.rotateX(H);ob.rotation.set(p[2]?-Math.sign(p[2])*-.45:0,0,Math.abs(p[0])===24?Math.sign(p[0])*.5:0);ob.updateMatrix();lm.setMatrixAt(i,ob.matrix);ob.position.y+=.3;ob.updateMatrix();hm.setMatrixAt(i,ob.matrix)});ob.rotation.set(0,0,0);for(const q of[lm,hm]){q.frustumCulled=false;g.add(q)}hm.layers.set(1);
  const[bc,bx]=cv(256,400);bx.fillStyle=home.c1;bx.fillRect(0,0,256,400);bx.strokeStyle=home.c2;bx.lineWidth=10;bx.strokeRect(9,9,238,382);drawEmblem(bx,128,150,88,home,emblem);bx.fillStyle='#fff';bx.textAlign='center';bx.font='44px Anton,Impact,"Arial Narrow",sans-serif';bx.fillText(home.city.toUpperCase(),128,300,220);bx.fillText(home.name.toUpperCase(),128,352,220);
  const bn=new T.InstancedMesh(new T.PlaneGeometry(2,3.1),B({map:tex(bc),color:'#77777c',side:T.DoubleSide}),12);for(let i=0;i<12;i++){const e=i>7,k=e?i-8:i;ob.position.set(e?(k<2?-27:27):-12.6+k*3.6,19.2,e?(k%2?4:-4):-20);ob.rotation.set(0,e?(k<2?H:-H):0,0);ob.updateMatrix();bn.setMatrixAt(i,ob.matrix)}ob.rotation.set(0,0,0);bn.frustumCulled=false;bn.layers.set(1);g.add(bn);
  const roof=new T.Mesh(new T.PlaneGeometry(110,95),B({color:'#07080b'}));roof.rotation.x=H;roof.position.y=26;roof.layers.set(1);g.add(roof);
  return{led:lt,dispose(){done.forEach(f=>f())}}}
// Soft dark patches where feet meet the floor, with the faint extra shadows that the many lamps of a real arena throw.
export function footShadows(n,hi){const k=hi?1:.6;const[c,x]=cv(256,256);x.fillStyle='#fff';x.fillRect(0,0,256,256);const blob=(X,Y,rx,ry,a,rot=0)=>{x.save();x.translate(X,Y);x.rotate(rot);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.45,`rgba(0,0,0,${a*.55})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()};
  blob(128,128,64,56,.5*k);blob(128,128,30,26,.74*k);for(const a of[.62,2.5,3.85,5.5]){x.save();x.translate(128,128);x.rotate(a);blob(50,0,66,24,.26*k*k);x.restore()}
  const m=new T.InstancedMesh(new T.PlaneGeometry(3.4,3.4),new T.MeshBasicMaterial({map:tex(c,false),transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor}),n),o=new T.Object3D();m.geometry.rotateX(-Math.PI/2);m.frustumCulled=false;m.renderOrder=1;
  return{mesh:m,foot(i,x,h,z){o.position.set(x,.009,z);o.scale.setScalar(h>.2?0:.21-h*.35);o.updateMatrix();m.setMatrixAt(i,o.matrix)},set(i,x,y,z){const k=1/(1+y*.9);o.position.set(x,.008,z);o.scale.setScalar(y>2.5||x===undefined?0:.75+.25*k);o.updateMatrix();m.setMatrixAt(i,o.matrix)},done(){m.instanceMatrix.needsUpdate=true}}}
