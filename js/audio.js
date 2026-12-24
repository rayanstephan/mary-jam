// Sound effects are made on the spot. The commentators are recordings: see commentary.js.
let ac,out,crowd,noise;export const opt={sound:true,voice:true};
export function unlock(){if(!opt.sound)return;if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=ac.createDynamicsCompressor();const m=ac.createGain();m.gain.value=.9;out.connect(m).connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);let a=0,b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;a=.98*a+.02*w;b=.8*b+.2*w;d[i]=(a*5+b*.8+w*.1)*.55}
    crowd=ac.createGain();crowd.gain.value=0;made=ac.createGain();for(const[f,q,v]of[[420,.6,1],[950,.8,.55],[2100,1.2,.16]]){const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=.8+Math.random()*.4;const p=ac.createBiquadFilter();p.type='bandpass';p.frequency.value=f;p.Q.value=q;const g=ac.createGain();g.gain.value=v;s.connect(p).connect(g).connect(made);s.start()}made.connect(crowd);crowd.connect(out)}
  if(ac.state!=='running')ac.resume().catch(()=>{})}
const on=()=>opt.sound&&ac&&ac.state==='running';
// The crowd's cheers are recordings (assets/sfx/crowd.json): 'big' and 'mid' roars, polite 'clap', and a stomp-and-clap 'beat'.
let fans,fanBufs={},cheerNow=null,lastFan={};
export function loadCrowd(){return fans||=fetch('assets/sfx/crowd.json'+(window.MJV||'')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(o=>o.clips).catch(()=>{fans=null;return null})}
// The court's own sounds are recordings too (assets/sfx/court.json, all CC0): bounces, the net, the rim, shoes, whistles. Until they have loaded, the made ones play.
let court,courtBufs={},lastRec={},hum=null;
export function loadCourt(){return court||=fetch('assets/sfx/court.json'+(window.MJV||'')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(async o=>{while(!ac)await new Promise(r=>setTimeout(r,300));for(const k in o.clips)courtBufs[k]=await decode(o.clips[k]);
  const b=courtBufs.arena0;hum=ac.createBufferSource();hum.buffer=b;hum.loop=true;[hum.loopStart,hum.loopEnd]=o.loop;const g=ac.createGain();g.gain.value=HUM;hum.connect(g).connect(crowd);hum.start(0,o.loop[0]);made.gain.setTargetAtTime(.18,ac.currentTime,.8)}).catch(()=>{court=null})}
const HUM=1;let made;
// pan is -1 (left) to 1 (right). Returns false when there is no recording yet.
function rec(kind,gain,rate=1,pan=0,at=0){const ks=Object.keys(courtBufs).filter(k=>k.replace(/\d$/,'')===kind);if(!ks.length)return false;let k;do k=ks[Math.random()*ks.length|0];while(ks.length>1&&k===lastRec[kind]);lastRec[kind]=k;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=courtBufs[k];s.playbackRate.value=rate*(.96+Math.random()*.08);g.gain.value=gain*(.9+Math.random()*.2);s.connect(g);if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(p).connect(out)}else g.connect(out);s.start(ac.currentTime+at);return true}
const decode=b=>{const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return ac.decodeAudioData(u.buffer)};
async function fan(kind,size,gain,at=0){if(!on())return;const my=cheerNow={size,t:ac.currentTime,g:null},c=await loadCrowd();if(!c)return;const ks=Object.keys(c).filter(k=>k.replace(/\d$/,'')===kind);let k;do k=ks[Math.random()*ks.length|0];while(ks.length>1&&k===lastFan[kind]);lastFan[kind]=k;
  if(!fanBufs[k])try{fanBufs[k]=await decode(c[k])}catch{return}
  if(cheerNow!==my||!on())return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=fanBufs[k];s.playbackRate.value=kind==='beat'?1:.95+Math.random()*.1;g.gain.value=gain*.72;s.connect(g).connect(out);s.start(ac.currentTime+at);my.g=g;my.s=s}
const fadeFans=t=>{const c=cheerNow;if(c&&c.g){c.g.gain.setTargetAtTime(0,ac.currentTime,t);try{c.s.stop(ac.currentTime+t*6)}catch{}}};
// size 0 to 1: polite clapping below .35, a cheer, then the whole arena from .8. A bigger cheer takes over from a smaller one.
export function cheer(size){if(!on())return;const c=cheerNow,age=c?ac.currentTime-c.t:99;if(c&&age<(c.size>1?3.5:1.2)&&c.size>=size)return;if(age<6)fadeFans(.12);if(size<.35)fan('clap',size,.4+size);else if(size<.8)fan('mid',size,.35+size*.65);else fan('big',size,.65+size*.35)}
// Arcade blasts have their own limiter, so the arena can roar without turning the commentators down.
let bb;const blastBus=()=>{if(!bb){bb=ac.createDynamicsCompressor();bb.threshold.value=-16;bb.knee.value=8;bb.ratio.value=8;bb.attack.value=.004;bb.release.value=.2;const m=ac.createGain();m.gain.value=1.1;bb.connect(m).connect(ac.destination)}return bb};
// Arcade mode, when a team scores: several roars at once from around the arena, and for the biggest plays a second wave. power is 1 to 2.5, as in boom.js.
export async function roar(power,gain=1){if(!on())return;const c0=cheerNow;if(c0&&c0.g)fadeFans(.12);const my=cheerNow={size:2,t:ac.currentTime,g:null},c=await loadCrowd();if(!c)return;
  const parts=[['big0',-.55,.97,0,1],['big1',.55,1.04,.05,1],['mid1',0,1,.02,.8]];if(power>=1.9)parts.push(['big1',-.35,.92,1.7,.95],['big0',.4,1.06,1.95,.95]);
  try{await Promise.all(parts.map(async([k])=>fanBufs[k]||=await decode(c[k])))}catch{return}
  if(cheerNow!==my||!on())return;const g=ac.createGain(),all=[];g.gain.value=gain*(.8+power*.12);g.connect(blastBus());
  for(const[k,pan,rate,at,v]of parts){const s=ac.createBufferSource(),a=ac.createGain();s.buffer=fanBufs[k];s.playbackRate.value=rate*(.98+Math.random()*.04);a.gain.value=v*.5;s.connect(a);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;a.connect(p).connect(g)}else a.connect(g);s.start(ac.currentTime+at);all.push(s)}
  my.g=g;my.s={stop:t=>all.forEach(s=>s.stop(t))}}
