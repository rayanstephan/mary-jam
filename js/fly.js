// The free camera. The game stands still while it flies: drag to look, the stick or the keys to move, pinch or scroll to go closer.
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const fly={x:0,y:3,z:9,yaw:0,pitch:0,on:false,up:0,mx:0,mz:0,push:0};
export function start(cam,at){const f=fly,x=clamp(at.x*.6+cam.position.x*.4,-12,12),y=2.6,z=clamp(at.z+7,2,9.2),dx=at.x-x,dz=at.z-z,dy=1.1-y;Object.assign(f,{x,y,z,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz)),fov:46,on:true,up:0,mx:0,mz:0,push:0})}
// Takes over from where another camera is now.
export function from(cam){const e=cam.rotation.clone().reorder('YXZ'),p=cam.position;Object.assign(fly,{x:p.x,y:p.y,z:p.z,yaw:e.y,pitch:e.x,fov:clamp(cam.fov,42,58),on:true,up:0,mx:0,mz:0,push:0})}
export function setup(root){
  const pts=new Map(),pad=root.querySelector('#fstick'),nub=pad.firstElementChild;let gap=0,sid=null;
  const area=root.querySelector('#fzone');area.addEventListener('pointerdown',e=>{try{area.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY]);gap=0});
  area.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(pts.size>1){const[a,b]=[...pts.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)fly.push+=(g-gap)*.02;gap=g}else{const k=fly.fov/innerHeight*Math.PI/180*1.2;fly.yaw+=dx*k;fly.pitch=clamp(fly.pitch+dy*k,-1.45,1.2)}});
  const off=e=>{pts.delete(e.pointerId);gap=0};area.addEventListener('pointerup',off);area.addEventListener('pointercancel',off);area.addEventListener('wheel',e=>{e.preventDefault();fly.push-=clamp(e.deltaY,-120,120)*.012},{passive:false});
  const mv=e=>{if(e.pointerId!==sid)return;const r=pad.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.4),y=(e.clientY-r.top-r.height/2)/(r.height*.4);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}fly.mx=l<.15?0:x;fly.mz=l<.15?0:y;nub.style.transform=`translate(${x*36}px,${y*36}px)`},end=e=>{if(e.pointerId!==sid)return;sid=null;fly.mx=fly.mz=0;nub.style.transform=''};
  pad.addEventListener('pointerdown',e=>{sid=e.pointerId;try{pad.setPointerCapture(sid)}catch{}mv(e)});pad.addEventListener('pointermove',mv);pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
  root.querySelectorAll('[data-fly]').forEach(b=>{const v=+b.dataset.fly;b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch{}fly.up=v});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>fly.up=0);b.addEventListener('contextmenu',e=>e.preventDefault())})}
export function move(cam,i,dt){
  const f=fly,mx=clamp(i.mx+f.mx,-1,1),mz=clamp(i.mz+f.mz,-1,1),v=5.5*dt,s=Math.sin(f.yaw),c=Math.cos(f.yaw),cp=Math.cos(f.pitch),p=f.push*(1-Math.exp(-dt*12));f.push-=p;const go=-mz*v+p;
  f.x+=c*mx*v-s*cp*go;f.z+=-s*mx*v-c*cp*go;f.y+=Math.sin(f.pitch)*go+(f.up+(i.shoot?1:0)-(i.turbo?1:0))*v*.7;
  f.x=clamp(f.x,-16.2,16.2);f.z=clamp(f.z,-9.6,9.6);f.y=clamp(f.y,.25,11);cam.position.set(f.x,f.y,f.z);cam.rotation.set(f.pitch,f.yaw,0,'YXZ');cam.fov=f.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
