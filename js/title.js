// The title page: the player from "Change name and look" alone on the home court, doing ball tricks in a loop.
// The ball's path comes first (TRACK: carried, bounced or tossed, with real gravity), then the hands are placed on it (HANDS),
// then the body and feet move under them (BODY, FEET). Distances are for a player 1.605 m tall and are scaled to the chosen
// height. x is the player's left, y up, z forward.
import * as T from 'three';
import {boneIndex} from './characters.js';import {gentle} from './boom.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),lerp=(a,b,k)=>a+(b-a)*k;
export const LOOP=15.6;const SPOT=new T.Vector3(1,0,5.5),FACE=1.15; // where on the court, and which way the camera looks at it from
const SPIN=[14.62,20.55],G=9.8; // the loop's length, and when the ball is on the finger (it runs past the loop's end)
// Where the ball is: [time, x, y, z, how it gets to the next one, where it bounces x z]. c carried, b bounced, a through the air.
const TRACK=[
 [0,-.345,1.57,.19,'c'],[1.15,-.30,1.52,.27,'c'],[1.55,-.25,1.49,.31,'c'],[1.95,-.29,1.53,.26,'c'],[2.75,-.25,1.80,.13,'c'],[3.95,-.27,1.82,.13,'c'],[4.65,-.31,1.54,.24,'c'],[4.95,-.30,1.48,.28,'a'],
 [5.45,-.12,1.02,.36,'c'],[5.72,-.29,.98,.34,'c'],[5.98,-.42,.76,.31,'b',-.45,.34],
 [6.32,-.43,.73,.30,'c'],[6.56,-.43,.73,.30,'b',-.45,.34],[6.90,-.41,.71,.32,'c'],[7.14,-.31,.60,.40,'b',.01,.50],
 [7.42,.35,.60,.38,'c'],[7.66,.31,.60,.41,'b',-.01,.50],[7.94,-.39,.66,.32,'c'],[8.18,-.43,.70,.28,'b',-.45,.31],
 [8.52,-.43,.68,.30,'c'],[8.76,-.35,.60,.38,'b',.0,.13],[9.08,.40,.60,-.06,'c'],[9.36,.35,.60,.38,'b',.0,.13],
 [9.68,-.40,.63,-.05,'c'],[9.94,-.43,.72,.24,'b',-.45,.27],[10.28,-.42,.74,.18,'c'],[10.42,-.43,.78,-.01,'c'],[10.58,-.31,.79,-.20,'b',.02,-.36],
 [10.92,.38,.70,-.08,'c'],[11.20,.42,.72,.27,'b',.45,.31],[11.54,.42,.71,.30,'c'],[11.78,.30,.68,.38,'b',.08,.46],
 [12.16,0,.97,.36,'c'],[12.36,-.11,1.0,.34,'c'],[12.52,-.32,1.0,.17,'c'],[12.66,-.34,1.0,-.06,'c'],[12.80,-.19,1.0,-.24,'c'],[12.92,0,1.0,-.275,'c'],[13.04,.19,1.0,-.24,'c'],[13.18,.34,1.0,-.06,'c'],[13.32,.32,1.0,.17,'c'],[13.50,.10,1.01,.34,'c'],
 [13.90,-.12,1.03,.37,'c'],[14.12,-.24,1.24,.34,'a'],[14.62,-.33,1.48,.25,'c'],[14.90,-.34,1.45,.25,'c'],[15.25,-.345,1.54,.21,'c'],[15.6,-.345,1.57,.19,'c']];
// Hands on the ball: [from, to, [time, palm direction, finger direction], ...]. Written for the right hand; the left hand's are mirrored in x.
const TOP=[[.12,-1,.02],[.1,-.15,1]],OUT=[[.72,-.66,0],[.05,-.45,1]],IN=[[.55,-.78,0],[.05,-.35,1]],BOTH=[[1,.12,-.12],[.25,.35,.95]],SIDE=[[1,.1,0],[.05,-1,.25]],BACK=[[.42,.35,.85],[.8,-.6,-.1]];
const HANDS={R:[
 [5.43,5.98,[5.43,...BOTH],[5.72,[.8,-.4,-.1],[.2,.05,1]],[5.98,...TOP]],[6.32,6.56,[6.32,...TOP],[6.56,...TOP]],[6.90,7.14,[6.90,...TOP],[7.14,...OUT]],[7.94,8.18,[7.94,...IN],[8.18,...TOP]],
 [8.52,8.76,[8.52,...TOP],[8.76,...OUT]],[9.68,9.94,[9.68,...IN],[9.94,...TOP]],[10.28,10.58,[10.28,...TOP],[10.42,[.6,-.75,-.1],[-.05,-.6,.5]],[10.58,[.72,-.35,.55],[.3,-.9,-.25]]],
 [12.16,12.96,[12.16,...BOTH],[12.40,...BOTH],[12.62,...SIDE],[12.92,...BACK]],[13.48,14.12,[13.48,...BOTH],[13.90,[.45,.88,0],[.1,.1,1]],[14.12,[.2,.97,-.1],[-.1,.25,.95]]]],
L:[[5.43,5.70,[5.43,...BOTH],[5.70,...BOTH]],[7.42,7.66,[7.42,...IN],[7.66,...OUT]],[9.08,9.36,[9.08,...IN],[9.36,...OUT]],[10.92,11.20,[10.92,...IN],[11.20,...TOP]],[11.54,11.78,[11.54,...TOP],[11.78,...IN]],
 [12.16,12.34,[12.16,...BOTH],[12.34,...BOTH]],[12.88,14.10,[12.88,...BACK],[13.20,...SIDE],[13.44,...BOTH],[13.90,[.95,-.2,-.2],[.2,.3,.95]],[14.10,[.9,-.1,-.4],[-.3,.4,.8]]]]};
