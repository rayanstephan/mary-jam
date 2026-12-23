// Touch, keyboard and controllers all become the same small set of actions.
import './nozoom.js';
export const inp={mx:0,mz:0,turbo:false,shoot:false,pass:0,steal:0};
const keys=new Set(),touch={mx:0,mz:0,turbo:false,shoot:false};let padPrev={};export let kind=matchMedia('(pointer:coarse)').matches?'touch':'keys';
const MAP={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'shoot',KeyJ:'shoot',KeyK:'pass',KeyE:'pass',KeyL:'steal',KeyF:'steal',ShiftLeft:'turbo',ShiftRight:'turbo'};
export function setup(root,onKind){
  const set=k=>{if(kind!==k){kind=k;onKind(k)}};
  addEventListener('keydown',e=>{const m=MAP[e.code];if(!m||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(document.body.dataset.screen==='game')e.preventDefault();set('keys');if(!e.repeat){if(m==='pass')inp.pass++;if(m==='steal')inp.steal++}keys.add(m)});
  addEventListener('keyup',e=>keys.delete(MAP[e.code]));addEventListener('blur',()=>keys.clear());
  const stick=root.querySelector('#stick'),nub=stick.firstElementChild,zone=root.querySelector('#zone');let id=null,ox=0,oy=0;
  zone.addEventListener('pointerdown',e=>{if(id!==null)return;set('touch');id=e.pointerId;zone.setPointerCapture(id);ox=e.clientX;oy=e.clientY;stick.style.left=ox+'px';stick.style.top=oy+'px';stick.classList.add('on')});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let x=(e.clientX-ox)/52,y=(e.clientY-oy)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}touch.mx=l<.18?0:x;touch.mz=l<.18?0:y;nub.style.transform=`translate(${x*42}px,${y*42}px)`});
  const up=e=>{if(e.pointerId!==id)return;id=null;touch.mx=touch.mz=0;nub.style.transform='';stick.classList.remove('on');stick.style.left=stick.style.top=''};zone.addEventListener('pointerup',up);zone.addEventListener('pointercancel',up);
  for(const b of root.querySelectorAll('[data-act]')){const a=b.dataset.act;const dn=e=>{e.preventDefault();set('touch');try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('dn');if(a==='pass'||a==='steal')inp[a]++;else touch[a]=true},u=()=>{b.classList.remove('dn');if(a in touch)touch[a]=false};b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('contextmenu',e=>e.preventDefault())}
}
export function poll(){let mx=(keys.has('r')?1:0)-(keys.has('l')?1:0)+touch.mx,mz=(keys.has('d')?1:0)-(keys.has('u')?1:0)+touch.mz,tb=keys.has('turbo')||touch.turbo,sh=keys.has('shoot')||touch.shoot;
  for(const p of(navigator.getGamepads?navigator.getGamepads():[])||[]){if(!p)continue;const ax=p.axes[0]||0,ay=p.axes[1]||0,b=i=>!!(p.buttons[i]&&p.buttons[i].pressed);if(Math.hypot(ax,ay)>.2){mx+=ax;mz+=ay}mx+=b(15)-b(14);mz+=b(13)-b(12);sh=sh||b(2);tb=tb||b(7)||b(5);const q=padPrev[p.index]||{};if(b(0)&&!q.a)inp.pass++;if((b(1)||b(3))&&!q.b)inp.steal++;padPrev[p.index]={a:b(0),b:b(1)||b(3)};break}
  const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}inp.mx=Math.round(mx*100)/100;inp.mz=Math.round(mz*100)/100;inp.turbo=tb;inp.shoot=sh;return inp}
