// The arena: floor, hoops, stands, crowd, lights.
import * as T from 'three';
import {HL,HW,HX,RIM,RR} from './sim.js';
import {Player,poseStill,drawEmblem} from './characters.js';
import {dress} from './dressing.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const FX=16.6,FZ=9.9; // half size of the painted floor
function floorTextures(home,img,size){
  const W=size,H=Math.round(size*FZ/FX),[c,x]=cv(W,H),[rc,r]=cv(W>>1,H>>1),s=W/(FX*2),X=m=>(m+FX)*s,Z=m=>(m+FZ)*s;seed=11;
  const pw=.057*s*1.6;for(let j=0,y=0;y<H;j++,y+=pw){let p=-R()*W*.05;while(p<W){const l=(.7+R()*1.6)*s,v=R(),hue=30+R()*5,li=46+v*11;x.fillStyle=`hsl(${hue} ${44+R()*12}% ${li}%)`;x.fillRect(p,y,l,pw+1);
      x.globalAlpha=.10;for(let g=0;g<5;g++){x.fillStyle=R()<.5?'#5d3716':'#ffe2b0';x.fillRect(p,y+R()*pw,l,.6+R()*1.4)}x.globalAlpha=.32;x.fillStyle='#3a200c';x.fillRect(p,y,1,pw);x.fillRect(p,y,l,.7);x.globalAlpha=1;
      r.fillStyle=`rgb(${0},${58+v*34|0},0)`;r.fillRect(p/2,y/2,l/2+1,pw/2+1);p+=l}}
  const c1=home.c1,c2=home.c2;const paint=(f,a=1)=>{x.globalAlpha=a;f();x.globalAlpha=1};
  // apron
  paint(()=>{x.fillStyle=c1;x.fillRect(0,0,W,Z(-HW));x.fillRect(0,Z(HW),W,H);x.fillRect(0,0,X(-HL),H);x.fillRect(X(HL),0,W,H)},.94);
  x.lineWidth=.05*s;x.strokeStyle='#fff';x.lineCap='butt';const ln=(a,b,d,e)=>{x.beginPath();x.moveTo(X(a),Z(b));x.lineTo(X(d),Z(e));x.stroke()},arc=(cx,cz,rr,a,b)=>{x.beginPath();x.arc(X(cx),Z(cz),rr*s,a,b);x.stroke()};
  for(const d of[-1,1]){const bx=d*HL;paint(()=>{x.fillStyle=c1;x.fillRect(Math.min(X(bx),X(bx-d*5.79)),Z(-2.44),5.79*s,4.88*s)},.9);
    x.strokeRect(Math.min(X(bx),X(bx-d*5.79)),Z(-2.44),5.79*s,4.88*s);arc(bx-d*5.79,0,1.83,d>0?Math.PI/2:-Math.PI/2,d>0?Math.PI*1.5:Math.PI/2);x.setLineDash([.38*s,.38*s]);arc(bx-d*5.79,0,1.83,d>0?-Math.PI/2:Math.PI/2,d>0?Math.PI/2:Math.PI*1.5);x.setLineDash([]);
    const a=Math.asin(6.7/7.24),zx=7.24*Math.cos(a);for(const e of[-1,1])ln(bx,e*6.7,d*HX-d*zx,e*6.7);if(d>0)arc(HX,0,7.24,Math.PI-a,Math.PI+a);else arc(-HX,0,7.24,-a,a);arc(d*HX,0,1.22,d>0?Math.PI/2:-Math.PI/2,d>0?Math.PI*1.5:Math.PI/2);
    for(const e of[-1,1])for(const q of[2.13,3.05,3.96,4.88])ln(bx-d*q,e*2.44,bx-d*q,e*2.6)}
  x.strokeRect(X(-HL),Z(-HW),HL*2*s,HW*2*s);ln(0,-HW,0,HW);
  arc(0,0,1.83,0,7);drawEmblem(x,X(0),Z(0),1.83*s,home,img);
  x.fillStyle=c2;x.textAlign='center';x.textBaseline='middle';x.font=`${1.25*s}px Anton,Impact,"Arial Narrow",sans-serif`;x.fillText('MARY JAM',X(-7.2),Z(HW+1.12));x.fillText(home.city.toUpperCase(),X(7.2),Z(HW+1.12));
  for(const d of[-1,1]){x.save();x.translate(X(d*(HL+1.12)),Z(0));x.rotate(d*Math.PI/2);x.font=`${1.5*s}px Anton,Impact,"Arial Narrow",sans-serif`;x.fillText(home.name.toUpperCase(),0,0);x.restore()}
  r.globalAlpha=.5;r.fillStyle='rgb(0,40,0)';r.fillRect(0,0,W/2,Z(-HW)/2);r.fillRect(0,Z(HW)/2,W/2,H);
  return[tex(c),tex(rc,false)]}