export function chant(){if(!on()||cheerNow&&ac.currentTime-cheerNow.t<5)return false;fan('beat',.1,.5);return true}
// The crowd joining in with a team's song: one clap all together, or a soft cheer that leaves the real cheers alone.
export async function along(kind,gain,at=0){if(!on())return;const t0=ac.currentTime+at,c=await loadCrowd();if(!c)return;const ks=Object.keys(c).filter(k=>k.replace(/\d$/,'')===kind);if(!ks.length)return;const k=ks[Math.random()*ks.length|0];try{fanBufs[k]||=await decode(c[k])}catch{return}
  if(!on()||ac.currentTime>t0+.06&&kind==='hit')return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=fanBufs[k];s.playbackRate.value=.97+Math.random()*.06;g.gain.value=gain;s.connect(g).connect(out);s.start(Math.max(ac.currentTime,t0))}
export function calm(){if(ac)fadeFans(.15);cheerNow=null}
export const context=()=>ac;
export function level(v){if(ac)crowd.gain.setTargetAtTime(opt.sound?v:0,ac.currentTime,.35)}
function tone(f0,f1,t,g,type='sine',at=0){const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),n+t);a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(a).connect(out);o.start(n);o.stop(n+t)}
function hiss(f,q,t,g,type='bandpass',at=0,f1){const s=ac.createBufferSource(),p=ac.createBiquadFilter(),a=ac.createGain(),n=ac.currentTime+at;s.buffer=noise;p.type=type;p.frequency.setValueAtTime(f,n);if(f1)p.frequency.exponentialRampToValueAtTime(f1,n+t);p.Q.value=q;a.gain.setValueAtTime(.0008,n);a.gain.linearRampToValueAtTime(g,n+t*.15);a.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(p).connect(a).connect(out);s.start(n,Math.random()*2);s.stop(n+t)}
export const sfx={
  bounce(v=1,pan=0){if(on()&&!(v>.85?rec('drop',.8,1,pan):rec('bounce',.25+.6*v,.94+.1*v,pan))){tone(170,62,.13,.5*v);hiss(900,1,.04,.25*v)}},swish(pan=0){if(on()&&!rec('swish',1.15,1.08,pan)){hiss(3200,.7,.32,1.1,'bandpass',0,5200);hiss(1500,.8,.18,.6,'bandpass',.05)}},
  rim(pan=0){if(on()&&!rec('rim',.8,1,pan)){for(const f of[410,667,1123,1710])tone(f,f*.985,.38,.11,'triangle');tone(140,80,.1,.3)}},board(pan=0){if(on()&&!rec('board',.75,.94,pan)){tone(120,70,.14,.5);hiss(600,1.5,.07,.4)}},
  slam(){if(on()){tone(95,38,.5,1);sfx.rim();hiss(500,.7,.4,1)}},// A deep thump, the blast rolling away, then a crackle of sparks.
  boom(p=1){if(on()){const v=.42+p*.14;tone(120,30,.5+p*.15,v*1.1);hiss(900,.5,.5+p*.3,v*1.5,'lowpass',0,90);hiss(2600,.6,.16,v*.5);for(let i=0;i<4+p*4;i++)hiss(2500+Math.random()*3500,3,.05,.25*v,'bandpass',.18+Math.random()*(.3+p*.25))}},shoe(v=.5,pan=0){if(on()&&!rec('squeak',.34*v,.8+Math.random()*.5,pan))tone(1500+Math.random()*700,2300+Math.random()*500,.07,.035,'triangle')},
  whistle(){if(on()&&!rec('whistle',.55))for(let i=0;i<7;i++)tone(2300+(i%2)*160,2350,.07,.12,'square',i*.05)},buzzer(){if(on()&&!rec('horn',.75))for(const f of[185,233,277])tone(f,f,1.1,.16,'sawtooth')},
  tick(){if(on())tone(1250,1250,.06,.1,'square')},
  click(){if(on())tone(620,880,.07,.12,'triangle')},push(){if(on()){tone(110,50,.16,.7);hiss(400,1,.12,.6)}},fire(){if(on())hiss(300,.6,1.1,1.6,'lowpass',0,1800)},green(){if(on()){tone(880,880,.12,.12,'triangle');tone(1320,1320,.2,.12,'triangle',.08)}}};
// For commentary.js: 'booth' is dry, 'arena' adds a light loudspeaker echo. Null until sound is allowed and running.
let lines;
export function bus(){if(!on())return null;if(!lines){const booth=ac.createGain(),arena=ac.createGain(),wet=ac.createGain(),d=ac.createDelay(.5),fb=ac.createGain(),lp=ac.createBiquadFilter();booth.gain.value=arena.gain.value=1.15;wet.gain.value=.2;d.delayTime.value=.11;fb.gain.value=.3;lp.type='lowpass';lp.frequency.value=2600;booth.connect(out);arena.connect(out);arena.connect(d);d.connect(lp).connect(wet).connect(out);lp.connect(fb).connect(d);lines={ac,booth,arena}}return lines}