// The free hand on its way: [time, wrist x y z, palm direction, finger direction]
const HIP=[.245,.945,-.005,[.85,-.1,.5],[.45,-.75,.35]],FREE=[.33,.86,.26,[.35,-.85,-.2],[.1,.1,1]];
const VIA={R:[[5.2,-.27,1.12,.32,[.8,.5,-.2],[.15,.4,.9]],[7.55,-.33,.80,.24,[.4,-.85,0],[.1,0,1]],[9.22,-.36,.76,.16,[.4,-.85,0],[.1,0,1]],[10.90,-.34,.80,.06,[.6,-.7,0],[.1,-.3,1]],[11.5,-.32,.84,.24,[.4,-.85,0],[.1,0,1]],[13.22,-.28,.96,.12,[.9,-.2,0],[.1,-.2,1]],[14.36,-.31,1.14,.29,[.6,.6,-.4],[0,.8,.5]]],
L:[[-1.0,.30,1.05,.30,[.7,-.4,-.3],[.2,.3,.9]],[-.15,...HIP],[.75,...HIP],[1.28,.0,1.43,.40,[.95,0,-.25],[-.1,.5,.8]],[1.52,-.06,1.43,.26,[1,0,.1],[.25,.6,.75]],[1.75,.10,1.27,.22,[.8,-.3,.1],[.1,.3,.9]],[2.5,...HIP],[4.55,...HIP],[5.1,.18,1.0,.28,[.95,.1,-.1],[.15,.3,.95]],
 [6.1,...FREE],[7.05,...FREE],[8.3,...FREE],[8.75,...FREE],[10.0,...FREE],[10.5,.36,.82,.12,[.4,-.8,0],[.1,-.2,1]],[12.6,.28,.96,.10,[.7,-.3,.2],[.1,-.6,.7]]]};
// Hips: [time, x, height below standing, z, tilt forward, turn, lean of the upper body forward, turn, sideways]
const BODY=[[0,.03,.012,0,.02,.05,-.02,-.05,-.03],[1.5,.0,.03,0,.03,-.06,.03,-.16,.02],[2.8,.05,.0,0,.0,.05,-.09,.0,-.07],[3.9,.05,.0,0,.0,.05,-.09,.0,-.07],[4.8,.01,.05,0,.04,-.03,.04,-.06,0],[5.45,0,.07,0,.05,-.05,.07,-.06,0],[6.1,-.02,.12,-.02,.12,-.12,.14,-.02,.03],[6.9,-.02,.13,-.02,.13,-.12,.16,-.02,.03],
 [7.2,.0,.19,-.03,.18,-.05,.27,-.05,.0],[7.6,.02,.19,-.03,.18,.08,.27,.05,0],[8.1,-.01,.13,-.03,.13,-.05,.17,0,0],[8.8,.0,.19,-.02,.15,-.18,.27,.03,0],[9.4,.0,.19,-.02,.15,.18,.27,-.03,0],[9.95,-.02,.13,-.01,.1,-.05,.14,-.03,0],[10.5,.02,.11,.05,.03,-.16,.08,-.16,-.02],[10.9,.0,.12,.03,.07,.1,.12,.1,0],[11.6,.02,.13,-.01,.12,.1,.15,.03,-.02],
 [12.2,0,.08,0,.05,0,.06,0,0],[12.65,.02,.05,.03,-.02,-.1,-.01,-.15,0],[12.95,0,.05,.04,-.04,0,-.03,0,0],[13.25,-.02,.05,.03,-.02,.1,-.01,.15,0],[13.8,0,.09,0,.05,-.05,.07,-.08,.02],[14.15,0,.02,0,.0,-.03,-.02,-.05,0],[14.75,.01,.05,0,.02,-.02,.03,-.05,0],[15.6,.03,.012,0,.02,.05,-.02,-.05,-.03]];
// Feet: [time it leaves, time it lands, x, z, turned out]
const FEET={R:[[0,0,-.13,.03,.22],[5.5,5.78,-.23,-.03,.25],[8.28,8.50,-.19,-.20,.2],[9.10,9.33,-.18,.24,.12],[9.98,10.2,-.21,.02,.25],[12.0,12.25,-.16,.0,.22],[14.72,14.95,-.13,.03,.22]],
 L:[[0,0,.15,-.03,.3],[5.66,5.94,.22,.0,.25],[8.24,8.48,.18,.24,.12],[9.12,9.35,.19,-.20,.2],[10.02,10.26,.21,.0,.25],[12.08,12.35,.17,.0,.25],[14.95,15.2,.15,-.03,.3]]};
