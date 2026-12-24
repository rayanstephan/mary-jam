// Recorded commentary. Each pack in assets/voice/ holds short MP3 clips as text: all_a / all_r (Arcade / Realistic lines)
// and one pack per team and mode. Lines are looked up by player name, so a player renamed in teams.js is simply not named.
import {opt,bus} from './audio.js';
const packs={},bufs={},lastOf={},V='3';
const load=n=>packs[n]||(packs[n]=fetch(`assets/voice/${n}.json?v=${V}`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(o=>(packs[n].v=o)).catch(()=>{delete packs[n]}));
const got=n=>packs[n]&&packs[n].v;
let m='a',ids=[],now=null,wait=[],timer=0,missT=0,lead=0,gen=0;
export function prepare(mode,teams){const k=mode==='arcade'?'a':'r';if(!opt.sound||!opt.voice)return Promise.resolve();const want=['all_'+k,'more',...(k==='r'?['fouls_r']:[]),...teams.map(t=>`${t}_${k}`)];
  for(const n of Object.keys(packs))if(packs[n].v&&!want.includes(n)){delete packs[n];for(const b of Object.keys(bufs))if(b.startsWith(n+'.'))delete bufs[b]}
  return Promise.all(want.map(load))}
function clip(pack,kind){const p=got(pack);if(!p)return null;const ks=Object.keys(p.clips).filter(k=>k.replace(/\d$/,'')===kind);if(!ks.length)return null;const id=pack+'.'+kind;let c;do c=ks[Math.random()*ks.length|0];while(ks.length>1&&c===lastOf[id]);lastOf[id]=c;return[pack,c]}
const any=kind=>clip('all_'+m,kind),foul=kind=>clip('fouls_r',kind),more=kind=>clip('more',kind); // fouls and free throws are only in Realistic
// Mary's lines say her name. With another name typed in, the 'x' lines are used: the same plays, called without a name.
const her=pl=>pl.name.toLowerCase()==='mary',starred=(pl,k)=>any((her(pl)?'m':'x')+k),praise=pl=>any(her(pl)?'cm':'c3');
// A player without recorded lines (in Arcade, all but the first two of each team) gets the same plays without a name.
const PLAIN={t3:'x3',t2:'x2',dk:'xd',fr:'xf',bl:'xb',st:'xs'};
function named(pl,team,kind){const n=`${ids[team]}_${m}`,p=got(n),i=p?p.players.indexOf(pl.name):-1;return i<0?any(PLAIN[kind]):clip(n,i+kind)}
async function sound([pack,key]){const id=pack+'.'+key;if(bufs[id])return bufs[id];const {ac}=bus(),t=atob(got(pack).clips[key]),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return bufs[id]=await ac.decodeAudioData(u.buffer)}
function cut(){if(!now)return;const{ac}=bus();for(const s of now.src)try{s.g.gain.setTargetAtTime(0,ac.currentTime,.025);s.stop(ac.currentTime+.15)}catch{}now=null}
export function hush(){clearTimeout(timer);clearTimeout(missT);timer=0;wait=[];gen++;cut()}
async function play(list,pri){const b=bus();if(!b)return;const my=++gen;cut();const job=now={pri,src:[],end:b.ac.currentTime+.5};let bs;try{bs=await Promise.all(list.map(sound))}catch{if(now===job)now=null;return}
  if(my!==gen||now!==job)return;let at=b.ac.currentTime+.02;
  for(const x of bs){const s=b.ac.createBufferSource(),g=s.g=b.ac.createGain();s.buffer=x;s.connect(g).connect(m==='a'?b.arena:b.booth);s.start(at);job.src.push(s);at+=x.duration+.12}job.end=at}
// Lines asked for at the same moment (a basket that also sets someone on fire) are compared, and only the biggest is spoken.
function say(pri,...list){if(!opt.sound||!opt.voice||!bus())return;list=list.filter(Boolean);if(!list.length)return;wait.push([pri,list]);if(!timer)timer=setTimeout(()=>{timer=0;const[p,l]=wait.sort((a,b)=>b[0]-a[0])[0];wait=[];const busy=now&&now.end>bus().ac.currentTime;if(!busy||p>now.pri)play(l,p)},70)}
const chance=p=>Math.random()<p;
export function start(cfg){hush();m=cfg.mode==='arcade'?'a':'r';ids=cfg.teams.map(t=>t.id);lead=0;const my=gen,t0=performance.now();prepare(cfg.mode,ids).then(()=>{if(my!==gen||performance.now()-t0>5000)return;if(cfg.contest||cfg.practice)return say(5,more(cfg.contest));say(5,any('hi'),...(m==='r'?[clip(ids[0]+'_r','home'),clip(ids[1]+'_r','away')]:[]))})}
export const on={
  score(pl,team,pts,s,clock,dunk){clearTimeout(missT);if(pts===1){lead=Math.sign(s[0]-s[1])||lead;return say(1,foul(pl&&pl.star&&her(pl)?'mg':'g'))}const l=Math.sign(s[0]-s[1]),tied=l===0,took=l!==0&&l!==lead&&s[0]+s[1]>pts;if(l||tied)lead=l;const news=tied?any('tie'):took&&chance(.5)?any('lead'):null;
    if(dunk)return;if(clock<=0)return say(4,any('bz'),pl&&pl.star?praise(pl):any('c3'));
    const star=pl&&pl.star,k=pts===3?'3':'2',big=pts===3||star;if(!pl)return;
    say(big?2:1,star?starred(pl,k):named(pl,team,'t'+k),news||(chance(big?.45:.25)?star&&(pts!==3||chance(.6))?praise(pl):any('c'+k):null))},
  dunk(pl,team){const s=pl.star;say(3,s?(m==='a'&&her(pl)&&chance(.5)&&any('mj'))||starred(pl,'d'):named(pl,team,'dk'),chance(.6)?s&&chance(.4)?praise(pl):any('cd'):null)},
  fire(pl,team){say(4,pl.star?starred(pl,'f'):named(pl,team,'fr'))},
  block(pl,team){clearTimeout(missT);say(3,pl.star?starred(pl,'b'):named(pl,team,'bl'),chance(.45)?any('cb'):null)},
  steal(pl,team){say(2,pl.star?starred(pl,'s'):named(pl,team,'st'))},
  shove(victim){if(m==='a'&&chance(.4))say(1,victim&&victim.star?['all_a','sh1']:any('sh'))},
  rim(){clearTimeout(missT);if(chance(.4))missT=setTimeout(()=>say(0,any('miss')),1000)},
  foul(pl,kind){clearTimeout(missT);say(3,pl&&pl.star&&her(pl)&&chance(kind?.4:1)?foul('mf'):kind&&foul('k'+kind+'_')||foul('f'))},foulout(){say(4,foul('fo'))},and1(){say(4,foul('a'))},
  out(){say(1,any('out'))},shotclock(){say(2,any('sc'))},
  viol(k){say(2,foul('v'+k+'_'))}, // recorded in fouls_r; nothing is said while a line is missing
  // Contests, replays and Arcade streaks: lines in the pack 'more'.
  turn(pl,round,first){if(!first&&chance(round>1?.75:.5))say(1,pl&&pl.star&&her(pl)?more('mt'):more('nt'))},stopped(){say(2,more('st'))},two(){if(chance(.6))say(2,more('two'))},judge(n){say(4,more(n>=50?'j50_':n>44?'j45_':n>0?'j30_':'j0_'))},
  heat(pl){say(3,pl&&pl.star&&her(pl)&&chance(.6)?more('mh'):more('ht'))},replay(){hush();say(2,more('rp'))},
  quarter(q){say(4,any(q>4?'ot':'q'+q))},
  over(won){hush();say(5,any(won?'win':'lose'),any('cw'))}};
export const state=()=>({m,ids,packs:Object.keys(packs).filter(got),now:now&&{pri:now.pri,n:now.src.length,end:now.end}});
