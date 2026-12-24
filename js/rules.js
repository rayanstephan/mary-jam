// Rules that stop play and how it starts again: jump ball, throw-ins, 3 seconds, backcourt, travelling, double dribble and
// goaltending. How strict they are follows the level (this.R): 1 Easy never blames a person for a slip, 2 Medium warns first
// and allows extra time, 3 Hard is the full rule book. Arcade (0) has none of them.
export const COURT={HL:14.325,HW:7.62};const {HL,HW}=COURT,G=9.81,hyp=Math.hypot,rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const CALLS={1:'3 seconds',2:'Backcourt',3:'8 seconds',4:'Travelling',5:'Double dribble'};
const TOSS=.9,TOUCH=.8;
export const rules={
  whistle(q,code){this.emit('viol',q.id,code);this.dead(1-q.team)},
  // ---- jump ball
  tipOff(){
    const pick=t=>{const l=this.p.filter(q=>q.team===t);return l.find(q=>q.user)||l.reduce((a,q)=>q.h>a.h?q:a)},j=[pick(0),pick(1)];this.tip={t:0,j:j.map(q=>q.id),tap:[null,null],go:[.36+rnd()*.14,.36+rnd()*.14]};
    let k=[0,0];for(const q of this.p){const t=q.team,d=t?1:-1;q.act='';q.t=0;q.y=q.vy=q.vx=q.vz=0;if(q===j[t]){q.x=d*.62;q.z=0}else{const i=k[t]++;q.x=d*[2.6,2.9,.9,1.6][i];q.z=[-2.4,2.6,-3.6,3.7][i]*(t?-1:1)}q.f=Math.atan2(-q.x,-q.z)}
    const b=this.b;b.st='toss';b.x=0;b.z=-.42;b.y=1.25;b.vx=b.vy=b.vz=0;b.shot=null;this.ph='tip';this.pt=9;this.emit('toss',j[0].id,j[1].id)},
  jumpBall(dt){
    const T=this.tip,b=this.b,was=T.t;T.t+=dt;const s=T.t-TOSS;
    if(s>0){b.z=-.42+.42*clamp(s/.4,0,1);b.y=1.25+6.3*s-G/2*s*s;if(was<=TOSS)this.emit('up')}
    T.j.forEach((id,i)=>{const q=this.p[id],u=q.user&&this.users[q.user];q.f=Math.atan2(-q.x,-q.z);if(T.tap[i]!==null)return;if(u?u.shootDn&&s>-.25:s>=T.go[i]){T.tap[i]=s;q.act='jump';q.t=0;q.k=1;q.vx=-q.x*.35;q.vz=0}});
    if(s<TOUCH)return;
    const lv={easy:[.05,.5],medium:[.3,.5],hard:[.5,.45]}[this.cfg.level]||[.3,.5],v=T.j.map((id,i)=>{const q=this.p[id];return q.user?(T.tap[i]===null?rnd()*.5:clamp(1-Math.abs(T.tap[i]-.42)/.55,0,1)):lv[0]+rnd()*lv[1]}),w=v[0]>=v[1]?0:1,h=this.p[T.j[w]],m=this.p.filter(q=>q.team===w&&q!==h).sort((a,c)=>hyp(a.x,a.z)-hyp(c.x,c.z))[0]||h;
    this.tip=null;this.pos=w;this.sc=24;this.front=false;this.t8=0;this.ph='play';this.emit('start');this.emit('tipwon',h.id);this.toss(m);b.vy=Math.max(b.vy,1)},
  // ---- throw-ins
  throwIn(team,x,z){
    const b=this.b;this.pos=team;this.sc=24;this.front=false;this.t8=0;if(Math.abs(x)>HL-.4){x=Math.sign(x)*(HL+.5);z=Math.abs(z)<1.3?1.3*(z<0?-1:1):clamp(z,-HW+1,HW-1)}else{x=clamp(x,-HL+1,HL-1);z=Math.sign(z||1)*(HW+.45)}
    let by=null,bd=1e9;for(const q of this.p)if(q.team===team){const d=hyp(q.x-x,q.z-z)+(q.user?40:0)+(q.act==='fall'?5:0);if(d<bd){bd=d;by=q}}
    for(const q of this.p){if(q.act!=='dunk'||q.hung){q.act='';q.t=0;q.vy=0}q.key=0;q.nod=0}
    const rc=this.p.filter(q=>q.team===team&&q!==by).sort((a,c)=>(a.user?1:0)-(c.user?1:0)||a.slot-c.slot)[0];this.inb=by.id;this.thr={by:by.id,x,z,t:0,r:0,rc:rc.id};this.ph='inb';this.pt=9;this.toss(by);by.nod=1},
  inbound(dt){
    const T=this.thr,q=this.p[T.by],b=this.b,has=b.st==='held'&&b.h===q.id,u=q.user&&this.users[q.user];T.t+=dt;q.nod=1;
    if(T.t>4.5&&(!has||T.r===0)){q.x=T.x;q.z=T.z;q.y=0;q.act='';this.hold(q);q.nod=1;T.r=.01}
    if(!has||hyp(T.x-q.x,T.z-q.z)>.4)return;T.r+=dt;if(T.r<.45)return;
    let best=null,bs=-9;for(const o of this.p)if(o.team===q.team&&o!==q&&o.act!=='fall'){const d=hyp(o.x-q.x,o.z-q.z),[,op]=this.near(o,1-q.team),s=Math.min(op,2.5)-d*.16+(o.user?.9:0);if((d<12||T.r>1.6)&&s>bs){bs=s;best=o}}
    if(best&&(u?u.passDn||T.r>4:bs>.9||T.r>1.3)){this.thr=null;this.ph='play';this.pass(q,0,0,best);b.safe=this.R<3||best.user&&this.R<3;q.nod=0;q.cd=.5}},
  throwSpot(q){const T=this.thr,d=T.z>HW||T.z<-HW?[0,-Math.sign(T.z)]:[-Math.sign(T.x),-Math.sign(T.z)*.25];return[T.x+d[0]*3.9,T.z+d[1]*3.9]},
  // ---- watching play
  inKey(q){const h=this.hoop(q.team);return Math.abs(q.z)<2.44&&(q.x*Math.sign(h))>HL-5.8&&Math.abs(q.x)<HL},
  watch(dt){
    const R=this.R,b=this.b,h=b.st==='held'?this.p[b.h]:null;if(!R||this.foul)return;const d=this.pos?-1:1;
    if(h){const x=h.x*d,busy=h.act==='shoot'||h.act==='layup'||h.act==='dunk';
      if(!this.front){if(x>.25)this.front=true;else if(R>1){this.t8+=dt;if(this.t8>(R>2?8:11))return this.whistle(h,3)}}
      else if(x<-.12&&R>1&&this.n>1)return this.whistle(h,2);
      if(R>2&&h.user&&!busy&&(Math.abs(h.x)>HL-.08||Math.abs(h.z)>HW-.08)){this.last=h.team;b.x=h.x;b.z=h.z;this.emit('out');return this.dead(1-h.team)}
      if(h.nod&&!busy&&h.act!=='pass'){h.trav=(h.trav||0)+hyp(h.vx,h.vz)*dt;if(R>2&&h.trav>1.15)return this.whistle(h,4)}else h.trav=0}
    if(R>1&&this.front&&(b.st==='held'||b.st==='pass')){for(const q of this.p){if(q.team!==this.pos||!this.inKey(q)||q===h&&q.act&&!q.nod){q.key=0;continue}const max=R>2?3:5,o=q.key||0;q.key=o+dt;if(q.user&&o<max-1.4&&q.key>=max-1.4)this.emit('warn',q.id,1);if(q.key>max)return this.whistle(q,1)}}
    else if(b.st!=='pass')for(const q of this.p)q.key=0},
  // A defender may not touch a shot on its way down into the basket: the basket counts.
  goaltend(s,hx){const b=this.b;if(!this.R||s.kind==='dunk'||s.kind==='ft'||b.vy>=0||b.y<3.08||b.y>3.75||hyp(b.x-hx,b.z)>1.2)return false;
    for(const q of this.p)if(q.team!==s.team&&q.act==='jump'&&q.t>.15&&q.t<.7&&!q.gt&&hyp(q.x-b.x,q.z-b.z)<.75&&q.h*1.27+.45*Math.sin(clamp((q.t-.1)/.6,0,1)*Math.PI)+.3>b.y){q.gt=1;if(q.user?this.R<3:rnd()>.3)continue;this.emit('goaltend',q.id,s.by);return true}
    return false},
  // ---- pump fake (Medium and Hard): a quick tap of Shoot. It ends the dribble, so after it you shoot or pass.
  fake(q){q.act='fake';q.t=0;q.nod=1;q.trav=0;q.vx*=.3;q.vz*=.3;this.emit('move',q.id);const[o,d]=this.near(q,1-q.team);if(o&&d<2.2&&!o.act&&!o.user&&rnd()<(o.jf?.12:.5)*(1.25-o.s[2]*.006)){o.act='jump';o.t=0;o.k=1;o.jf=1}else if(o&&o.jf)o.jf=0}
};
