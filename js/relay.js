// Carries a shared game through public message servers (MQTT over secure web sockets, no account) for devices that
// cannot reach each other directly, such as a phone on mobile data. Messages are scrambled with a key made from the game code.
const SERVERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const te=new TextEncoder,td=new TextDecoder,hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
function packet(head,parts){const n=parts.reduce((a,p)=>a+p.length,0),l=[];let k=n;do{l.push(k%128+(k>127?128:0));k=k>>7}while(k);const u=new Uint8Array(1+l.length+n);u[0]=head;u.set(l,1);let at=1+l.length;for(const p of parts){u.set(p,at);at+=p.length}return u}

// One server. Reconnects by itself, also after a phone has been asleep.
function line(url,topicIn,topicOut,onData,onUp){let ws=null,up=false,shut=false,heard=0,wait=1000,timer=0,buf=new Uint8Array(0);
  const open=()=>{clearTimeout(timer);if(shut)return;up=false;buf=new Uint8Array(0);heard=performance.now();let w;try{w=ws=new WebSocket(url,'mqtt')}catch(e){return again()}w.binaryType='arraybuffer';
    w.onopen=()=>w.send(packet(0x10,[str('MQTT'),[4,2,0,30],str('mj'+hex(crypto.getRandomValues(new Uint8Array(9))))]));
    w.onmessage=e=>{if(w!==ws||!(e.data instanceof ArrayBuffer))return;heard=performance.now();const d=new Uint8Array(e.data),b=new Uint8Array(buf.length+d.length);b.set(buf);b.set(d,buf.length);buf=b;
      for(;;){let n=0,i=1,m=1,c;do{if(i>=buf.length)return;c=buf[i++];n+=(c&127)*m;m*=128}while(c&128&&i<5);if(n>200000)return w.close();if(buf.length<i+n)return;const h=buf[0],p=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(h>>4===2){if(p[1])return w.close();w.send(packet(0x82,[[0,1],str(topicIn),[0]]))}else if(h>>4===9){if(p[2]===128)return w.close();up=true;wait=1000;onUp()}else if(h>>4===3)onData(p.slice(2+(p[0]<<8|p[1])))}};
    w.onclose=()=>{if(w===ws)again()};w.onerror=()=>{}};
  const again=()=>{const w=ws;ws=null;up=false;if(w)try{w.close()}catch(e){}clearTimeout(timer);if(!shut){timer=setTimeout(open,wait);wait=Math.min(wait*1.7,8000)}};
  const beat=setInterval(()=>{if(!ws)return;const q=performance.now()-heard;if(q>(up?22000:10000))again();else if(up&&q>8000)ws.send(packet(0xc0,[]))},4000);
  open();
  return{get up(){return up},get full(){return!!ws&&ws.bufferedAmount>60000},send(d){if(up&&ws.readyState===1)ws.send(packet(0x30,[str(topicOut),d]))},
    check(){if(!ws){wait=1000;open()}else if(up){const t=heard,w=ws;try{w.send(packet(0xc0,[]))}catch(e){}setTimeout(()=>{if(ws===w&&heard===t){wait=500;again()}},3000)}},
    close(){shut=true;clearInterval(beat);clearTimeout(timer);const w=ws;ws=null;up=false;if(w)setTimeout(()=>{try{w.close()}catch(e){}},300)}}}

// on.data(server number, message), on.up(server number)
export async function relay(code,host,on){const S=crypto.subtle,base=await S.importKey('raw',te.encode(code),'PBKDF2',false,['deriveBits']),bits=new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('mary-jam-relay'),iterations:60000},base,384));
  const key=await S.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),room='mj/'+hex(bits.slice(32)),[tin,tout]=host?[room+'/g',room+'/h']:[room+'/h',room+'/g'];
  let inQ=Promise.resolve(),outQ=Promise.resolve();
  const lines=(window.MJ_RELAY||SERVERS).map((u,i)=>line(u,tin,tout,d=>{inQ=inQ.then(async()=>{const m=JSON.parse(td.decode(await S.decrypt({name:'AES-GCM',iv:d.slice(0,12)},key,d.slice(12))));if(m&&typeof m==='object')on.data(i,m)}).catch(()=>{})},()=>on.up(i)));
  return{get up(){return lines.some(l=>l.up)},full:i=>lines[i].full,
    send(i,m){const t=te.encode(JSON.stringify(m));outQ=outQ.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await S.encrypt({name:'AES-GCM',iv},key,t)),d=new Uint8Array(12+c.length);d.set(iv);d.set(c,12);lines.forEach((l,k)=>(i<0||i===k)&&l.send(d))}).catch(()=>{});return outQ},
    check(){lines.forEach(l=>l.check())},close(){outQ.then(()=>lines.forEach(l=>l.close()))}}}