// Eyes on the ball (1) or on you (0)
const LOOK=[[0,.15],[.5,.1],[1.0,.9],[1.7,.85],[2.2,.8],[3.0,.65],[3.3,.05],[4.3,.05],[4.6,.9],[5.6,.8],[6.0,.35],[6.4,.1],[7.0,.2],[7.6,.3],[8.4,.15],[9.0,.35],[9.6,.2],[10.3,.05],[11.2,.05],[11.8,.6],[12.2,.5],[12.5,.05],[13.4,.1],[13.8,.9],[14.9,.95],[15.6,.15]];
// ------------------------------------------------------------ reading the tables
const herm=(a,b,va,vb,d,k)=>{const k2=k*k,k3=k2*k;return a*(2*k3-3*k2+1)+b*(3*k2-2*k3)+va*d*(k3-2*k2+k)+vb*d*(k3-k2)};
// Smooth through every row, without swinging past a row where the value stops rising or falling.
function curve(rows,t,o){let i=0;while(i<rows.length-2&&t>=rows[i+1][0])i++;const n=rows.length,A=rows[i],B=rows[i+1],Z=i?rows[i-1]:rows[n-2],Y=i+2<n?rows[i+2]:rows[1],tz=i?Z[0]:Z[0]-LOOP,ty=i+2<n?Y[0]:Y[0]+LOOP,d=B[0]-A[0],k=clamp((t-A[0])/d,0,1);
  const sl=(a,b,c,ta,tb,tc)=>{const p=(b-a)/(tb-ta),q=(c-b)/(tc-tb);return p*q<=0?0:2*p*q/(p+q)};for(let e=1;e<A.length;e++)o[e-1]=herm(A[e],B[e],sl(Z[e],A[e],B[e],tz,A[0],B[0]),sl(A[e],B[e],Y[e],A[0],B[0],ty),d,k);return o}
const mod=t=>((t%LOOP)+LOOP)%LOOP;
function path(r){ // the ball's track, with speeds so that catches and releases join the bounces smoothly
  const N=TRACK.map(([t,x,y,z,k,bx,bz])=>({t,p:[x,y,z],k,bx,bz,in:null,out:null})),n=N.length-1;
  for(let i=0;i<n;i++){const a=N[i],b=N[i+1],d=b.t-a.t;if(a.k==='a'){a.out=[(b.p[0]-a.p[0])/d,(b.p[1]-a.p[1])/d+G*d/2,(b.p[2]-a.p[2])/d];b.in=[a.out[0],a.out[1]-G*d,a.out[2]]}
    if(a.k==='b'){const hd=a.p[1]-r,hu=b.p[1]-r;a.td=d*Math.sqrt(hd)/(Math.sqrt(hd)+Math.sqrt(hu)*1.12);const u=d-a.td;a.out=[(a.bx-a.p[0])/a.td,-hd/a.td+G*a.td/2,(a.bz-a.p[2])/a.td];b.in=[(b.p[0]-a.bx)/u,hu/u-G*u/2,(b.p[2]-a.bz)/u];a.up=hu/u+G*u/2}}
  for(let i=0;i<=n;i++){const a=N[i],p=N[i?i-1:n-1],q=N[i<n?i+1:1],tp=i?p.t:p.t-LOOP,tq=i<n?q.t:q.t+LOOP;const v=[0,1,2].map(e=>{const A=(a.p[e]-p.p[e])/(a.t-tp),B=(q.p[e]-a.p[e])/(tq-a.t);return e===1&&A*B<=0?0:(A+B)/2});a.in||=a.out||v;a.out||=a.in||v}
  return(t,o)=>{t=mod(t);let i=0;while(i<n-1&&t>=N[i+1].t)i++;const a=N[i],b=N[i+1],d=b.t-a.t,s=t-a.t;
    if(a.k==='c')return o.set(...[0,1,2].map(e=>herm(a.p[e],b.p[e],a.out[e],b.in[e],d,s/d)));
    if(a.k==='a')return o.set(a.p[0]+a.out[0]*s,a.p[1]+a.out[1]*s-G*s*s/2,a.p[2]+a.out[2]*s);
    if(s<a.td)return o.set(a.p[0]+a.out[0]*s,a.p[1]+a.out[1]*s-G*s*s/2,a.p[2]+a.out[2]*s);const u=s-a.td;return o.set(a.bx+b.in[0]*u,r+a.up*u-G*u*u/2,a.bz+b.in[2]*u)}}
