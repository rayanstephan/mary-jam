// The game's music. Each team can have a song that plays in the background whenever that team is playing, with the crowd clapping and
// cheering along. To give everyone a song, put the file in assets/music/ and name it here, for example:
//   GSW:{file:'assets/music/warriors.mp3',name:'Warriors song'}
// tools/song.py turns a sound file into the .json kind, which works on every host of the game. THEME is for the menus and for teams without a song.
// Options also lets a player choose songs from their own device. They are kept on that device and never sent anywhere.
import {context,opt} from './audio.js';
export const SONGS={},THEME=null;
let el=null,gain=null,cur=null,teams=null,want=true,vol=.5,scene=1,asked=0;
const mine={},files={},beatsOf={},live=new Set(['game','paused','over','replay','rewind','fly']);
const SILENCE='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const store=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('maryjam',1);r.onupgradeneeded=()=>r.result.createObjectStore('music');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('music',mode),q=f(t.objectStore('music'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
// What should play now: the song of a team in the game, a device's own choice first, or else the general song.
function pick(){for(const id of teams||[]){const k='team_'+id;if(mine[k])return{key:k,team:id,own:true,name:mine[k].name};if(SONGS[id])return{key:SONGS[id].file,team:id,own:false,name:SONGS[id].name}}
  return mine.song?{key:'song',own:true,name:mine.song.name}:THEME?{key:THEME.file,own:false,name:THEME.name}:null}
const blobOf=async f=>{if(!/\.json$/.test(f))return(await fetch(f+(window.MJV||''))).blob();const o=await(await fetch(f+(window.MJV||''))).json(),t=atob(o.b64),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new Blob([u],{type:o.type})};
async function change(){const p=pick(),my=++asked;if((p&&p.key)===(cur&&cur.key))return kick();if(el)el.pause();cur=null;if(!p)return;
  let s=p.own?mine[p.key]:files[p.key];if(!s)try{const b=await blobOf(p.key);s=files[p.key]={blob:b,url:URL.createObjectURL(b)}}catch{return}
  if(my!==asked)return;cur={...p,url:s.url};if(el)el.src=s.url;kick();if(p.team&&!beatsOf[s.url]){beatsOf[s.url]=[];try{beatsOf[s.url]=await findBeats(s.blob)}catch{}}}
export async function load(){try{const ks=await store('readonly',o=>o.getAllKeys());for(const k of ks){const s=await store('readonly',o=>o.get(k));if(s&&s.data&&!mine[k]){const blob=new Blob([s.data],{type:s.type});mine[k]={blob,url:URL.createObjectURL(blob),name:s.name}}}}catch{}await change()}
// `team` is a team's id, or nothing for the general song. Checks that the file really plays before keeping it. Resolves to '' or to the reason it could not be used.
export async function choose(file,team){if(file.size>4e7)return'That file is too big. Choose a song under 40 MB.';const u=URL.createObjectURL(file),a=new Audio;
  const good=await new Promise(r=>{a.onloadedmetadata=()=>r(true);a.onerror=()=>r(false);setTimeout(()=>r(false),8000);a.src=u;a.load()});if(!good){URL.revokeObjectURL(u);return'This device can\'t play that file. Try an MP3 or M4A.'}
  const name=file.name.replace(/\.\w+$/,'').slice(0,40),k=team?'team_'+team:'song';drop(k);mine[k]={blob:file,url:u,name};change();try{const data=await file.arrayBuffer();await store('readwrite',o=>o.put({name,type:file.type,data},k))}catch{return'The song will play now, but this device could not save it for next time.'}return''}
