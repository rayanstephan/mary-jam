// The arena: floor, hoops, stands, crowd, lights.
import * as T from 'three';
import {HL,HW,HX,RIM,RR} from './sim.js';
import {drawEmblem} from './characters.js';
import {buildBowl,footShadows,maple} from './bowl.js';
import {dress} from './dressing.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const FX=16.6,FZ=9.9; // half size of the painted floor
function floorTextures(home,img,size){
  const W=size,H=Math.round(size*FZ/FX),[c,x]=cv(W,H),[rc,r]=cv(W>>1,H>>1),s=W/(FX*2),X=m=>(m+FX)*s,Z=m=>(m+FZ)*s;seed=11;
  // strips of maple cut from a photograph of the real wood, each a little lighter or darker than the next
  const wood=maple(),pw=.057*s*1.3;x.fillStyle='#d9b98a';x.fillRect(0,0,W,H);for(let y=0;y<H;y+=pw){let p=-R()*W*.05;while(p<W){const l=(.5+R()*1.5)*s,v=R(),k=R();if(wood)x.drawImage(wood,R()*500,R()*1000|0,Math.min(520,l*2.2),Math.max(6,pw*1.6),p,y,l,pw+.5);
      x.globalAlpha=k<.12?.17:.04+v*.09;x.fillStyle=k<.12?'#8f5a2c':v<.5?'#a86f38':'#e8c08a';x.fillRect(p,y,l,pw+.5);x.globalAlpha=.20;x.fillStyle='#4a2c12';x.fillRect(p,y,1,pw);x.globalAlpha=.13;x.fillRect(p,y,l,.8);x.globalAlpha=1;
      r.fillStyle=`rgb(0,${50+v*30|0},0)`;r.fillRect(p/2,y/2,l/2+1,pw/2+1);p+=l}}
  // the finish: honey-coloured varnish, and the joints between the panels the floor is laid from
  x.globalCompositeOperation='multiply';x.fillStyle='#ebc794';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=.16;x.fillStyle='#3a200c';for(let a=-FX;a<FX;a+=2.44)for(let b=-FZ,i=0;b<FZ;b+=1.22,i++)x.fillRect(X(a+(i%2)*1.22),Z(b),1.2,1.22*s);for(let b=-FZ;b<FZ;b+=1.22)x.fillRect(0,Z(b),W,1.2);x.globalAlpha=1;
  for(let i=0;i<260;i++){const a=R()*W/2,b=R()*H/2,q=(.2+R()*1.1)*s/2,gr=r.createRadialGradient(a,b,0,a,b,q);gr.addColorStop(0,'rgba(0,'+(R()<.6?120:30)+',0,.13)');gr.addColorStop(1,'rgba(0,70,0,0)');r.fillStyle=gr;r.fillRect(a-q,b-q,q*2,q*2)}
  const dull=c=>{const q=new T.Color(c),h={};q.getHSL(h);return'#'+q.setHSL(h.h,h.s*.88,h.l*.86).getHexString()},c1=dull(home.c1),c2=home.c2;const paint=(f,a=1)=>{x.globalAlpha=a;f();x.globalAlpha=1};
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
export function buildArena(ren,scene,home,away,img,hi,img2){
  const g=new T.Group();scene.add(g);const u={time:{value:0},hype:{value:0}};const M=o=>new T.MeshStandardMaterial(o);
  const[ft,fr]=floorTextures(home,img,hi?4096:2048);const floor=new T.Mesh(new T.PlaneGeometry(FX*2,FZ*2),M({map:ft,roughnessMap:fr,roughness:.95,metalness:0,envMapIntensity:.4}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;g.add(floor);
  const under=new T.Mesh(new T.PlaneGeometry(90,70),M({color:'#0c0d12',roughness:.9}));under.rotation.x=-Math.PI/2;under.position.y=-.03;under.receiveShadow=true;g.add(under);
  // hoops
  const steel0=M({color:'#23262e',roughness:.4,metalness:.7}),pad0=M({color:home.c1,roughness:.6}),rim0=M({color:'#ff4a12',roughness:.35,metalness:.4,emissive:'#5a1200'}),nets=[];
  const[bc,bx]=cv(512,300);bx.clearRect(0,0,512,300);bx.fillStyle='rgba(200,225,240,.13)';bx.fillRect(0,0,512,300);bx.strokeStyle='#fff';bx.lineWidth=14;bx.strokeRect(7,7,498,286);bx.lineWidth=9;bx.strokeRect(170,130,172,128);const bt=tex(bc);
  const seen=[];for(const d of[-1,1]){const[steel,pad,rimM]=[steel0,pad0,rim0].map(m=>{const c=m.clone();c.transparent=true;return c}),h=new T.Group();h.position.x=d*HX;g.add(h);const add=(ge,m,x,y,z,sh=true)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;h.add(o);return o};
    const gl=add(new T.BoxGeometry(.04,1.07,1.83),new T.MeshPhysicalMaterial({map:bt,transparent:true,roughness:.06,metalness:0,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}),d*.4,3.42,0,false);
    const mk=(x,y,z,w,hh,dd,m=steel)=>add(new T.BoxGeometry(w,hh,dd),m,x,y,z);mk(d*.4,2.84,0,.09,.1,1.86,pad);mk(d*.4,3.96,0,.06,.05,1.86);mk(d*.4,3.42,.93,.06,1.1,.05);mk(d*.4,3.42,-.93,.06,1.1,.05);
    // the stand: a heavy padded base well behind the baseline, a leaning mast, and a long lattice arm that carries the board out over the court
    const pipe=(x0,y0,z0,x1,y1,z1,w,m=steel)=>{const o=mk(d*(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,w,Math.hypot(x1-x0,y1-y0,z1-z0),w,m);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(d*(x1-x0),y1-y0,z1-z0).normalize());return o};
    mk(d*4.75,.47,0,1.9,.82,1.15,pad);mk(d*4.75,.05,0,2.1,.1,1.3);mk(d*4.75,.9,0,1.7,.05,.95);
    const[mx,my,kx,ky]=[3.15,3.2,4.35,.9],sides=[-.2,.2];for(const z of sides){pipe(kx,ky,z,mx,my,z,.13);pipe(mx,my,z,.5,3.7,z*.9,.085);pipe(3.45,2.65,z,.5,3.02,z*.9,.085);pipe(5.35,.9,z*1.6,mx+.08,my-.05,z,.075);
      const n=5;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,p=[mx+(.5-mx)*t,my+(3.7-my)*t],q=[3.45+(.5-3.45)*u,2.65+(3.02-2.65)*u],r=[mx+(.5-mx)*u,my+(3.7-my)*u];pipe(p[0],p[1],z,q[0],q[1],z*.95,.035);pipe(q[0],q[1],z*.95,r[0],r[1],z*.95,.035)}}
    for(let i=0;i<3;i++){const t=i/2;pipe(mx+(.6-mx)*t,my+(3.68-my)*t,-.2,mx+(.6-mx)*t,my+(3.68-my)*t,.2,.05)}
    pipe(4.12,1.0,0,3.42,2.35,0,.34,pad);pipe(.46,3.02,-.6,.46,3.02,.6,.07);
    const ring=add(new T.TorusGeometry(RR+.01,.012,10,40),rimM,0,RIM,0);ring.rotation.x=Math.PI/2;mk(d*.31,RIM-.03,0,.17,.06,.2,rimM);
    // net: a woven tube that swishes
    const seg=14,rows=9,pos=[],ix=[];for(let r=0;r<=rows;r++)for(let i=0;i<seg;i++)pos.push(0,0,0);for(let r=0;r<rows;r++)for(let i=0;i<seg;i++){const a=r*seg+i,b=(r+1)*seg+(i+(r%2))%seg,e=(r+1)*seg+(i+(r%2)+seg-1)%seg;ix.push(a,b,a,e)}
    const ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(pos,3));ng.setIndex(ix);const nm=new T.LineSegments(ng,new T.LineBasicMaterial({color:'#f4f4f4',transparent:true,opacity:.92}));nm.position.y=RIM;nm.frustumCulled=false;h.add(nm);nets.push({g:ng,d,a:0,seg,rows,sx:0,sz:0});
    // shot clock
    const[sc,sx]=cv(128,96),st=tex(sc);add(new T.BoxGeometry(.12,.42,.6),new T.MeshBasicMaterial({map:st,toneMapped:false}),d*.42,4.35,0,false);nets.at(-1).clock=[sx,st,-1];const ms=new Set;h.traverse(o=>o.material&&ms.add(o.material));for(const m of ms){m.transparent=true;m.userData.o=m.opacity}seen.push({d,ms,a:1,clock:h.children.at(-1)})}
  // The stands. The near side is only there for cameras inside the court (replays, contests, the free camera); the usual camera sits in it.
  const near=new T.Group();near.visible=false;g.add(near);const bowl=buildBowl(g,near,home,img,hi,u),feet=footShadows(34,hi);g.add(feet.mesh);
  // lights
  const key=new T.DirectionalLight('#fff3e2',2.2);key.position.set(-4,19,9);key.target.position.set(0,0,0);key.castShadow=true;key.shadow.mapSize.set(hi?2560:1536,hi?2560:1536);Object.assign(key.shadow.camera,{left:-17,right:17,top:12,bottom:-12,near:5,far:34});key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=3;g.add(key,key.target);
  const f2=new T.DirectionalLight('#dbe6ff',1.0);f2.position.set(9,13,-10);g.add(f2);g.add(new T.HemisphereLight('#e6ecff','#8a5a30',.75));
  // surroundings for reflections
  const es=new T.Scene();es.background=new T.Color('#0b0d14');const em=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide});const eb=(w,h,x,y,z,rx,ry,m)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.set(rx,ry,0);es.add(q)};
  eb(60,40,0,-2,0,-Math.PI/2,0,em('#b07a45',.55));for(let i=-3;i<=3;i++)for(const z of[-6,0,6])eb(3,1.1,i*4.6,12,z,Math.PI/2,0,em('#fff6e8',14));eb(60,8,0,3,-18,0,0,em('#3a3f55',.8));eb(60,8,0,3,18,0,0,em('#3a3f55',.8));eb(60,1.2,0,1,-17,0,0,em(home.c1,2));
  const pm=new T.PMREMGenerator(ren),env=pm.fromScene(es,.03);scene.environment=env.texture;scene.environmentIntensity=.62;scene.fog=new T.Fog('#0a0b10',38,120);scene.background=new T.Color('#05060a');
  const extra=dress(ren,g,home,away,[img,img2],u);let hypeT=0;
  return{group:g,floor,nets,near,feet,score:extra.score,joy:extra.joy,flash:extra.flash,hype(v){hypeT=Math.max(hypeT,v)},// The hoop fades when the camera at x looks through it from behind.
    ghost(x){for(const s of seen){const a=Math.max(.13,Math.min(1,1-(x*s.d-9.5)/2.5));if(a===s.a)continue;s.a=a;for(const m of s.ms)m.opacity=m.userData.o*a;s.clock.visible=a>.8}},swish(d,p=1){const n=nets.find(n=>n.d===d);if(n)n.a=p},
    update(dt,t,sc){extra.update(dt);sc=Math.ceil(sc);u.time.value=t;hypeT=Math.max(.13,hypeT-dt*.42);u.hype.value+=(Math.min(1.1,hypeT)-u.hype.value)*Math.min(1,dt*7);bowl.led.offset.x=(t*.02)%1;
      for(const n of nets){n.a=Math.max(0,n.a-dt*1.5);const p=n.g.attributes.position,s=n.a;let k=0;for(let r=0;r<=n.rows;r++){const v=r/n.rows,rad=RR*(1-.42*Math.pow(v,.8))+Math.sin(s*9+v*5)*.05*s*v,y=-.45*v+Math.max(0,s-.5)*Math.sin(s*14)*.16*v*v;for(let i=0;i<n.seg;i++){const a=(i+(r%2)*.5)/n.seg*Math.PI*2;p.setXYZ(k++,Math.cos(a)*rad+Math.sin(t*1.7+v)*.006*v,y,Math.sin(a)*rad)}}p.needsUpdate=true;
        const c=n.clock;if(c[2]!==sc){c[2]=sc;c[0].fillStyle='#050505';c[0].fillRect(0,0,128,96);c[0].fillStyle='#ff3b1f';c[0].font='900 84px "Arial Narrow",Arial,sans-serif';c[0].textAlign='center';c[0].textBaseline='middle';if(sc>=0)c[0].fillText(sc,64,52);c[1].needsUpdate=true}}},
    dispose(){scene.remove(g);g.traverse(o=>{o.geometry&&o.geometry.dispose();o.isInstancedMesh&&o.dispose();for(const m of[o.material].flat())if(m){m.map&&m.map.dispose();m.dispose()}});bowl.dispose();extra.dispose();env.dispose();pm.dispose()}}}
export function makeBall(){const[c,x]=cv(1024,512);x.fillStyle='#c8602a';x.fillRect(0,0,1024,512);seed=5;for(let i=0;i<26000;i++){x.fillStyle=R()<.5?'rgba(90,35,10,.35)':'rgba(255,170,110,.22)';x.beginPath();x.arc(R()*1024,R()*512,1.5,0,7);x.fill()}
  x.strokeStyle='#17100c';x.lineWidth=9;x.beginPath();x.moveTo(0,256);x.lineTo(1024,256);for(const u of[0,512,1024]){x.moveTo(u,0);x.lineTo(u,512)}x.stroke();for(const u of[256,768]){x.beginPath();for(let i=0;i<=60;i++){const a=i/60*Math.PI*2;x.lineTo(u+Math.sin(a)*120,256+Math.cos(a)*165)}x.stroke()}
  const m=new T.Mesh(new T.SphereGeometry(.12,40,28),new T.MeshStandardMaterial({map:tex(c),roughness:.62,envMapIntensity:.8}));m.castShadow=true;return m}