// ------------------------------------------------------------ hands
// Three fingers folded away so that one can point: worked out from the player model itself, whose fingers share one bone.
const cache={};
function pointing(p,h){
  const g=p.mesh.body.geometry;if(cache[p.arch])return cache[p.arch];const pos=g.attributes.position,ji=g.attributes.skinIndex,jw=g.attributes.skinWeight,D=new Float32Array(pos.count*3),v=V(),q=Q(),R=h.R;let tip=null,far=0;
  const side=V().crossVectors(R.fd,R.fp).normalize(); // across the hand; bending turns about it
  const w=[],lat=[],len=[];let lo=9,hi=-9;for(let i=0;i<pos.count;i++){let s=0;for(let e=0;e<4;e++)if(ji.array[i*4+e]===R.iF)s+=jw.array[i*4+e]/255;w[i]=s;if(s<.03)continue;v.fromBufferAttribute(pos,i).sub(R.fing);lat[i]=v.dot(side);len[i]=v.dot(R.fd);if(s>.9){lo=Math.min(lo,lat[i]);hi=Math.max(hi,lat[i])}}
  const th=V().copy(R.thumb).sub(R.fing).dot(side)>0?1:-1,at=i=>(th>0?lat[i]-lo:hi-lat[i])/(hi-lo); // 0 at the little finger, 1 at the first
  const cut=i=>.70+clamp((len[i]-.012)/.035,0,1)*.10,L2=.030;
  for(let i=0;i<pos.count;i++){if(!(w[i]>=.03))continue;v.fromBufferAttribute(pos,i).sub(R.fing);if(at(i)>cut(i)){if(len[i]>far){far=len[i];tip=v.clone()}continue}
    const x=v.clone(),k2=ease((len[i]-L2+.006)/.012),k1=w[i]*ease((len[i]+.004)/.016);v.addScaledVector(R.fd,-L2).applyQuaternion(q.setFromAxisAngle(side,1.65*k2)).addScaledVector(R.fd,L2);v.applyQuaternion(q.setFromAxisAngle(side,1.25*k1)).sub(x);D.set([v.x,v.y,v.z],i*3)}
    const n=new T.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);n.boundingSphere=g.boundingSphere;n.morphTargetsRelative=true;n.morphAttributes.position=[new T.BufferAttribute(D,3)];
  // shading for the folded fingers
  const f=new T.BufferGeometry(),moved=new Float32Array(pos.count*3);for(let i=0;i<pos.count*3;i++)moved[i]=pos.array[i]+D[i];f.setAttribute('position',new T.BufferAttribute(moved,3));f.setIndex(g.index);f.computeVertexNormals();const N=g.attributes.normal,dn=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++)if(D[i*3]||D[i*3+1]||D[i*3+2]){v.fromBufferAttribute(N,i);dn[i*3]=f.attributes.normal.getX(i)-v.x;dn[i*3+1]=f.attributes.normal.getY(i)-v.y;dn[i*3+2]=f.attributes.normal.getZ(i)-v.z}f.dispose();n.morphAttributes.normal=[new T.BufferAttribute(dn,3)];
  return cache[p.arch]={g:n,tip,side}}
