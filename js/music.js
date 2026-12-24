// The game's music. THEME plays in the menus and COURT, the same tune without the shouting, under a game.
// To give everyone another song, put it in assets/music/ and name it in both, for example 'assets/music/song.mp3'.
// Options also lets a player choose a song from their own device. It is kept on that device and never sent anywhere.
import {context,opt} from './audio.js';
export const THEME='assets/music/theme.json',COURT='assets/music/court.json',NAME='Mary Jam defence chant';
let el=null,gain=null,url='',title='',own=false,want=true,vol=.5,scene=1,quiet=1,built={},playing='';
const store=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('maryjam',1);r.onupgradeneeded=()=>r.result.createObjectStore('music');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('music',mode),q=f(t.objectStore('music'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
const show=(src,name,mine)=>{if(own&&url)URL.revokeObjectURL(url);url=src;title=name;own=mine;if(el){el.pause();if(url)el.src=url}};
// The built-in songs are kept as text (.json), because that is the only kind of file every host of the game will serve.
const fetched=async p=>{if(!/\.json$/.test(p))return p+(window.MJV||'');const o=await(await fetch(p+(window.MJV||''))).json(),t=atob(o.b64),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:o.type}))};
async function builtIn(){const k=scene<1&&COURT?COURT:THEME;try{built[k]||=await fetched(k)}catch{return}if(own||playing===k&&url||k!==(scene<1&&COURT?COURT:THEME))return;playing=k;show(built[k],NAME,false);kick()}
export async function load(){let s=null;try{s=await store('readonly',o=>o.get('song'))}catch{}if(s&&s.data)show(URL.createObjectURL(new Blob([s.data],{type:s.type})),s.name,true);else if(THEME)await builtIn()}
// Checks that the file really plays before keeping it. Resolves to '' or to the reason it could not be used.
export async function choose(file){if(file.size>4e7)return'That file is too big. Choose a song under 40 MB.';const u=URL.createObjectURL(file),a=new Audio;
  const good=await new Promise(r=>{a.onloadedmetadata=()=>r(true);a.onerror=()=>r(false);setTimeout(()=>r(false),8000);a.src=u;a.load()});if(!good){URL.revokeObjectURL(u);return'This device can\'t play that file. Try an MP3 or M4A.'}
  const name=file.name.replace(/\.\w+$/,'').slice(0,40);show(u,name,true);kick();try{const data=await file.arrayBuffer();await store('readwrite',o=>o.put({name,type:file.type,data},'song'))}catch{return'The song will play now, but this device could not save it for next time.'}return''}
export async function remove(){try{await store('readwrite',o=>o.delete('song'))}catch{}show('','',false);playing='';if(THEME)await builtIn();kick()}
export const song=()=>({title,own,ready:!!url,playing:!!el&&!el.paused});
const level=t=>{const ac=context();if(gain)gain.gain.setTargetAtTime(vol*scene*quiet,ac.currentTime,t)};
export function set(on,v){want=on;vol=v;level(.1);kick()}
// Quieter under a game, so the crowd and commentators come through; `duck` drops it further while the crowd chants.
export function place(p){if(p!=='game')quiet=1;scene={game:.45,paused:.6,over:.7}[p]??1;level(.5);if(THEME&&!own&&playing)builtIn()}
export function duck(on){quiet=on?.12:1;level(.15)}
// Browsers only let music start from a tap or key, so this is called on every one. The volume runs through Web Audio because iPads ignore the usual setting.
export function kick(){const ac=context();if(!want||!opt.sound||!url||document.hidden){if(el&&!el.paused)el.pause();return}if(!ac)return;
  if(!el){el=new Audio;el.loop=true;el.src=url;gain=ac.createGain();gain.gain.value=0;ac.createMediaElementSource(el).connect(gain).connect(ac.destination);level(.8)}if(el.paused)el.play().catch(()=>{})}
document.addEventListener('visibilitychange',kick);
