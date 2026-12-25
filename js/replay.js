// The last few seconds of play, kept as the exact poses that were on screen, so a replay shows what really happened.
import * as T from 'three';
const RATE=1/30,KEEP=12,q=new T.Quaternion(),r=new T.Quaternion(),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const write=(p,a,k)=>{const put=(v,n)=>{for(let i=0;i<n;i++)a[k++]=v[i]};put(p.root.position.toArray(),3);put(p.root.quaternion.toArray(),4);put(p.tilt.position.toArray(),3);put(p.tilt.quaternion.toArray(),4);put(p.bones[0].position.toArray(),3);for(const b of p.bones){const c=b.quaternion;a[k++]=c.x;a[k++]=c.y;a[k++]=c.z;a[k++]=c.w}return k};
const size=p=>17+p.bones.length*4;
const vec=(v,a,b,k,w)=>v.set(a[k]+(b[k]-a[k])*w,a[k+1]+(b[k+1]-a[k+1])*w,a[k+2]+(b[k+2]-a[k+2])*w),rot=(o,a,b,k,w)=>o.copy(q.fromArray(a,k).slerp(r.fromArray(b,k),w));
function read(p,a,b,k,w){const far=Math.hypot(a[k]-b[k],a[k+2]-b[k+2])>1;if(far)w=w<.5?0:1;vec(p.root.position,a,b,k,w);rot(p.root.quaternion,a,b,k+3,w);vec(p.tilt.position,a,b,k+7,w);rot(p.tilt.quaternion,a,b,k+10,w);vec(p.bones[0].position,a,b,k+14,w);k+=17;for(const x of p.bones){rot(x.quaternion,a,b,k,w);k+=4}p.root.updateMatrixWorld(true);return k}
export class Tape{
  constructor(){this.clear()}
  clear(){this.f=[];this.t=0;this.due=0;this.best=null;this.marks=[]}
  // Called once a drawn frame, after everything has been put in place.
  record(view,dt){if(dt<=0)return;this.t+=dt;if(this.t<this.due)return;this.due=this.t+RATE*.9;const all=[...view.players,view.ref.p],n=7+all.reduce((s,p)=>s+size(p),0),old=this.f.length&&this.f[0].t<this.t-KEEP?this.f.shift():null,a=old&&old.a.length===n&&!old.keep?old.a:new Float32Array(n);
    let k=0;for(const p of all)k=write(p,a,k);a.set(view.ball.position.toArray(),k);a.set(view.ball.quaternion.toArray(),k+3);this.f.push({t:this.t,a});while(this.marks.length&&this.marks[0].t<this.t-KEEP)this.marks.shift()}
  mark(kind,d,p){this.marks.push({t:this.t,kind,d,p})}
  // The seconds around `at`. Frames in a clip are never written over, so a clip can be kept.
  clip(from,to,info){const f=this.f.filter(x=>x.t>=from&&x.t<=to);if(f.length<12)return null;f.forEach(x=>x.keep=true);return{f,marks:this.marks.filter(m=>m.t>=from&&m.t<=to),...info}}
  last(s=KEEP){return this.clip(this.t-s,this.t,{at:null})}}
// Plays one clip: slower around the big moment, from a low camera beside the court and then one by the hoop.
export class Show{
  constructor(view,clip){this.v=view;this.c=clip;this.t=clip.f[0].t;this.end=clip.f.at(-1).t;this.i=0;this.m=0;this.look=null;this.cut=clip.at?clip.at-1.15:this.end;this.live=this.all().map(p=>{const a=new Float32Array(size(p));write(p,a,0);return[p,a]});this.ball=[view.ball.position.clone(),view.ball.quaternion.clone()]}
  all(){return[...this.v.players,this.v.ref.p]}
  // Puts everyone back where they stood when the replay was opened.
  close(){for(const[p,a]of this.live)read(p,a,a,0,0);this.v.ball.position.copy(this.ball[0]);this.v.ball.quaternion.copy(this.ball[1])}
  step(dt){
    const{v,c}=this,at=c.at,near=at&&this.t>at-.75&&this.t<at+.35;this.t+=dt*(near?.35:.8);if(this.t>=this.end)return false;this.pose(dt);this.camera(dt);if(v.smear)v.smear.track(v,dt*(near?.35:.8));return true}
  // Replay mode: the viewer picks the speed and the moment, and `free` leaves the camera to them.
  roll(dt,speed,free){this.t=Math.min(this.end,this.t+dt*speed);this.pose(dt*speed);if(free)this.look=null;else this.camera(dt)}
  get from(){return this.c.f[0].t}
  seek(t){this.t=clamp(t,this.from,this.end);this.i=0;this.m=this.c.marks.filter(m=>m.t<=this.t).length;this.look=null}
  pose(dt){const{v,c}=this;
    while(this.i<c.f.length-2&&c.f[this.i+1].t<=this.t)this.i++;const A=c.f[this.i],B=c.f[this.i+1],w=clamp((this.t-A.t)/(B.t-A.t||1),0,1);let k=0;for(const p of[...v.players,v.ref.p])k=read(p,A.a,B.a,k,w);
    if(Math.hypot(B.a[k]-A.a[k],B.a[k+1]-A.a[k+1],B.a[k+2]-A.a[k+2])>2.5)v.ball.position.fromArray(w<.5?A.a:B.a,k);else vec(v.ball.position,A.a,B.a,k,w);rot(v.ball.quaternion,A.a,B.a,k+3,w);
    while(this.m<c.marks.length&&c.marks[this.m].t<=this.t){const m=c.marks[this.m++];if(m.kind==='swish')v.arena.swish(m.d,m.p)}
    v.t+=dt;v.rings.forEach(x=>x.visible=false);v.boom.update(dt);for(const f of v.fx)if(f.l>0){f.l=0;f.s.visible=false}v.arena.update(dt,v.t,-1)}
  camera(dt){const{v,c}=this,b=v.ball.position,d=c.d||(b.x<0?-1:1),hoop=12.725*d,late=this.t>this.cut&&c.at,cut=late!==this.late;this.late=late;const L=this.look||=new T.Vector3(b.x,1.4,b.z),k=cut?1:1-Math.exp(-dt*5);L.x+=(b.x-L.x)*k;L.y+=(clamp(b.y,.9,3.1)*.75+.35-L.y)*k;L.z+=(b.z-L.z)*k;
    const cam=v.cam;if(late)cam.position.set(hoop-d*4.4,1.15,(c.z||0)>0?-4.6:4.6);else cam.position.set(clamp(b.x-d*1.5,-11,11)*.8,1.5,8.6);const l=cam.position.distanceTo(L);cam.lookAt(L);const wide=cam.aspect<1.4?1.25:1;cam.fov=clamp(2*Math.atan(2.35/l)*57.3*wide,30,58);cam.updateProjectionMatrix();cam.updateMatrixWorld()}}