const drop=k=>{const o=mine[k];if(!o)return;if(cur&&cur.key===k){if(el)el.pause();cur=null}delete mine[k];URL.revokeObjectURL(o.url)};
export async function remove(team){const k=team?'team_'+team:'song';drop(k);change();try{await store('readwrite',o=>o.delete(k))}catch{}}
export const song=()=>({title:cur?cur.name:'',team:cur&&cur.team||null,own:!!cur&&cur.own,ready:!!cur||!!pick(),playing:!!el&&!el.paused&&!!cur});
export const kept=team=>{const k=team?'team_'+team:'song',b=team?SONGS[team]:THEME;return{own:!!mine[k],title:mine[k]?mine[k].name:b?b.name:''}};
const level=t=>{const ac=context();if(gain)gain.gain.setTargetAtTime(vol*scene,ac.currentTime,t)};
export function set(on,v){want=on;vol=v;level(.1);kick()}
let playing=null;
export function game(ids){playing=ids}
// Quieter under a game, so the crowd and commentators come through.
export function place(p){scene={game:.45,replay:.35,rewind:.35,paused:.6,fly:.6,over:.7}[p]??1;level(.5);teams=live.has(p)?playing:null;change()}
// Browsers only let music start from a tap or key, so this is called on every one. The first tap plays a moment of silence, which lets a
// song that is still loading start by itself later. The volume runs through Web Audio because iPads ignore the usual setting.
export function kick(){const ac=context();if(!ac)return;if(!el){el=new Audio;el.loop=true;el.src=cur?cur.url:SILENCE;gain=ac.createGain();gain.gain.value=0;ac.createMediaElementSource(el).connect(gain).connect(ac.destination);level(.8);if(!cur)el.play().then(()=>{if(!cur)el.pause()}).catch(()=>{})}
  if(!want||!opt.sound||!cur||document.hidden){if(cur&&!el.paused)el.pause();return}if(el.paused)el.play().catch(()=>{})}
document.addEventListener('visibilitychange',kick);
// ------------------------------------------------------------ the crowd joining in
// Finds the beat of a song: how suddenly the low and high sounds jump, the most regular spacing of those jumps, then the best chain of beats through the song.
export async function findBeats(blob){const R=8000,F=80,O=window.OfflineAudioContext||window.webkitOfflineAudioContext,b=await new O(1,1,R).decodeAudioData(await blob.arrayBuffer()),x=b.getChannelData(0),n=x.length/F|0,on=new Float32Array(n);let lp=0,pl=0,ph=0;
  for(let i=0;i<n;i++){let l=0,h=0;for(let j=i*F;j<i*F+F;j++){lp+=(x[j]-lp)*.13;l+=lp*lp;h+=(x[j]-lp)**2}l=Math.log(1e-4+l/F);h=Math.log(1e-4+h/F);on[i]=i?Math.max(0,l-pl)+.7*Math.max(0,h-ph):0;pl=l;ph=h}
  let avg=0;for(const v of on)avg+=v/n;if(avg<.004)return[];const e=on.map(v=>v-avg);let P=0,best=-1e9,zero=0;for(const v of e)zero+=v*v;
  const m=e.map((v,i)=>(e[i-1]||0)*.5+v+(e[i+1]||0)*.5),ac=[];for(let l=0;l<=808&&l<n;l++){let s=0;for(let i=l;i<n;i++)s+=m[i]*m[i-l];ac.push(s/(n-l)*n/zero)}
  // a real beat also repeats after two, four and eight of itself, which a syncopated rhythm does not
  const near=l=>Math.max(ac[l-1]||0,ac[l]||0,ac[l+1]||0);for(let L=33;L<=100;L++){let s=(ac[L]||0)+near(2*L)+1.5*near(4*L)+near(8*L);s*=Math.exp(-.5*(Math.log2(L/55)/.55)**2);if(s>best){best=s;P=L}}if(best<.35)return[]; // no steady beat: the crowd only cheers
  const sd=Math.sqrt(zero/n)||1,S=new Float32Array(n),B=new Int32Array(n).fill(-1);for(let i=0;i<n;i++){let m=0,w=-1;for(let j=Math.max(0,i-2*P);j<=i-(P>>1);j++){const v=S[j]-60*Math.log((i-j)/P)**2;if(v>m){m=v;w=j}}S[i]=on[i]/sd+m;B[i]=w}
  let i=n-1;for(let j=Math.max(0,n-P);j<n;j++)if(S[j]>S[i])i=j;const t=[];while(i>=0){t.push(i);i=B[i]}t.reverse();
  // clap on every other beat, the louder ones, unless the song is slow
  if(P>=75)return t.map(v=>v*F/R);const sum=k=>t.reduce((s,v,j)=>s+(j%2===k?on[v]:0),0),k=sum(1)>sum(0)?1:0;return t.filter((v,j)=>j%2===k).map(v=>v*F/R)}
let next=-1,was=0;
// Called every frame of a game. Returns how many seconds away the next clap is, once for each clap, or null.
export function clap(){if(!cur||!cur.team||!el||el.paused)return null;const b=beatsOf[cur.url],t=el.currentTime;if(!b||!b.length)return null;if(t<was-.2||t>was+1)next=-1;was=t;if(next<0){next=b.findIndex(v=>v>t);if(next<0)return null}
  if(next>=b.length||b[next]-t>.13)return null;const at=b[next++]-t;return at<-.04?null:Math.max(0,at)}
