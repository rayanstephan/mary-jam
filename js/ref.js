// The referee: follows play from the far sideline and signals calls. Each device draws its own from the game's events,
// so nothing extra is sent in online games. The ref is not in view.players, whose order matches the game's players.
import * as T from 'three';
import {Player} from './characters.js';import {HL,HX} from './sim.js';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
// How long each signal lasts, in seconds. A ref who is standing still faces the camera for it.
const TIME={travel:1.7,three3:1.7,point:1.5,hold:9,up:.7,foul:1.5,line:1.6,three:1.5,threeGood:1.7,two:.9,one:.9,clock:1.6,out:1.5};
function shirt(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#f3f3f1';x.fillRect(0,0,512,512);x.fillStyle='#121316';for(let i=0;i<512;i+=26)x.fillRect(i,0,13,512);x.fillRect(0,212,512,300);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export class Ref{
  constructor(scene){
    const p=this.p=new Player({name:'Referee',num:'',h:1.86,hair:'short01'},{id:'',name:'',city:'',c1:'#121316',c2:'#121316',c3:'#ffffff'},true);p.uni.dispose();const m=p.mesh.jersey.material;this.tex=m.map=shirt();p.mesh.belt.material.color.set('#121316');p.mesh.shoes.material.color.set('#1b1c20');p.mesh.socks.material.color.set('#121316');
    // long trousers and short striped sleeves, painted on the body and pushed out a little so they hang like cloth
    const b=p.mesh.body.material,f=b.onBeforeCompile;b.customProgramCacheKey=()=>'ref';b.onBeforeCompile=s=>{f(s);
      s.vertexShader='varying vec3 vRp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;transformed+=objectNormal*(step(position.y,1.3)*step(abs(position.x),.45)*.03+step(1.45,position.y)*step(.19,abs(position.x))*step(abs(position.x),.4)*.022);');
      s.fragmentShader='varying vec3 vRp;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vRp.y<1.3&&abs(vRp.x)<.45)diffuseColor.rgb=vec3(.008,.008,.01);else if(vRp.y>1.45&&vRp.y<1.93&&abs(vRp.x)>.125&&abs(vRp.x)<.4)diffuseColor.rgb=mix(vec3(.9),vec3(.008),step(.5,fract(abs(vRp.x)*13.)));')};
    p.root.visible=false;scene.add(p.root);this.scene=scene;this.out=new T.Vector3();this.q={x:0,z:-2.8,y:0,f:0,act:'',t:0,k:0};this.vx=this.vz=0;this.at=null;this.next=null}
  dispose(){this.scene.remove(this.p.root);this.tex.dispose();this.p.dispose()}
  sign(k,dir=0){this.q.act='sign';this.q.k=k;this.q.t=0;this.dir=dir;this.next=null}
  hear(type,a,b,g,n){const p=g.p[a],team=a<n?0:1,d=team?-1:1; // a game event
    switch(type){
      case'foul':this.at=p&&{x:clamp(p.x-d*1.9,-HL+1,HL-1),z:clamp(p.z-2,-7,5)};this.sign('foul');break;
      case'line':this.sign('line',d);break;
      case'shot':if(p&&b<20&&(Math.abs(p.z)>6.7&&Math.abs(p.x)>HL-4.27||hyp(d*HX-p.x,p.z)>7.24))this.sign('three');break;
      case'score':if(this.q.k!=='foul'||!this.q.act)this.sign(b===3?'threeGood':b===1?'one':'two');break;
      case'violation':this.sign('clock');break;
      case'viol':this.sign(b===1?'three3':b===4||b===5?'travel':'point',team?1:-1);break;
      case'goaltend':this.sign('two');break;
      case'toss':this.q.act='';this.sign('hold');this.q.x=0;this.q.z=-.95;this.vx=this.vz=0;this.q.f=0;break;
      case'up':this.sign('up');break;
      case'out':this.sign('out',g.pos?1:-1);break;
      case'start':case'quarter':this.at=null}}
  update(g,dt,ball){
    const q=this.q,d=g.pos?-1:1;let x,z,top=5;this.p.root.visible=true;
    if(q.act){q.t+=dt;if(q.t>TIME[q.k]){q.act='';q.k=0}}
    if(g.ph!=='foul'&&g.ph!=='play')this.at=null;
    if(g.ph==='tip'){x=0;z=g.b.st==='toss'?(q.k==='hold'||q.k==='up'?-.95:-3.4):-2.8}else if(g.ph==='ft'){x=d*(HL-6.9);z=-4.9;top=4.2}else if(this.at){x=this.at.x;z=this.at.z;top=6.5}else{x=clamp(ball.x*.82-d*1.6,-11.5,11.5);z=-8.7}
    const dx=x-q.x,dz=z-q.z,l=hyp(dx,dz),still=q.act&&q.k!=='three'&&!(q.k==='foul'&&l>1.5),v=still||l<.25?0:Math.min(top,l*1.8),k=1-Math.exp(-dt*6);
    this.vx+=((l?dx/l*v:0)-this.vx)*k;this.vz+=((l?dz/l*v:0)-this.vz)*k;q.x+=this.vx*dt;q.z+=this.vz*dt;
    let f=still?0:hyp(this.vx,this.vz)>2?Math.atan2(this.vx,this.vz):Math.atan2(ball.x-q.x,ball.z-q.z),t=(f-q.f)%(Math.PI*2);if(t>Math.PI)t-=Math.PI*2;if(t<-Math.PI)t+=Math.PI*2;q.f+=t*(1-Math.exp(-dt*9));
    this.p.update(q,{ball,holding:false,dr:0,defending:false,hoopX:HX,out:this.out,sign:this},dt)}
  // Where the hands go for a signal. loc(v,right,up,forward) is in the ref's own directions. Returns how firmly each arm is held.
  arms(q,H,loc,R,L){
    const w=clamp(q.t/.16,0,1)*clamp((TIME[q.k]-q.t)/.2,0,1);let r=w,l=0;
    switch(q.k){
      case'foul':case'three':loc(R,.2,H*1.3,.04);break;
      case'threeGood':l=w;loc(R,.24,H*1.3,.04);loc(L,-.24,H*1.3,.04);break;
      case'one':case'two':{const s=clamp((q.t-.25)/.25,0,1);loc(R,.22,H*(1.24-.42*s),.12+.4*Math.sin(s*Math.PI/2));break}
      case'clock':loc(R,.1,H*(1.035+.05*Math.abs(Math.sin(q.t*9))),.04);break;
      case'hold':l=w;loc(R,.12,1.22,.5);loc(L,-.12,1.22,.5);break;
      case'up':{l=w;const s=clamp(q.t/.25,0,1);loc(R,.13,1.22+.9*s,.5-.2*s);loc(L,-.13,1.22+.9*s,.5-.2*s);break}
      case'travel':{l=w;const a=q.t*11;loc(R,.06,H*.68+.13*Math.sin(a),.36+.13*Math.cos(a));loc(L,-.06,H*.68-.13*Math.sin(a),.36-.13*Math.cos(a));break}
      case'three3':loc(R,.55+.25*Math.sin(q.t*7),H*.5,.3);break;
      case'line':case'out':case'point':if(this.dir>0){r=0;l=w;loc(L,-.9,H*.84,.25)}else loc(R,.9,H*.84,.25);break}
    return[r,l]}
}