function crowdAtlas(ren,home){ // photographs of the real player models, dressed as fans
  const cw=128,ch=192,nx=16,ny=4,rt=new T.WebGLRenderTarget(cw*nx,ch*ny,{samples:4,colorSpace:T.SRGBColorSpace});rt.texture.generateMipmaps=true;rt.texture.minFilter=T.LinearMipmapLinearFilter;
  const s=new T.Scene(),cam=new T.OrthographicCamera(-.56,.56,2.12,.44,.1,10);cam.position.set(0,0,5);s.add(new T.HemisphereLight('#fff4e0','#3a3540',2.3));const d=new T.DirectionalLight('#fff',2.6);d.position.set(1,5,4);s.add(d);
  const cols=[home.c1,home.c2,home.c1,home.c2,'#f1f1ef','#2b2f38','#7d1f24','#9aa3ad'];const old=ren.getClearColor(new T.Color()),oa=ren.getClearAlpha();ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();ren.autoClear=false;const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;
  for(let i=0;i<nx*2;i++){const g=i%2===0,pl=g?{name:'F'+i,num:'',h:1.72,girl:1,hair:['ponytail01','bob02','long01','afro01','braid01','short02'][i/2%6|0],skin:i%5,hairCol:i%6}:{name:'M'+i*7,num:'',h:1.86};const p=new Player(pl,{...home,id:'',name:'',c1:cols[i%8],c2:cols[i%8]},true);const m=p.mesh.jersey.material;m.map=null;m.color.set(cols[i%8]);m.needsUpdate=true;const l=p.mesh.shorts.material=m.clone();l.color.set(['#20242e','#2c3550','#3b3733','#15161a'][i%4]);s.add(p.root);
    for(let row=0;row<2;row++){const cheer=row===1;poseStill(p,cheer?(i%3?'cheer':'jump'):(i%4===1?'pass':'idle'),cheer?(i%3?14+i%5*2:14):i*5);p.root.rotation.y=(R()-.5)*.8;p.root.position.y=cheer?-.14:-.02;p.root.updateMatrixWorld(true);const cx=i%nx,cy=(i/nx|0)*2+row;rt.viewport.set(cx*cw,cy*ch,cw,ch);rt.scissor.set(cx*cw,cy*ch,cw,ch);rt.scissorTest=true;ren.setRenderTarget(rt);ren.clearDepth();ren.render(s,cam)}
    s.remove(p.root);p.dispose()}
  ren.setRenderTarget(null);ren.autoClear=true;ren.toneMapping=tm;ren.setClearColor(old,oa);return{tex:rt.texture,nx,ny,rt}}