// A turn that takes one pair of directions (a, and b square to it) to another pair.
const m1=new T.Matrix4(),m2=new T.Matrix4(),x1=V(),y1=V(),z1=V();
const frame=(m,a,b)=>{x1.copy(a).normalize();z1.crossVectors(x1,b).normalize();y1.crossVectors(z1,x1);return m.makeBasis(x1,y1,z1)};
const turn=(q,a,b,A,B)=>q.setFromRotationMatrix(frame(m2,A,B).multiply(frame(m1,a,b).transpose()));
export class Title{
  constructor(view,p,calm=gentle()){
    this.view=view;this.p=p;this.calm=calm;this.t=0;this.n=0;const J=this.J=p.A.joints.map(a=>V(...a)),I=this.I=boneIndex();this.par=[];p.sk.bones.forEach((b,i)=>this.par[i]=p.bones.indexOf(b.parent));
    this.r=.12/p.scale;this.ball=path(this.r);this.wq=J.map(Q);this.wp=J.map(()=>V());this.cq=Q();
    this.h={};for(const s of'LR'){const m=s==='R'?-1:1,hand=J[I['hand'+s]],f=J[I['fing'+s]].clone().sub(hand),d=f.clone().normalize();
      // which way the palm and the fingers face in the model's resting pose
      const fd=V(m*.0156,-.973,.229).normalize(),fp=V(-m*.924,-.101,-.368).normalize(),P=fp.clone().addScaledVector(d,-fp.dot(d)).normalize();fp.addScaledVector(fd,-fp.dot(fd)).normalize();this.h[s]={m,d,P,fd,fp,fing:J[I['fing'+s]],thumb:J[I['thumb'+s]],iF:I['fing'+s],off:f}}
    const pt=pointing(p,this.h),b=p.mesh.body;b.geometry=pt.g;b.updateMorphTargets();this.pt=pt;
    this.flat=Q().setFromAxisAngle(pt.side,-.70);const tipDir=pt.tip.clone().applyQuaternion(this.flat);this.tipOff=tipDir.clone().add(this.h.R.off);this.tipDir=tipDir.normalize();this.tipP=this.h.R.P.clone();
    this.nodes={R:this.plan('R'),L:this.plan('L')};this.lights();this.backdrop();view.arena.score([0,0],0,1,'MARY JAM');this.spinQ=Q();this.cam0=null;view.rings.forEach(r=>r.visible=false);view.fx.forEach(f=>{f.l=0;f.s.visible=false});view.shake=0;view.ball.scale.setScalar(1);if(calm)this.t=3.5}
  // The arena's own lights, turned for a portrait: a warm key from the front, a strong edge from behind. The next game builds a new arena, with its usual lights.
  lights(){const g=this.view.arena.group,from=(o,x,y,z)=>{o.position.set(x,y,z).applyAxisAngle(up,FACE).add(SPOT);o.target.position.copy(SPOT).setY(.9);if(!o.target.parent)g.add(o.target);o.target.updateMatrixWorld()};
    g.children.slice().forEach(o=>{if(!o.isDirectionalLight)return;if(o.castShadow){from(o,-3.4,6.4,6.2);o.intensity=2.7;Object.assign(o.shadow.camera,{left:-1.9,right:1.9,top:1.9,bottom:-1.9,near:2,far:15});o.shadow.camera.updateProjectionMatrix();o.shadow.radius=4;o.shadow.normalBias=.008;o.shadow.bias=-.0003}else{from(o,4,5.5,-7);o.color.set('#cfe0ff');o.intensity=3.4}})}
  // Everything but the floor is far behind, so it is drawn small and out of focus, as a camera with a portrait lens would see it.
  // That also makes this page lighter to draw than a game.
  backdrop(){const v=this.view,a=v.arena;this.far=a.group.children.filter(o=>!o.isLight&&o!==a.floor&&o!==a.near&&!(o.isObject3D&&!o.children.length&&!o.geometry));
    const o={type:T.HalfFloatType};this.wide=new T.WebGLRenderTarget(4,4,o);this.soft=new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false});this.sky=v.scene.background;
    this.lens=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{m:{value:this.wide.texture},s:{value:new T.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D m;uniform vec2 s;varying vec2 u;void main(){vec3 c=vec3(0.);float k=0.;for(int i=0;i<40;i++){float f=float(i)+.5,r=sqrt(f/40.),a=f*2.39996;vec3 t=min(texture2D(m,u+vec2(cos(a),sin(a))*r*s).rgb,vec3(6.));float w=1.+dot(t,vec3(.4));c+=t*w;k+=w;}gl_FragColor=vec4(c/k*.62,1.);}'}));this.lens.frustumCulled=false;this.stage=new T.Scene();this.stage.add(this.lens);
    const mir=v.mirror;if(mir){this.mir=mir.onBeforeRender;mir.onBeforeRender=(...x)=>{if(this.done)return;this.show(true);this.mir.apply(mir,x);this.show(false)}}}
  show(on){for(const o of this.far)o.visible=on;this.view.scene.background=on?this.sky:this.soft.texture}
  render(){const v=this.view,r=v.ren,h=Math.min(360,Math.round(innerHeight*.45)),w=Math.round(h*innerWidth/innerHeight);if(this.wide.width!==w||this.wide.height!==h){this.wide.setSize(w,h);this.soft.setSize(w,h)}
    const m=v.mirror,mv=m&&m.visible,hid=[this.p.root,v.ball,v.arena.floor];this.show(true);for(const o of hid)o.visible=false;if(m)m.visible=false;const auto=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(this.wide);r.render(v.scene,v.cam);
    this.lens.material.uniforms.s.value.set(.0125*h/w,.0125);r.setRenderTarget(this.soft);r.render(this.stage,v.cam);r.setRenderTarget(null);r.shadowMap.autoUpdate=auto;for(const o of hid)o.visible=true;if(m)m.visible=mv;this.show(false);v.render();this.show(true)}
  dispose(){if(this.done)return;this.done=true;this.show(true);if(this.mir)this.view.mirror.onBeforeRender=this.mir;this.wide.dispose();this.soft.dispose();this.lens.geometry.dispose();this.lens.material.dispose()}
  // Everything each hand does, in order: on the ball, or passing through a place on the way.
  plan(s){const m=this.h[s].m,mir=a=>V(-a[0]*m,a[1],a[2]),L=[];// tables are for the right hand, whose palm faces +x
    for(const[a,b,...k]of HANDS[s])L.push({a,b,k:k.map(([t,P,F])=>[t,this.palm(s,mir(P),mir(F))])});for(const[t,x,y,z,P,F]of VIA[s])L.push({a:t,b:t,p:V(x,y,z),q:this.palm(s,mir(P),mir(F))});
    if(s==='R')L.push({a:SPIN[0]-LOOP,b:SPIN[1]-LOOP-.6,tip:1,k:[[0,turn(Q(),this.tipDir,this.tipP,V(.03,1,-.04),V(.85,0,-.5))]]});L.sort((a,b)=>a.a-b.a);return L}
  palm(s,P,F){const h=this.h[s];P=P.clone().normalize();F=F.clone().addScaledVector(P,-F.dot(P)).normalize();return turn(Q(),h.d,h.P,F,P)}
  // Hand and wrist while on the ball
  on(s,n,t,o,q){const h=this.h[s];if(n.tip)q.copy(n.k[0][1]);else{const k=n.k;let i=0;while(i<k.length-2&&t>k[i+1][0])i++;q.copy(k[i][1]).slerp(k[i+1][1],ease((t-k[i][0])/(k[i+1][0]-k[i][0])))}
    this.ball(t,o);if(n.tip){o.y-=this.r-.002;return o.sub(v0.copy(this.tipOff).applyQuaternion(q))}return o.addScaledVector(v0.copy(h.P).applyQuaternion(q),-(this.r+.016)).addScaledVector(v0.copy(h.d).applyQuaternion(q),-.066)}
  hand(s,t,o){const L=this.nodes[s],N=L.length;t=mod(t);if(t>=L[0].a+LOOP)t-=LOOP;let i=-1;while(i<N-1&&t>=L[i+1].a)i++;const wrapA=i<0,A=L[(i+N)%N],ta=wrapA?-LOOP:0;if(t<=A.b+ta){if(A.p){o.p.copy(A.p);o.q.copy(A.q)}else this.on(s,A,t-ta,o.p,o.q);o.g=A.tip?0:A.p?0:1;o.tip=A.tip?1:0;return o}
    const j=i+1,B=L[j%N],tb=j>=N?LOOP:0,a=A.b+ta,b=B.a+tb,d=b-a,k=(t-a)/d,end=(n,e,off,p,q,v)=>{if(n.p){p.copy(n.p);q.copy(n.q);const ii=(n===A?i:j),Pn=L[(ii-1+N)%N],Nn=L[(ii+1)%N];const at=(m,late)=>m.p?m.p:this.on(s,m,late?m.b:m.a,V(),Q());const wt=(m,late,ref,dir)=>{let x=late?m.b:m.a;while(dir<0&&x>ref)x-=LOOP;while(dir>0&&x<ref)x+=LOOP;return x};
        const pa=at(Pn,true),pb=at(Nn,false),t0=wt(Pn,true,n.a,-1),t1=wt(Nn,false,n.a,1);for(const c of'xyz'){const u=(n.p[c]-pa[c])/Math.max(.05,n.a-t0),w=(pb[c]-n.p[c])/Math.max(.05,t1-n.a);v[c]=u*w<=0?0:2*u*w/(u+w)}}
      else{const x=e?n.a:n.b;this.on(s,n,x,p,q);const y=this.on(s,n,x+(e?.008:-.008),V(),Q());v.copy(y).sub(p).multiplyScalar(e?125:-125);v.multiplyScalar(Math.min(1,1.1/(v.length()+1e-6))*.8)}};
    end(A,0,ta,pA,qA,vA);end(B,1,tb,pB,qB,vB);for(const c of'xyz')o.p[c]=herm(pA[c],pB[c],vA[c],vB[c],d,k);o.q.copy(qA).slerp(qB,ease(k));const g=n=>n.k&&!n.tip?1:0;o.g=lerp(g(A),g(B),ease(k));o.tip=lerp(A.tip?1:0,B.tip?1:0,B.tip?ease(k*1.6):ease(k*2.2));return o}
  // ---------------------------------------------------------- body
  put(i){const p=this.par[i];return this.wp[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(this.wq[p]).add(this.wp[p])}
  // Two bones and an end, bending towards `pole`.
  limb(a,b,c,goal,pole){const J=this.J,u0=v1.copy(J[b]).sub(J[a]),l0=v2.copy(J[c]).sub(J[b]),A=u0.length(),B=l0.length(),n0=v3.crossVectors(u0,l0).normalize(),S=this.wp[a],dir=v4.copy(goal).sub(S),d=clamp(dir.length(),Math.abs(A-B)*1.05,(A+B)*.997);dir.normalize();const pl=v5.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize(),c1=clamp((A*A+d*d-B*B)/(2*A*d),-1,1),U=v6.copy(dir).multiplyScalar(c1).addScaledVector(pl,Math.sqrt(1-c1*c1)),E=v7.copy(S).addScaledVector(U,A),W=v8.copy(S).addScaledVector(dir,d),Lw=W.sub(E).normalize(),n=v9.crossVectors(U,Lw).normalize();
    turn(this.wq[a],u0,n0,U,n);turn(this.wq[b],l0,n0,Lw,n);this.wp[b].copy(E);this.wp[c].copy(E).addScaledVector(Lw,B);this.miss=Math.max(this.miss||0,this.wp[c].distanceTo(goal))}
  pose(t){
    const I=this.I,W=this.wq,P=this.wp,J=this.J,b=curve(BODY,mod(t),bd),bl=this.ball(t,this.b||=V()),n=this.n,sw=(a,f,p=0)=>a*Math.sin(n*f+p);this.miss=0;
    // the body gives a little with every push of the ball, and leans towards the side it is on
    let sx=0,sy=0;for(let i=-3;i<=3;i++){this.ball(t+i*.07,v0);sx+=v0.x/7;sy+=v0.y/7}const low=clamp((1.05-sy)/.4,0,1),push=low*clamp((bl.y-.45)*1.2,-.4,.4);
    P[0].copy(J[0]);P[0].x+=b[0]+sx*.10*low+sw(.006,.9);P[0].y-=b[1]-push*.055;P[0].z+=b[2];W[0].setFromEuler(eu.set(b[3],b[4]+sx*.12*low,sw(.008,1.1)-sx*.05*low,'YXZ'));
    const br=Math.sin(n*1.9)*.008,sp=(i,k)=>{this.put(i);q0.setFromEuler(eu.set(b[5]*k+br*k,(b[6]+sx*.30*low)*k,(b[7]+sx*.16*low)*k+sw(.004,1.1,2),'YXZ'));W[i].copy(W[this.par[i]]).multiply(q0)};sp(I.spine,.28);sp(I.spine1,.34);sp(I.chest,.38);
    // head: towards the ball or towards you
    this.put(I.neck);const k=curve(LOOK,mod(t),lk)[0]*ease((bl.z-P[0].z)/.2);v0.copy(P[I.neck]);v0.y+=.13;v1.copy(bl).sub(v0).normalize();v2.copy(this.eye||v1).sub(v0).normalize();v1.multiplyScalar(k).addScaledVector(v2,1-k).normalize();
    q0.copy(W[I.chest]).invert();v1.applyQuaternion(q0);const yaw=clamp(Math.atan2(v1.x,v1.z),-1.1,1.1),pit=clamp(-Math.asin(clamp(v1.y,-1,1)),-.62,.6)+.02;W[I.neck].copy(W[I.chest]).multiply(q0.setFromEuler(eu.set(pit*.35,yaw*.4,0,'YXZ')));this.put(I.head);W[I.head].copy(W[I.neck]).multiply(q0.setFromEuler(eu.set(pit*.65,yaw*.6,-yaw*.06+sw(.02,.8),'YXZ')));
    // legs
    for(const s of'LR'){const m=s==='L'?1:-1,f=FEET[s],tt=mod(t);let i=0;while(i<f.length-1&&tt>=f[i+1][0])i++;const c=f[i],pr=f[(i-1+f.length)%f.length],u=i?ease((tt-c[0])/(c[1]-c[0])):1,x=lerp(pr[2],c[2],u),z=lerp(pr[3],c[3],u),a=m*lerp(pr[4],c[4],u),up=Math.sin(u*Math.PI)*.075,th=I['thigh'+s],sh=I['shin'+s],ft=I['foot'+s],to=I['toe'+s];
      this.put(th);const heel=J[ft].y,reach=v0.set(x,0,z).distanceTo(v1.set(P[th].x,0,P[th].z)),lift=clamp((reach-.16)*.9,0,.28)*(z<P[0].z-.08?1:0)+up*2.2;q0.setFromEuler(eu.set(lift,a,0,'YXZ'));
      // the ankle, over a foot that turns on its toes
      const g=v10.copy(J[ft]).sub(J[to]).applyQuaternion(q0);g.x+=x+Math.sin(a)*.09;g.y+=J[to].y+up;g.z+=z+Math.cos(a)*.09;W[ft].copy(q0);this.limb(th,sh,ft,g,v11.set(Math.sin(a)*1.1+m*.05,.0,1));P[ft].copy(g);this.put(to);W[to].copy(W[ft]).multiply(q0.setFromEuler(eu.set(-lift,0,0)))}
    // arms
    for(const s of'LR'){const h=this.h[s],m=h.m,H=this.hand(s,t,hs[s]),c=I['clav'+s],u=I['uarm'+s],l=I['larm'+s],w=I['hand'+s];this.put(c);
      // the shoulder goes with the arm
      const up=clamp((H.p.y-P[I.chest].y-.12)*.9,-.08,.42),fo=clamp((H.p.z-P[I.chest].z)*.55,-.28,.30);W[c].copy(W[I.chest]).multiply(q0.setFromEuler(eu.set(0,-m*fo,m*up,'YXZ')));this.put(u);
      const back=ease((P[I.chest].z-.02-H.p.z)/.2),high=ease((H.p.y-1.2)/.35),hip=ease(1-H.p.distanceTo(v0.set(m*HIP[0],HIP[1],HIP[2]))/.16);v11.set(m*(.55+.5*hip+.3*back-.1*high),-.75+.55*back+.45*hip,-.65+.25*hip-.3*back+.25*high).applyQuaternion(W[0]);
      if(s==='R'&&H.tip>0)v11.lerp(v6.set(-.25,-1,-.12).applyQuaternion(W[0]),H.tip);this.limb(u,l,w,H.p,v11);W[w].copy(H.q);
      // half of the wrist's turn happens in the forearm, as in a real arm
      q0.copy(W[l]).invert().multiply(H.q);v0.copy(J[w]).sub(J[l]).normalize();const d=q0.x*v0.x+q0.y*v0.y+q0.z*v0.z;let tw=2*Math.atan2(d,q0.w);if(tw>Math.PI)tw-=2*Math.PI;if(tw<-Math.PI)tw+=2*Math.PI;this['tw'+s]=tw;W[l].multiply(q1.setFromAxisAngle(v0,tw*.55));W[u].multiply(q1.setFromAxisAngle(v1.copy(J[l]).sub(J[u]).normalize(),tw*.12));
      const fi=I['fing'+s],tb=I['thumb'+s];this.put(fi);this.put(tb);const pt=s==='R'?H.tip:0;W[fi].copy(W[w]).multiply(q0.setFromAxisAngle(v0.crossVectors(h.fd,h.fp).normalize(),lerp(-.12*H.g+.06*(1-H.g),-.70,pt)));W[tb].copy(W[w]).multiply(q0.setFromAxisAngle(v0.crossVectors(h.fd,h.fp).normalize(),.35*pt));if(s==='R')this.p.mesh.body.morphTargetInfluences[0]=pt}
    // to the model's bones
    const B=this.p.bones;for(let i=0;i<B.length;i++){const a=this.par[i];if(a<0)B[i].quaternion.copy(W[i]);else B[i].quaternion.copy(W[a]).invert().multiply(W[i])}B[0].position.copy(P[0])}
  // How fast the ball turns: round the finger, forwards with a bounce, hardly at all in the hand.
  turning(t,dt){const u=mod(t),on=u>14.12?1:u<5.0?1:0,b=this.view.ball;if(on){const w=u>14.12?16:u<1.55?lerp(14,10.5,u/1.5):lerp(16,11,(u-1.55)/3.5);b.rotateOnWorldAxis(v0.set(this.lean||0,1,0).normalize(),w*dt)}else{this.ball(t,v1);this.ball(t-.02,v2);v1.sub(v2).multiplyScalar(50);const free=HANDS.R.concat(HANDS.L).every(([a,c])=>u<a||u>c);v0.set(v1.z,0,-v1.x).multiplyScalar(free?3.2:1.2).applyAxisAngle(up,this.p.root.rotation.y);if(free)v0.x+=1.5;const l=v0.length();if(l>.05)b.rotateOnWorldAxis(v0.multiplyScalar(1/l),l*dt)}}
  frame(dt){
    if(!this.calm){this.t+=dt;this.n+=dt}const v=this.view,p=this.p,t=this.t,s=p.scale,r=p.root;r.position.copy(SPOT);r.rotation.set(0,FACE-.30,0);p.tilt.rotation.set(0,0,0);p.tilt.position.set(0,0,0);
    this.camera(t,dt);this.eye=(this.eye||V()).copy(v.cam.position).sub(r.position).applyAxisAngle(up,-r.rotation.y).multiplyScalar(1/s);
    this.pose(t);r.updateMatrixWorld(true);v.ball.position.copy(this.b).multiplyScalar(s).applyAxisAngle(up,r.rotation.y).add(r.position);if(!this.calm)this.turning(t,dt);v.bp.copy(v.ball.position);if(!this.calm&&mod(t)>2.7&&mod(t-dt)<=2.7)v.arena.flash(.8);v.arena.update(this.calm?0:dt,this.n,24)}
  // Close for the finger spin, further back when the ball is on the floor. The player stands clear of the menu.
  camera(t,dt){const v=this.view,c=v.cam,as=innerWidth/innerHeight,H=this.p.pl.h,w=curve(ZOOM,mod(t),lk)[0],tall=as<1;const mid=lerp(.77,.53,w)*H,span=lerp(1.16,1.24,w)*H,d=6.2,a=FACE+.10+Math.sin(this.n*.13)*.09;
    // the part of the screen that is free of the menu: right of it, or above it on an upright phone
    const box=tall?{x:0,y:.19,h:.56}:{x:as<1.5?.36:as<1.95?.40:.5,y:0,h:1};const half=Math.atan(span/2/d/box.h);c.fov=half*2*57.2958;c.position.set(SPOT.x+Math.sin(a)*d,1.05,SPOT.z+Math.cos(a)*d);const th=Math.tan(half);v0.copy(SPOT).setY(mid).sub(c.position).normalize();const pitch=Math.asin(v0.y),yaw=Math.atan2(-v0.x,-v0.z);c.rotation.set(pitch-Math.atan(box.y*th),yaw+Math.atan(box.x*th*as),0,'YXZ');c.updateProjectionMatrix();c.updateMatrixWorld()}
}
const ZOOM=[[0,0],[4.6,0],[6.2,1],[11.8,1],[14.0,.35],[15.6,0]];
const bd=[],lk=[],eu=new T.Euler(),up=V(0,1,0),q0=Q(),q1=Q(),qA=Q(),qB=Q(),pA=V(),pB=V(),vA=V(),vB=V(),v0=V(),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),v7=V(),v8=V(),v9=V(),v10=V(),v11=V(),hs={L:{p:V(),q:Q()},R:{p:V(),q:Q()}};
