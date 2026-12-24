// Shared games. Every device publishes a small object; everyone in the same game code sees it.
// On a normal website two routes start together: a direct browser link (PeerJS), and a relay through a public message
// server (relay.js) for devices that can't reach each other directly. The direct link is used whenever it works.
// Inside Claude it uses the page's own room.
import {relay} from './relay.js';
const PRE='maryjam-game-';
export const newCode=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.random()*23|0]).join('');
const script=src=>new Promise((r,j)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=()=>j(Error('load'));document.head.append(s)});
export async function connect(code,host,h){ // h:{state(id,obj),left(id),fail(msg),wait(msg)}
  if(window.claude&&window.claude.use){const room=await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),9000))]);if(!room)throw Error('Shared games are not available in this view.');return viaRoom(room,code,host,h)}
  return viaWeb(code,host,h)}
const NONE=c=>`No game found with the code ${c}. Check the four letters, and keep the game open on the screen of the device that started it.`;
async function viaRoom(room,code,host,h){const r=await room.join('mj-'+code.toLowerCase()),mine=()=>r.peers().find(p=>p.sameTab);await r.presence({r:host?'h':'g'});
  const off=r.onPeers(c=>{for(const p of[...c.joined,...c.updated])if(!p.sameTab)h.state(p.peer,p.presence);for(const p of c.left)h.left(p.peer)},()=>h.fail('The connection was lost.'));
  const all=()=>{for(const p of r.peers())if(!p.sameTab&&p.presence)h.state(p.peer,p.presence)};
  if(!host){const t0=Date.now();while(!r.peers().some(p=>!p.sameTab&&p.presence&&p.presence.r==='h')){if(Date.now()-t0>12000){off();r.leave().catch(()=>{});throw Error(NONE(code)+' Everyone has to open the game from this same page.')}await new Promise(k=>setTimeout(k,400))}}all();
  return{set:p=>r.presence(p).catch(()=>{}),close(){off();r.leave().catch(()=>{})}}}

