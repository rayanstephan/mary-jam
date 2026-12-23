// Shared games. Every device publishes a small object; everyone in the same game code sees it.
// On a normal website this uses a direct browser link (PeerJS). Inside Claude it uses the page's own room.
const PRE='maryjam-game-';
export const newCode=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.random()*23|0]).join('');
const script=src=>new Promise((r,j)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=()=>j(Error('load'));document.head.append(s)});
export async function connect(code,host,h){ // h:{state(id,obj),left(id),fail(msg)}
  if(window.claude&&window.claude.use){const room=await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),9000))]);if(!room)throw Error('Shared games are not available in this view.');return viaRoom(room,code,host,h)}
  if(!window.Peer)await script('lib/peerjs.min.js');return viaPeer(code,host,h)}
async function viaRoom(room,code,host,h){const r=await room.join('mj-'+code.toLowerCase()),mine=()=>r.peers().find(p=>p.sameTab);await r.presence({r:host?'h':'g'});
  const off=r.onPeers(c=>{for(const p of[...c.joined,...c.updated])if(!p.sameTab)h.state(p.peer,p.presence);for(const p of c.left)h.left(p.peer)},()=>h.fail('The connection was lost.'));
  return{set:p=>r.presence(p).catch(()=>{}),close(){off();r.leave().catch(()=>{})}}}
function viaPeer(code,host,h){return new Promise((ok,no)=>{const o=window.MJ_PEER||{},peer=host?new window.Peer(PRE+code,o):new window.Peer(o),me={r:host?'h':'g'},conns=new Map();let up=false;
  const hook=c=>{const st={};c.on('open',()=>{conns.set(c.peer,c);c.send(me);if(!host){up=true;ok(api)}});c.on('data',d=>{if(d&&typeof d==='object'){for(const k in d)if(k.length<12)st[k]=d[k];h.state(c.peer,{...st})}});c.on('close',()=>{conns.delete(c.peer);h.left(c.peer)});c.on('error',()=>{})};
  const api={set(p){Object.assign(me,p);for(const c of conns.values())if(c.open&&(!c.dataChannel||c.dataChannel.bufferedAmount<60000||!p.s))c.send(p)},close(){peer.destroy()}};
  peer.on('open',()=>{if(host){up=true;ok(api)}else hook(peer.connect(PRE+code,{reliable:true}))});peer.on('connection',c=>{if(conns.size<8)hook(c);else c.close()});
  peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()});
  peer.on('error',e=>{const m={'peer-unavailable':'No game with that code. Check the four letters and try again.','unavailable-id':'That code is taken. Try again.'}[e.type]||'Could not connect. Check the internet and try again.';if(!up)no(Error(m));else if(e.type==='peer-unavailable')h.fail(m)});
  setTimeout(()=>{if(!up){peer.destroy();no(Error('Could not connect. Check the internet and try again.'))}},15000)})}
