// Sound effects are made on the spot. The commentators are recordings: see commentary.js.
let ac,out,crowd,noise;export const opt={sound:true,voice:true};
export function unlock(){if(!opt.sound)return;if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=ac.createDynamicsCompressor();const m=ac.createGain();m.gain.value=.9;out.connect(m).connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);let a=0,b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;a=.98*a+.02*w;b=.8*b+.2*w;d[i]=(a*5+b*.8+w*.1)*.55}
    crowd=ac.createGain();crowd.gain.value=0;for(const[f,q,v]of[[420,.6,1],[950,.8,.55],[2100,1.2,.16]]){const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=.8+Math.random()*.4;const p=ac.createBiquadFilter();p.type='bandpass';p.frequency.value=f;p.Q.value=q;const g=ac.createGain();g.gain.value=v;s.connect(p).connect(g).connect(crowd);s.start()}crowd.connect(out)}
  if(ac.state!=='running')ac.resume().catch(()=>{})}
const on=()=>opt.sound&&ac&&ac.state==='running';
export function level(v){if(ac)crowd.gain.setTargetAtTime(opt.sound?v:0,ac.currentTime,.35)}
function tone(f0,f1,t,g,type='sine',at=0){const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),n+t);a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(a).connect(out);o.start(n);o.stop(n+t)}
function hiss(f,q,t,g,type='bandpass',at=0,f1){const s=ac.createBufferSource(),p=ac.createBiquadFilter(),a=ac.createGain(),n=ac.currentTime+at;s.buffer=noise;p.type=type;p.frequency.setValueAtTime(f,n);if(f1)p.frequency.exponentialRampToValueAtTime(f1,n+t);p.Q.value=q;a.gain.setValueAtTime(.0008,n);a.gain.linearRampToValueAtTime(g,n+t*.15);a.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(p).connect(a).connect(out);s.start(n,Math.random()*2);s.stop(n+t)}
export const sfx={
  bounce(v=1){if(on()){tone(170,62,.13,.5*v);hiss(900,1,.04,.25*v)}},swish(){if(on()){hiss(3200,.7,.32,1.1,'bandpass',0,5200);hiss(1500,.8,.18,.6,'bandpass',.05)}},
  rim(){if(on()){for(const f of[410,667,1123,1710])tone(f,f*.985,.38,.11,'triangle');tone(140,80,.1,.3)}},board(){if(on()){tone(120,70,.14,.5);hiss(600,1.5,.07,.4)}},
  slam(){if(on()){tone(95,38,.5,1);sfx.rim();hiss(500,.7,.4,1)}},shoe(){if(on())tone(1500+Math.random()*700,2300+Math.random()*500,.07,.035,'triangle')},
  whistle(){if(on())for(let i=0;i<7;i++)tone(2300+(i%2)*160,2350,.07,.12,'square',i*.05)},buzzer(){if(on())for(const f of[185,233,277])tone(f,f,1.1,.16,'sawtooth')},
  tick(){if(on())tone(1250,1250,.06,.1,'square')},
  click(){if(on())tone(620,880,.07,.12,'triangle')},push(){if(on()){tone(110,50,.16,.7);hiss(400,1,.12,.6)}},fire(){if(on())hiss(300,.6,1.1,1.6,'lowpass',0,1800)},green(){if(on()){tone(880,880,.12,.12,'triangle');tone(1320,1320,.2,.12,'triangle',.08)}}};
// For commentary.js: 'booth' is dry, 'arena' adds a light loudspeaker echo. Null until sound is allowed and running.
let lines;
export function bus(){if(!on())return null;if(!lines){const booth=ac.createGain(),arena=ac.createGain(),wet=ac.createGain(),d=ac.createDelay(.5),fb=ac.createGain(),lp=ac.createBiquadFilter();booth.gain.value=arena.gain.value=1.15;wet.gain.value=.2;d.delayTime.value=.11;fb.gain.value=.3;lp.type='lowpass';lp.frequency.value=2600;booth.connect(out);arena.connect(out);arena.connect(d);d.connect(lp).connect(wet).connect(out);lp.connect(fb).connect(d);lines={ac,booth,arena}}return lines}
