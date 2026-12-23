// The game's music. To give everyone a song, put it in assets/music/ and name it here, for example 'assets/music/theme.mp3'.
// Options also lets a player choose a song from their own device. It is kept on that device and never sent anywhere.
import {context,opt} from './audio.js';
export const THEME='';
let el=null,gain=null,url='',title='',own=false,want=true,vol=.5,scene=1;
const store=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('maryjam',1);r.onupgradeneeded=()=>r.result.createObjectStore('music');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('music',mode),q=f(t.objectStore('music'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
const show=(src,name,mine)=>{if(own&&url)URL.revokeObjectURL(url);url=src;title=name;own=mine;if(el){el.pause();if(url)el.src=url}};
export async function load(){let s=null;try{s=await store('readonly',o=>o.get('song'))}catch{}if(s&&s.data)show(URL.createObjectURL(new Blob([s.data],{type:s.type})),s.name,true);else show(THEME,THEME?'The Mary Jam song':'',false)}
// Checks that the file really plays before keeping it. Resolves to '' or to the reason it could not be used.
export async function choose(file){if(file.size>4e7)return'That file is too big. Choose a song under 40 MB.';const u=URL.createObjectURL(file),a=new Audio;
  const good=await new Promise(r=>{a.onloadedmetadata=()=>r(true);a.onerror=()=>r(false);setTimeout(()=>r(false),8000);a.src=u;a.load()});if(!good){URL.revokeObjectURL(u);return'This device can\'t play that file. Try an MP3 or M4A.'}
  const name=file.name.replace(/\.\w+$/,'').slice(0,40);show(u,name,true);kick();try{const data=await file.arrayBuffer();await store('readwrite',o=>o.put({name,type:file.type,data},'song'))}catch{return'The song will play now, but this device could not save it for next time.'}return''}
export async function remove(){try{await store('readwrite',o=>o.delete('song'))}catch{}show(THEME,THEME?'The Mary Jam song':'',false);kick()}
export const song=()=>({title,own,ready:!!url,playing:!!el&&!el.paused});
const level=t=>{const ac=context();if(gain)gain.gain.setTargetAtTime(vol*scene,ac.currentTime,t)};
export function set(on,v){want=on;vol=v;level(.1);kick()}
export function place(p){scene={game:.45,paused:.6,over:.7}[p]??1;level(.5)} // quieter under the game, so the crowd and commentators come through
// Browsers only let music start from a tap or key, so this is called on every one. The volume runs through Web Audio because iPads ignore the usual setting.
export function kick(){const ac=context();if(!want||!opt.sound||!url||document.hidden){if(el&&!el.paused)el.pause();return}if(!ac)return;
  if(!el){el=new Audio;el.loop=true;el.src=url;gain=ac.createGain();gain.gain.value=0;ac.createMediaElementSource(el).connect(gain).connect(ac.destination);level(.8)}if(el.paused)el.play().catch(()=>{})}
document.addEventListener('visibilitychange',kick);