const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
const now=()=>performance.now();
function viaWeb(code,host,h){return new Promise((ok,no)=>{
  const gid=rid(),me={r:host?'h':'g',v:2},links=new Map(); // who we play with: {st, c: direct link, dAt, via: relay server, rAt, at}
  let up=false,done=false,peer=null,rel=null,peerUp=false,relUp=false,redial=0,dials=0,peerWait=1500;const t0=now(),timers=[];
  const every=(f,ms)=>timers.push(setInterval(f,ms));
  const direct=l=>!!(l.c&&l.c.open&&(l.st.v!==2||now()-l.dAt<5000));
  const link=id=>{let l=links.get(id);if(!l){if(links.size>=8)return null;l={st:{},c:null,dAt:0,via:-1,rAt:0,at:now()};links.set(id,l)}return l};
  const drop=id=>{const l=links.get(id);if(!l)return;links.delete(id);if(l.c)l.c.close();h.left(id)};
  const ready=()=>{if(!up&&!done){up=true;ok(api)}};
  const take=(id,l,d)=>{for(const k in d)if(k.length<12)l.st[k]=d[k];l.at=now();if(!host&&l.st.r==='h')ready();h.state(id,{...l.st})};

  // The direct link
  const hook=(c,id)=>{const wire=()=>{const l=link(id);if(!l)return c.close();if(l.c&&l.c!==c)l.c.close();l.c=c;l.dAt=now();c.send(me)};
    c.on('open',wire);c.on('data',d=>{if(done||!d||typeof d!=='object')return;const l=links.get(id);if(!l||l.c!==c)return;l.dAt=now();if(d.bye)return drop(id);take(id,l,d)});
    c.on('close',()=>{const l=links.get(id);if(!l||l.c!==c)return;l.c=null;if(l.st.v!==2)drop(id);else if(!host)redial=now()+4000});c.on('error',()=>{})};
  const dial=()=>{if(done||host||!peer||!peer.open)return;const l=links.get('h');if(l&&l.c)return;if(up&&++dials>4)return;redial=now()+(up?15000:9000);const c=peer.connect(PRE+code,{reliable:true,metadata:{gid}});if(!c)return;hook(c,'h');setTimeout(()=>{if(!c.open)c.close()},14000)};
  const callPeer=()=>{if(done)return;const o=window.MJ_PEER||{},p=peer=host?new window.Peer(PRE+code,o):new window.Peer(o);
    p.on('open',()=>{peerUp=true;peerWait=1500;if(host)ready();else dial()});
    p.on('connection',c=>{const g=c.metadata&&c.metadata.gid;if(!host)return c.close();hook(c,'g'+String(typeof g==='string'&&g||c.peer).slice(0,36))});
    const again=()=>{if(done||p!==peer)return;peerWait=Math.min(peerWait*1.6,10000);setTimeout(()=>{if(done||p!==peer)return;if(p.destroyed)callPeer();else if(p.disconnected)p.reconnect()},peerWait)};
    p.on('disconnected',again);p.on('close',again);
    p.on('error',e=>{if(e.type==='unavailable-id'&&host&&!up){const x=Error('That code is taken. Try again.');x.taken=true;stop();no(x)}else if(e.type==='peer-unavailable')redial=now()+2500})};

  // The relay
  let owed={},sent=0,later=0,keys='';
  const flush=()=>{clearTimeout(later);later=0;const m=owed;owed={};sent=now();if(!rel||!Object.keys(m).length)return;const to=new Set;for(const l of links.values())if(!direct(l)&&l.via>=0)to.add(l.via);for(const i of to)if(!m.s||!rel.full(i))rel.send(i,{f:gid,d:m})};
  const heard=(i,m)=>{if(done||typeof m.f!=='string')return;const id=host?'g'+m.f.slice(0,36):'h';
    if(m.bye){if(host||(links.get('h')||{}).via===i)drop(id);return}
    if(host&&m.hi){rel.send(i,{f:gid,d:me});return}
    if(!m.d||typeof m.d!=='object'||(!host&&m.d.r!=='h'&&!links.has('h')))return;
    const l=link(id);if(!l)return;const first=l.via<0;if(host||first)l.via=i;else if(l.via!==i)return;l.rAt=now();
    if(first)rel.send(i,{f:gid,d:me});if(direct(l)){l.at=now();return}take(id,l,m.d)};
  relay(code,host,{data:heard,up:i=>{relUp=true;if(host)ready();else rel&&rel.send(i,{f:gid,hi:1})}}).then(r=>{if(done)return r.close();rel=r;if(!host)r.send(-1,{f:gid,hi:1})}).catch(()=>{});

  const api={set(p){Object.assign(me,p);let far=false;for(const l of links.values())if(direct(l)){if(!l.c.dataChannel||l.c.dataChannel.bufferedAmount<60000||!p.s)l.c.send(p)}else far=true;
      if(!far){owed={};return}Object.assign(owed,p);const k=p.in?p.in.slice(3,6).join():keys,hurry=k!==keys||!(p.in||p.s);keys=k;
      if(hurry||now()-sent>=80)flush();else if(!later)later=setTimeout(flush,80-(now()-sent))},
    route:()=>[...links.values()].map(l=>direct(l)?'direct':'relay'),
    close(){if(done)return;for(const l of links.values())if(l.c&&l.c.open)try{l.c.send({bye:1})}catch(e){}if(rel)rel.send(-1,{f:gid,bye:1});stop()}};
  const wake=()=>{if(document.hidden||done)return;for(const l of links.values())l.at=now();rel&&rel.check();if(peer&&!peer.destroyed&&peer.disconnected)peer.reconnect()};
  const stop=()=>{done=true;timers.forEach(clearInterval);clearTimeout(later);document.removeEventListener('visibilitychange',wake);removeEventListener('online',wake);const p=peer,r=rel;if(r)r.close();if(p)setTimeout(()=>p.destroy(),200)};
  document.addEventListener('visibilitychange',wake);addEventListener('online',wake);
  // Everyone says hello every two seconds, so a lost message or a dropped link repairs itself.
  every(()=>{const all={...me};delete all.s;const to=new Set;for(const[id,l]of[...links]){if(now()-l.at>60000){drop(id);continue}if(l.c&&l.c.open)l.c.send(all);if(!direct(l)&&l.via>=0){if(!host&&now()-l.rAt>6000)l.via=-1;else to.add(l.via)}}if(rel)for(const i of to)rel.send(i,{f:gid,d:all});
    if(!host){const l=links.get('h');if(rel&&(!l||(!direct(l)&&l.via<0)))rel.send(-1,{f:gid,hi:1});if(now()>redial)dial()}},2000);
  if(!host)every(()=>{if(up)return;const t=now()-t0,net=peerUp||relUp;
    if(t>(net?16000:24000)){stop();no(Error(net?NONE(code):'Could not reach the internet. Check the connection and try again.'))}
    else if(t>5000&&h.wait)h.wait(net?'Still looking. Is the game open on the screen of the other device?':'Still connecting')},500);
  else setTimeout(()=>{if(!up&&!done){stop();no(Error('Could not reach the internet. Check the connection and try again.'))}},24000);
  (window.Peer?Promise.resolve():script('lib/peerjs.min.js')).then(callPeer).catch(()=>{})})}