export function buildArena(ren,scene,home,away,img,hi,img2){
  const g=new T.Group();scene.add(g);const u={time:{value:0},hype:{value:0}};const M=o=>new T.MeshStandardMaterial(o);
  const[ft,fr]=floorTextures(home,img,hi?4096:2048);const floor=new T.Mesh(new T.PlaneGeometry(FX*2,FZ*2),M({map:ft,roughnessMap:fr,roughness:.95,metalness:0,envMapIntensity:.4}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;g.add(floor);
  const under=new T.Mesh(new T.PlaneGeometry(90,70),M({color:'#0c0d12',roughness:.9}));under.rotation.x=-Math.PI/2;under.position.y=-.03;under.receiveShadow=true;g.add(under);
  // hoops
  const steel=M({color:'#23262e',roughness:.4,metalness:.7}),pad=M({color:home.c1,roughness:.6}),rimM=M({color:'#ff4a12',roughness:.35,metalness:.4,emissive:'#5a1200'}),nets=[];
  const[bc,bx]=cv(512,300);bx.clearRect(0,0,512,300);bx.fillStyle='rgba(200,225,240,.13)';bx.fillRect(0,0,512,300);bx.strokeStyle='#fff';bx.lineWidth=14;bx.strokeRect(7,7,498,286);bx.lineWidth=9;bx.strokeRect(170,130,172,128);const bt=tex(bc);
  for(const d of[-1,1]){const h=new T.Group();h.position.x=d*HX;g.add(h);const add=(ge,m,x,y,z,sh=true)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;h.add(o);return o};
    const gl=add(new T.BoxGeometry(.04,1.07,1.83),new T.MeshPhysicalMaterial({map:bt,transparent:true,roughness:.06,metalness:0,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}),d*.4,3.42,0,false);
    const mk=(x,y,z,w,hh,dd,m=steel)=>add(new T.BoxGeometry(w,hh,dd),m,x,y,z);mk(d*.4,2.84,0,.09,.1,1.86,pad);mk(d*.4,3.96,0,.06,.05,1.86);mk(d*.4,3.42,.93,.06,1.1,.05);mk(d*.4,3.42,-.93,.06,1.1,.05);
    const arm=mk(d*1.65,3.15,0,2.5,.22,.26);arm.rotation.z=d*-.16;const arm2=mk(d*1.7,2.75,0,2.6,.12,.18);arm2.rotation.z=d*-.3;mk(d*3.05,1.55,0,.42,3.1,.5,pad);mk(d*3.55,.42,0,2,.84,1.5,pad);
    const ring=add(new T.TorusGeometry(RR+.01,.012,10,40),rimM,0,RIM,0);ring.rotation.x=Math.PI/2;mk(d*.31,RIM-.03,0,.17,.06,.2,rimM);
    // net: a woven tube that swishes
    const seg=14,rows=9,pos=[],ix=[];for(let r=0;r<=rows;r++)for(let i=0;i<seg;i++)pos.push(0,0,0);for(let r=0;r<rows;r++)for(let i=0;i<seg;i++){const a=r*seg+i,b=(r+1)*seg+(i+(r%2))%seg,e=(r+1)*seg+(i+(r%2)+seg-1)%seg;ix.push(a,b,a,e)}
    const ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(pos,3));ng.setIndex(ix);const nm=new T.LineSegments(ng,new T.LineBasicMaterial({color:'#f4f4f4',transparent:true,opacity:.92}));nm.position.y=RIM;nm.frustumCulled=false;h.add(nm);nets.push({g:ng,d,a:0,seg,rows,sx:0,sz:0});
    // shot clock
    const[sc,sx]=cv(128,96),st=tex(sc);add(new T.BoxGeometry(.12,.42,.6),new T.MeshBasicMaterial({map:st,toneMapped:false}),d*.42,4.35,0,false);nets.at(-1).clock=[sx,st,-1]}
  // stands: far side and both ends (the camera sits in the near side)
  const seatM=M({color:new T.Color(home.c1).multiplyScalar(.35),roughness:.7});const conc=M({color:'#15171e',roughness:.95}),far=[];const rows=hi?20:17;const step=(len,cx,cz,rot,to=g,seats=far)=>{const b=new T.Group();b.position.set(cx,0,cz);b.rotation.y=rot;to.add(b);b.updateMatrixWorld(true);for(let r=0;r<rows;r++){const y=.25+r*.42+(r>9?.9:0),z=-(1.6+r*.86+(r>9?1.4:0)),w=len+r*1.25;const m=new T.Mesh(new T.BoxGeometry(w,.5+(r===10?1.4:0),.9),conc);m.position.set(0,y-.25-(r===10?.7:0),z);m.receiveShadow=r<3;b.add(m);
      const sb=new T.Mesh(new T.BoxGeometry(w,.5,.07),seatM);sb.position.set(0,y+.24,z+.42);b.add(sb);const n=Math.floor(w/.6);for(let i=0;i<n;i++){if(Math.abs((i+.5)%17)<1)continue;if(R()<.05)continue;const v=new T.Vector3(-w/2+(i+.5)*w/n+(R()-.5)*.12,y,z+.1).applyMatrix4(b.matrixWorld);seats.push([v.x,v.y,v.z,rot+(R()-.5)*.3,r])}}};
  step(33,0,-10.6,0);step(21,-18.2,0,Math.PI/2);step(21,18.2,0,-Math.PI/2);
  // The near side is only there for cameras inside the court (replays, contests, the free camera); the usual camera sits in it.
  const near=new T.Group(),nseats=[];near.visible=false;g.add(near);step(33,0,10.6,Math.PI,near,nseats);
  const at=crowdAtlas(ren,home),qg=new T.PlaneGeometry(.92,1.38);qg.translate(0,.62,0);const cm=new T.MeshBasicMaterial({map:at.tex,alphaTest:.5,side:T.DoubleSide});
  cm.onBeforeCompile=s=>{s.uniforms.time=u.time;s.uniforms.hype=u.hype;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 inf;uniform float time,hype;varying float shade;').replace('#include <uv_vertex>',`float up=step(inf.z,hype*(.82+.4*max(0.,sin(instanceMatrix[3].x*.24+instanceMatrix[3].z*.2-time*3.2))));vMapUv=(uv*.94+.03+vec2(inf.x,inf.y+up))/vec2(${at.nx}.,${at.ny}.);shade=inf.w;`).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=up*max(0.,sin(time*(8.+inf.z*4.)+inf.x*3.+inf.z*40.))*.22+sin(time*1.3+inf.z*30.)*.012;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float shade;').replace('#include <opaque_fragment>','outgoingLight*=shade*mix(vec3(.78,.86,1.12),vec3(1.05,.95,.8),clamp(shade*1.2,0.,1.));\n#include <opaque_fragment>')};
  const fans=(seats,to,qg)=>{const im=new T.InstancedMesh(qg,cm,seats.length),inf=new Float32Array(seats.length*4),o=new T.Object3D();seats.forEach((s,i)=>{o.position.set(s[0],s[1]+.02,s[2]);o.rotation.y=s[3];const k=.92+R()*.14;o.scale.set(R()<.5?-k:k,k,k);o.updateMatrix();im.setMatrixAt(i,o.matrix);const f=R()*32|0;inf.set([f%16,(f/16|0)*2,.12+R()*.95,(.5-.019*s[4])*(.7+R()*.5)],i*4)});qg.setAttribute('inf',new T.InstancedBufferAttribute(inf,4));im.frustumCulled=false;to.add(im)};fans(far,g,qg);fans(nseats,near,qg.clone());
  // LED boards
  const[lc,lx]=cv(2048,64),lt=tex(lc);lt.wrapS=T.RepeatWrapping;const words=['MARY JAM',home.name.toUpperCase(),'LET IT FLY',`${home.city} ${home.name}`.toUpperCase(),'MAKE SOME NOISE'];lx.fillStyle=home.c1;lx.fillRect(0,0,2048,64);lx.font='46px Anton,Impact,"Arial Narrow",sans-serif';lx.textBaseline='middle';let px=30;for(let i=0;px<1980;i++){const w=words[i%5];lx.fillStyle=i%2?'#fff':home.c2;const m=lx.measureText(w).width;if(px+m>2030)break;lx.fillText(w,px,34);px+=m+20;if(px+50<2030)drawEmblem(lx,px+25,32,27,home,img);px+=70}
  const led=new T.MeshBasicMaterial({map:lt,color:new T.Color(1.5,1.5,1.5),toneMapped:true});const bd=(w,h,x,y,z,ry,to=g)=>{const ge=new T.PlaneGeometry(w,h);const uv=ge.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*w/(h*32));const m=new T.Mesh(ge,led);m.position.set(x,y,z);m.rotation.y=ry;to.add(m)};bd(30,.8,0,.42,10.75,Math.PI,near);bd(48,1,0,5.15,20.2,Math.PI,near);
  bd(30,.8,0,.42,-10.75,0);bd(20,.8,-18.3,.42,0,Math.PI/2);bd(20,.8,18.3,.42,0,-Math.PI/2);bd(48,1,0,5.15,-20.2,0);bd(34,1,-27.8,5.15,0,Math.PI/2);bd(34,1,27.8,5.15,0,-Math.PI/2);
  // upper dark bowl with phone lights
  const wall=new T.Mesh(new T.CylinderGeometry(42,42,26,48,1,true),new T.MeshBasicMaterial({color:'#05060a',side:T.BackSide}));wall.position.y=12;g.add(wall);
  const sg=new T.BufferGeometry(),sp=[];for(let i=0;i<260;i++){const a=Math.PI*(1+R()),r=30+R()*9;sp.push(Math.cos(a)*r,9+R()*7,Math.sin(a)*r*.8)}sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));g.add(new T.Points(sg,new T.PointsMaterial({color:'#cfe0ff',size:.07,transparent:true,opacity:.7})));
  const lamp=new T.MeshBasicMaterial({color:new T.Color(7,6.8,6.2)});for(let i=-3;i<=3;i++)for(const z of[-9,-4]){const m=new T.Mesh(new T.BoxGeometry(1.8,.1,.7),lamp);m.position.set(i*4.6,14,z);m.rotation.x=.5;g.add(m)}
  // lights
  const key=new T.DirectionalLight('#fff3e2',2.55);key.position.set(-4,19,9);key.target.position.set(0,0,0);key.castShadow=true;key.shadow.mapSize.set(hi?4096:2048,hi?4096:2048);Object.assign(key.shadow.camera,{left:-17,right:17,top:12,bottom:-12,near:5,far:34});key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=3;g.add(key,key.target);
  const f2=new T.DirectionalLight('#dbe6ff',1.0);f2.position.set(9,13,-10);g.add(f2);g.add(new T.HemisphereLight('#e6ecff','#8a5a30',.5));
  // surroundings for reflections
  const es=new T.Scene();es.background=new T.Color('#0b0d14');const em=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide});const eb=(w,h,x,y,z,rx,ry,m)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.set(rx,ry,0);es.add(q)};
  eb(60,40,0,-2,0,-Math.PI/2,0,em('#b07a45',.55));for(let i=-3;i<=3;i++)for(const z of[-6,0,6])eb(3,1.1,i*4.6,12,z,Math.PI/2,0,em('#fff6e8',14));eb(60,8,0,3,-18,0,0,em('#3a3f55',.8));eb(60,8,0,3,18,0,0,em('#3a3f55',.8));eb(60,1.2,0,1,-17,0,0,em(home.c1,2));
  const pm=new T.PMREMGenerator(ren),env=pm.fromScene(es,.03);scene.environment=env.texture;scene.environmentIntensity=.62;scene.fog=new T.Fog('#07080d',30,75);scene.background=new T.Color('#05060a');
  const extra=dress(ren,g,home,away,[img,img2],u);let hypeT=0;
  return{group:g,floor,nets,near,score:extra.score,joy:extra.joy,flash:extra.flash,hype(v){hypeT=Math.max(hypeT,v)},swish(d,p=1){const n=nets.find(n=>n.d===d);if(n)n.a=p},
    update(dt,t,sc){extra.update(dt);sc=Math.ceil(sc);u.time.value=t;hypeT=Math.max(.13,hypeT-dt*.42);u.hype.value+=(Math.min(1.1,hypeT)-u.hype.value)*Math.min(1,dt*7);lt.offset.x=(t*.02)%1;
      for(const n of nets){n.a=Math.max(0,n.a-dt*1.5);const p=n.g.attributes.position,s=n.a;let k=0;for(let r=0;r<=n.rows;r++){const v=r/n.rows,rad=RR*(1-.42*Math.pow(v,.8))+Math.sin(s*9+v*5)*.05*s*v,y=-.45*v+Math.max(0,s-.5)*Math.sin(s*14)*.16*v*v;for(let i=0;i<n.seg;i++){const a=(i+(r%2)*.5)/n.seg*Math.PI*2;p.setXYZ(k++,Math.cos(a)*rad+Math.sin(t*1.7+v)*.006*v,y,Math.sin(a)*rad)}}p.needsUpdate=true;
        const c=n.clock;if(c[2]!==sc){c[2]=sc;c[0].fillStyle='#050505';c[0].fillRect(0,0,128,96);c[0].fillStyle='#ff3b1f';c[0].font='900 84px "Arial Narrow",Arial,sans-serif';c[0].textAlign='center';c[0].textBaseline='middle';if(sc>=0)c[0].fillText(sc,64,52);c[1].needsUpdate=true}}},
    dispose(){scene.remove(g);g.traverse(o=>{o.geometry&&o.geometry.dispose();for(const m of[o.material].flat())if(m){m.map&&m.map.dispose();m.dispose()}});at.rt.dispose();extra.dispose();env.dispose();pm.dispose()}}}
export function makeBall(){const[c,x]=cv(1024,512);x.fillStyle='#c8602a';x.fillRect(0,0,1024,512);seed=5;for(let i=0;i<26000;i++){x.fillStyle=R()<.5?'rgba(90,35,10,.35)':'rgba(255,170,110,.22)';x.beginPath();x.arc(R()*1024,R()*512,1.5,0,7);x.fill()}
  x.strokeStyle='#17100c';x.lineWidth=9;x.beginPath();x.moveTo(0,256);x.lineTo(1024,256);for(const u of[0,512,1024]){x.moveTo(u,0);x.lineTo(u,512)}x.stroke();for(const u of[256,768]){x.beginPath();for(let i=0;i<=60;i++){const a=i/60*Math.PI*2;x.lineTo(u+Math.sin(a)*120,256+Math.cos(a)*165)}x.stroke()}
  const m=new T.Mesh(new T.SphereGeometry(.12,40,28),new T.MeshStandardMaterial({map:tex(c),roughness:.62,envMapIntensity:.8}));m.castShadow=true;return m}
