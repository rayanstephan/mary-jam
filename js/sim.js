// The game itself: rules, ball physics, shooting, defence and computer players. No graphics in here.
import {rules} from './rules.js';import {fouls} from './fouls.js';import {contests} from './contests.js';import {practice} from './practice.js';
export const HL=14.325,HW=7.62,HX=12.725,RIM=3.05,RR=.2286,BR=.12,G=9.81;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,rnd=Math.random,TAU=Math.PI*2;
const turn=(a,b,m)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+clamp(d,-m,m)};
export const SHOT_T=.56,LAY_T=.66;const SHOOTING=['shoot','layup','dunk'];
const LEVEL={easy:{spd:.86,def:.55,shot:.72,aid:1.35,think:.42},medium:{spd:.95,def:.8,shot:.9,aid:1.12,think:.3},hard:{spd:1.02,def:1,shot:1.05,aid:1,think:.2},
  extreme:{spd:1.1,def:1.35,shot:1.12,aid:1,think:.1,iq:1}}; // iq: the smarter play marked "Extreme" in brain and handler. Your own shooting help is the same as on Hard: it is the computer that gets better
const SPOTS={1:[[7,0]],2:[[7.6,2.5],[4,-4.6]],3:[[7.9,0],[4.8,5.6],[4,-5]],5:[[8,.3],[5,6],[5.2,-5.9],[.7,-6.6],[1.6,2.6]]};
// How players move: top speed, sprint multiplier, push-off, braking and sideways grip (all in metres and seconds).
const MOVE={real:{top:4.4,sprint:1.45,push:8.5,brake:10.5,grip:11,turn:8,max:11},arcade:{top:5.6,sprint:1.4,push:12.5,brake:14.5,grip:15.5,turn:9.5,max:15.5}};
export const DRIBBLE={cross:.3,back:.32,step:.34,spin:.6};export const isMove=a=>a in DRIBBLE; // dribble moves and how long they last
const right=q=>[-Math.cos(q.f),Math.sin(q.f)],mass=q=>1+(q.h-1.9)*1.1;
export class Sim{
  constructor(cfg){ // cfg:{mode,n,level,quarter(sec),teams:[{players:[...]}x2]}
    this.cfg=cfg;this.arc=cfg.mode==='arcade';this.R=this.arc?0:{easy:1,medium:2,hard:3,extreme:3}[cfg.level]||1;this.front=false;this.t8=0;this.tip=this.thr=null;this.lv=LEVEL[cfg.level]||LEVEL.easy;this.n=cfg.n;this.p=[];
    cfg.teams.forEach((t,ti)=>t.players.slice(0,cfg.n).forEach((q,i)=>this.p.push({id:this.p.length,team:ti,slot:i,name:q.name,num:q.num,h:q.h,s:q.s,star:!!q.star,user:null,x:0,z:0,y:0,vx:0,vz:0,vy:0,f:0,act:'',t:0,k:0,turbo:1,hot:0,fire:false,cd:0,ai:{t:rnd(),tx:0,tz:0,cut:0,side:1},pts:0,idle:9,hd:1,bst:0,frz:0,combo:0,mvx:0,mvz:0,key:0,nod:0,pf:0,sk:0,still:0})));
    this.users={};this.s=[0,0];this.q=1;this.clock=cfg.quarter;this.sc=24;this.ph='tip';this.pt=1.6;this.tick=0;this.ev=[];this.evn=0;this.pos=0;this.dr=0;
    this.inb=-1;this.foul=null;this.ft=null;this.quiet=0;this.b={x:0,y:1,z:0,vx:0,vy:0,vz:0,st:'held',h:0,t:0};this.used=[0,0];this.keep=0;this.foulSetup();if(cfg.contest)this.contestSetup(cfg.contest);else if(cfg.practice)this.practiceSetup();else this.tipOff();
  }
  emit(type,a=-1,b=0,c=0){this.ev.push(c?[++this.evn,type,a,b,c]:[++this.evn,type,a,b]);if(this.ev.length>10)this.ev.shift()}
  // How good computer player q is. On Extreme only the other side is extreme: teammates of the only people playing stay at Hard.
  grade(q){if(this.cfg.level!=='extreme')return this.lv;let own=false,foe=false;for(const k in this.users)if(this.users[k].team===q.team)own=true;else foe=true;return own&&!foe?LEVEL.hard:this.lv}
  sharp(q){return !q.user&&!!this.grade(q).iq} // an Extreme computer player: guards the ball, braces for shoves, goes up with dunkers
  hoop(team){return this.pr?HX*this.pr.side:team?-HX:HX}
  addUser(uid,team,lock,want){const c=this.p.filter(q=>q.team===team&&!q.user);const q=c.find(q=>want==='star'&&q.star)||c.find(q=>!q.star||c.length===1)||c[0];if(!q)return null;q.user=uid;this.users[uid]={uid,team,lock,home:q.id,prev:null};if(this.ct&&this.ct.k===0&&this.ct.st==='ready'){this.ctOrder();this.ctPlace()}if(this.tip&&this.tip.t<.5)this.tipOff();return q} // people take the jump ball themselves
  dropUser(uid){this.p.forEach(q=>q.user===uid&&(q.user=null));delete this.users[uid]}
  setup(team,centre){ // give the ball to `team`: a tip-off from the centre, or an inbound from wherever the ball went dead
    this.pos=team;this.sc=24;this.front=false;this.t8=0;const d=team?-1:1,b=this.b;
    if(!centre){const h=this.p[this.inb]&&this.p[this.inb].team===team?this.p[this.inb]:this.inbounder(team);for(const q of this.p)if(q.act!=='dunk'||q.hung){q.act='';q.t=0;q.vy=0}
      this.toss(h);return}
    for(const q of this.p){q.act='';q.t=0;q.y=0;q.vy=0;const s=(SPOTS[this.n]||SPOTS[5])[q.slot];
      q.x=q.team===team?-d*(1+q.slot*.9):d*(2+q.slot*1.2);q.z=q.slot?s[1]*.8:0;q.vx=q.vz=0;q.f=Math.atan2(q.team===team?d:-d,0)}
    this.hold(this.p.find(q=>q.team===team&&q.slot===0));
  }
  toss(h){const b=this.b,l=hyp(h.x-b.x,h.z-b.z);b.st='pass';b.to=b.from=h.id;b.safe=true;b.low=false;b.shot=null;b.t=0;b.T=clamp(l/11,.12,1);b.y=clamp(b.y,BR,2);b.vy=(h.h*.6-b.y)/b.T+G*.5*b.T}
  inbounder(team){const x=this.ph==='score'?-(team?-1:1)*(HL-1.2):this.b.x,z=this.ph==='score'?0:this.b.z;let best=null,bd=1e9;for(const q of this.p)if(q.team===team){const d=hyp(q.x-x,q.z-z)+(q.user&&this.n>1?5:0)+(q.act==='fall'?6:0);if(d<bd){bd=d;best=q}}this.inb=best.id;return best}
  hold(q){const b=this.b;b.st='held';b.h=q.id;b.t=0;b.shot=null;if(this.pos!==q.team||this.sc>24)this.sc=24;if(this.pos!==q.team){this.front=false;this.t8=0}this.last=q.team;for(const o of this.p)o.nod=0;this.pos=q.team;this.dr=0;b.safe=false;b.low=false;
    for(const u of Object.values(this.users))if(!u.lock&&!this.ct&&u.team===q.team&&!q.user&&this.ph!=='inb'){this.p.forEach(o=>o.user===u.uid&&(o.user=null));q.user=u.uid}if(this.ct)this.ctHold(q)}
  near(q,team){let b=null,bd=99;for(const o of this.p)if(o.team===team&&o!==q){const d=hyp(o.x-q.x,o.z-q.z);if(d<bd&&o.act!=='fall'&&!o.rest){bd=d;b=o}}return[b,bd]}
  step(dt,inp){
    this.tick++;this.dr+=dt*1.75;const b=this.b;b.t+=dt;
    if(this.ph==='over')return;
    if(this.ph!=='tip')this.tip=null;if(this.ph!=='inb')this.thr=null;if(this.pr){}else if(this.ph==='ft')this.line(dt);else if(this.ct&&this.ph!=='play'&&this.ph!=='foul')this.contestStep(dt);else if(this.tip||this.thr){}else if(this.ph!=='play'){this.pt-=dt;if(this.pt<=0){if(this.ph==='score')this.again(1-this.pos,-(this.pos?1:-1)*HL,this.b.z);else if(this.ph==='foul')this.lineUp();else if(this.ph==='dead')this.again(this.next,this.spot[0],this.spot[1]);else if(this.ph==='quarter'){this.q++;this.clock=this.q>4?60:this.cfg.quarter;this.tf=[0,0];this.substitute();this.emit('quarter',-1,this.q);if(this.q>4)this.tipOff();else if(!this.arc&&this.n>1)this.throwIn(this.q%2?0:1,0,-HW);else{this.setup(this.q%2?0:1,true);this.ph='tip';this.pt=1.2}}else{this.ph='play';this.emit('start')}}}
    else{const free=b.shot&&b.shot.kind==='ft';this.quiet+=dt;if(!this.foul&&!free)this.clock-=dt; // the clock stops for a foul, and until a free throw is over
      if(!this.foul&&(b.st==='held'||b.st==='pass')){this.sc=Math.max(0,this.sc-dt);if(this.sc<=0&&b.st==='held'&&!SHOOTING.includes(this.p[b.h].act)){this.emit('violation');this.dead(1-this.pos)}} // a shot already started still counts
      if(this.foul)this.settle();else if(this.clock<=0&&b.st!=='shot'&&this.ph==='play'){this.clock=0;this.emit('buzzer');if(this.q>=4&&this.s[0]!==this.s[1]){this.ph='over';this.emit('over',this.s[0]>this.s[1]?0:1);this.p.forEach(q=>{if(q.team===(this.s[0]>this.s[1]?0:1)){q.act='cheer';q.t=0}});return}this.ph='quarter';this.pt=2.6}}
    this.clock=Math.max(0,this.clock);
    for(const u of Object.values(this.users)){const i=inp[u.uid]||{};u.in=i;const v=u.prev||i;u.shootDn=!!i.shoot&&!v.shoot;u.shootUp=!i.shoot&&!!v.shoot;u.passDn=(i.pass|0)!==(v.pass|0);u.stealDn=(i.steal|0)!==(v.steal|0);u.prev={...i}}
    if(this.tip)this.jumpBall(dt);else if(this.thr)this.inbound(dt);
    if(this.ct)this.ctBalls(dt);if(this.pr)this.practiceStep(dt);
    for(const q of this.p)this.player(q,dt);
    this.collide(dt);for(let i=0;i<4;i++)this.ball(dt/4);if(this.ph==='play'&&!this.pr)this.watch(dt);
  }
  again(team,x,z){this.substitute();const keep=this.keep;this.keep=0;if(!this.arc&&this.n>1)this.throwIn(team,x,z);else{this.setup(team);this.ph='play'}if(keep)this.sc=Math.min(24,keep)}
  // ---- Fouls on a shot (Realistic only). The other kinds are in fouls.js.
  fouled(q,s,p){ // did defender q foul shooter s? The shot plays out first: if it goes in, it counts and there is one free throw.
    if(this.arc||this.foul||this.ph!=='play'||s.act==='')return false;
    if(rnd()>=p*(q.user?.45:1)*(s.user?1.3:1)*this.pace()*this.rough(q))return false;
    const sh=this.b.st==='shot'?this.b.shot:null;this.foul={on:s.id,by:q.id,n:sh?sh.pts:s.act==='shoot'&&this.is3(s)?3:2,t:this.tick};this.foul.n+=this.called(q,s,0);return true}
  settle(){const f=this.foul,b=this.b,q=this.p[f.on],s=b.shot;
    const on=b.st==='held'?b.h===f.on&&SHOOTING.includes(q.act):b.st==='shot'&&s.by===f.on&&s.live&&!(b.vy<0&&b.y<RIM-.4);
    if(!on||this.tick-f.t>300)this.award(f.n)}
  award(n){this.ft={by:this.foul.on,i:0,n,st:0,t:0};this.foul=null;this.ph='foul';this.pt=1.25}
  lineUp(){const q=this.p[this.ft.by];this.substitute();this.ph='ft';this.pos=q.team;this.sc=24;this.front=true;for(const o of this.p)if(o.act!=='dunk'||o.hung){o.act='';o.t=0;o.vy=0}this.toss(q)}
  lane(q){ // where everyone stands for a free throw
    const F=this.ft,sh=this.p[F.by],hx=this.hoop(sh.team),d=Math.sign(hx);if(q===sh)return[d*(HL-5.95),0];
    const i=this.p.filter(o=>o.team===q.team&&o!==sh).indexOf(q);if(q.team!==sh.team)return[[d*(HL-2.55),2.85],[d*(HL-2.55),-2.85],[d*(HL-4.45),2.85],[d*4.6,-3.4],[d*4.6,3.4]][i];
    return[[d*(HL-3.5),-2.85],[d*(HL-3.5),2.85],[d*3.6,-1.2],[d*3.6,1.6]][i]}
  line(dt){const F=this.ft,q=this.p[F.by],b=this.b,[x,z]=this.lane(q);F.t+=dt;
    if(F.st===0){const there=hyp(x-q.x,z-q.z)<.12&&q.y<=0&&!q.act&&b.st==='held'&&b.h===q.id;
      const all=F.t>2.4||this.p.every(o=>{const[a,c]=this.lane(o);return hyp(a-o.x,c-o.z)<.6});
      if(there&&all&&F.t>.7||F.t>3){q.x=x;q.z=z;q.vx=q.vz=0;if(!there){q.y=0;q.act='';this.hold(q)}F.st=1;F.t=0;this.emit('line',q.id,(F.i+1)*10+F.n)}}
    else if(F.st===1){const u=q.user&&this.users[q.user];if(!q.act&&(u?u.shootDn||F.t>9:F.t>.9)){q.act='shoot';q.t=0;q.k=0;q.sv=0;q.rel=u&&!u.shootDn?0:null}}
    else if(b.shot&&b.shot.done?b.y<1.9:b.y<1.7||F.t>3){F.st=0;F.t=0;this.toss(q)}}
  ftChance(q,err){if(!q.user)return clamp(.42+q.s[0]*.0042,.4,.95);const w=.055*this.lv.aid;if(err==null)return .7;if(Math.abs(err)<w){q.green=1;return .98}return clamp(.95-Math.abs(err)*2/this.lv.aid,.3,.85)}
  dead(team){if(this.ct)this.ct.again=team===this.p[this.ct.by].team;const b=this.b;this.spot=[clamp(b.x,-HL,HL),clamp(b.z,-HW,HW)];this.ph='dead';this.pt=1.3;this.next=team;this.b.st='dead';this.inbounder(team)}
  player(q,dt){
    q.still=hyp(q.vx,q.vz)<1.3&&!q.act?q.still+dt:0;
    q.t+=dt;q.cd=Math.max(0,q.cd-dt);const u=q.user&&this.users[q.user],b=this.b,has=b.st==='held'&&b.h===q.id,live=this.ph==='play';
    let mx=0,mz=0,tb=false;
    let sx=0,sz=0,sb=false;if(u){const i=u.in||{};mx=+i.mx||0;mz=+i.mz||0;tb=!!i.turbo;const l=hyp(mx,mz);if(l>1){mx/=l;mz/=l}q.idle=l<.12?q.idle+dt:0;sx=mx;sz=mz;sb=tb;
      if(live&&!(this.ct&&q.id!==this.ct.by&&q.id!==this.ct.vs))this.command(q,u,has);
      if(q.idle>.5&&!has&&!this.pr&&this.lv.aid>1.05){const a=this.brain(q,dt,has,true);mx=a[0];mz=a[1];tb=false}}
    else{const a=this.brain(q,dt,has,false),A=q.ai,k=1-Math.exp(-dt*(this.arc?12:10));A.mx=(A.mx||0)+(a[0]-(A.mx||0))*k;A.mz=(A.mz||0)+(a[1]-(A.mz||0))*k;mx=hyp(A.mx,A.mz)<.03?0:A.mx;mz=hyp(A.mx,A.mz)<.03?0:A.mz;tb=a[2]}
    if(this.ph==='ft'){const[x,z]=this.lane(q),dx=x-q.x,dz=z-q.z,d=hyp(dx,dz),k=d<.08?0:Math.min(1,d/.7)/d;mx=dx*k;mz=dz*k;tb=d>3;if(!d||this.ft.t>1.4&&this.ft.st===0&&d<1.5){q.x+=dx*dt*5;q.z+=dz*dt*5}}else if(this.thr&&this.thr.by===q.id){const dx=this.thr.x-q.x,dz=this.thr.z-q.z,d=hyp(dx,dz),k=d<.1?0:Math.min(1,d/.7)/d;mx=dx*k;mz=dz*k;tb=d>4}else if(!live&&this.ph!=='score'&&this.ph!=='dead'&&this.ph!=='inb'||this.tip){mx=mz=0}
    if(this.ct){const a=this.ctMove(q,sx,sz,sb);if(a)[mx,mz,tb]=a}
    if(q.nod&&has&&live){const k=this.R>2?.45:0;mx*=k;mz*=k;tb=false}
    if(this.act(q,dt,u,has))return;if(q.y>0&&q.act!=='dunk'){q.vy-=G*dt;q.y=Math.max(0,q.y+q.vy*dt);q.hung=0}else if(q.y<=0)q.vy=0;
    tb=tb&&(q.turbo>.02||q.fire)&&hyp(mx,mz)>.2;q.turbo=clamp(q.turbo+(tb&&!q.fire?-dt*.24:dt*.16),0,1);q.tb=tb;
    q.bst=Math.max(0,q.bst-dt);q.frz=Math.max(0,q.frz-dt);if(q.frz>0){mx*=.25;mz*=.25}
    this.stride(q,mx,mz,tb,has,u,dt);
    const m=this.thr&&this.thr.by===q.id?-1.2:has&&u&&this.R>2?.02:.35;q.x=clamp(q.x,-HL-(has?-m:1.2),HL+(has?-m:1.2));q.z=clamp(q.z,-HW-(has?-m:.8),HW+(has?-m:.8));
    const v=hyp(q.vx,q.vz);let want=q.f;
    if(this.thr&&this.thr.by===q.id&&v<1.5){const o=this.p[this.thr.rc];want=Math.atan2(o.x-q.x,o.z-q.z)}else if(this.pos!==q.team&&(b.st==='held')&&!q.tb){const h=this.p[b.h];want=Math.atan2(h.x-q.x,h.z-q.z)}
    else if(v>.6)want=Math.atan2(q.vx,q.vz);else if(has||this.pos===q.team){const o=has?{x:this.hoop(q.team),z:0}:b;want=Math.atan2(o.x-q.x,o.z-q.z)}
    {let d=(want-q.f)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const M=MOVE[this.arc?'arcade':'real'];q.f=turn(q.f,want,dt*Math.min(M.turn/(1+v*.1),.8+Math.abs(d)*9))}
  }
  // Weight and momentum: quick first step, tapering to top speed; braking, cutting and reversing all take grip.
  stride(q,mx,mz,tb,has,u,dt){
    const M=MOVE[this.arc?'arcade':'real'],b=this.b;let sp=M.top*(tb?M.sprint:1)*(has?.94:1)*(u?1:this.grade(q).spd)*(1+(2-q.h)*.12)*(q.bst>0?1.1:1);
    if(q.act==='pass'||q.act==='steal')sp*=.45;if(q.act==='cheer')sp*=.3;
    if(!tb&&this.pos!==q.team&&b.st==='held'){const f=mx*Math.sin(q.f)+mz*Math.cos(q.f),l=hyp(mx,mz);if(l>.2&&f/l<.4)sp*=.9} // sliding or backing up on defence
    const hu=u?1.2:1,wx=mx*sp,wz=mz*sp,v=hyp(q.vx,q.vz),push=M.push*hu*(q.bst>0?1.5:1),brake=M.brake*hu,grip=M.grip*hu;
    const ovx=q.vx,ovz=q.vz;
    if(v<1.4){const ax=wx-q.vx,az=wz-q.vz,l=hyp(ax,az),k=l>push*1.35*dt?push*1.35*dt/l:1;q.vx+=ax*k;q.vz+=az*k}
    else{const ux=q.vx/v,uz=q.vz/v,al=wx*ux+wz*uz,lx=wx-al*ux,lz=wz-al*uz,ll=hyp(lx,lz),gain=push*clamp(1.45-v/(sp+.01),.25,1),da=al>v?Math.min(al-v,gain*dt):Math.max(al-v,-brake*(al<0?1.35:1)*dt),k=ll>grip*dt?grip*dt/ll:1;
      q.vx+=ux*da+lx*k;q.vz+=uz*da+lz*k}
    {const ex=q.vx-ovx,ez=q.vz-ovz,el=hyp(ex,ez),cap=M.max*hu*(q.bst>0?1.5:1)*dt;if(el>cap){q.vx=ovx+ex*cap/el;q.vz=ovz+ez*cap/el}} // braking and cutting at once still can't beat what legs can do
    q.x+=q.vx*dt;q.z+=q.vz*dt}
  // Dribble moves. The stick picks the move: sideways crosses over, forward into a defender spins, back steps back.
  dribble(q,mx,mz){
    const dn=this.near(q,1-q.team),o=dn[0],d=dn[1],[rx,rz]=right(q),fx=Math.sin(q.f),fz=Math.cos(q.f),l=hyp(mx,mz),sd=mx*rx+mz*rz,hx=this.hoop(q.team)-q.x,hl=hyp(hx,q.z)||1,v=hyp(q.vx,q.vz);
    let side=-q.hd;if(l>.3&&Math.abs(sd)>.35*l)side=Math.sign(sd);else if(o&&d<2.2){const os=(o.x-q.x)*rx+(o.z-q.z)*rz;if(Math.abs(os)>.25)side=-Math.sign(os)}
    const away=l>.3&&(mx*hx-mz*q.z)/hl<-.55*l&&hl<10,into=o&&d<1.5&&l>.3&&(mx*(o.x-q.x)+mz*(o.z-q.z))/(l*d||1)>.6;
    q.act=away?'step':into?'spin':v>4.2?'back':'cross';q.t=0;q.k=0;q.cd=.5;
    const pace=this.arc?4.7:3.9; // one hard push off the outside foot, not a teleport
    if(away){q.mvx=-hx/hl*pace;q.mvz=q.z/hl*pace;side=-q.hd}else{const f=l>.3?Math.max(v*.7,2.6):v*.5,s=q.act==='spin'?pace*.75:pace;q.mvx=rx*side*s+fx*f;q.mvz=rz*side*s+fz*f}
    q.side=side;q.combo=q.t0&&this.tick-q.t0<110?q.combo+1:0;q.t0=this.tick;this.emit('move',q.id);
    if(o&&d<2.4&&!o.act){const wrong=o.vx*rx*side+o.vz*rz*side<-.6,p=(q.user?.34*this.lv.aid:.2*this.grade(q).shot)*(wrong?1.7:1)*(1.35-o.s[2]*.006)*(1-Math.min(.75,q.combo*.3)),r=rnd();
      if(r<p*.22){o.act='fall';o.t=0;o.vx=-rx*side*2;o.vz=-rz*side*2;this.emit('ankle',q.id,o.id)}else if(r<p){o.act='stun';o.t=0;o.vx=-rx*side*2.6;o.vz=-rz*side*2.6}else o.frz=o.user?0:.12+rnd()*.14}}
  command(q,u,has){
    const act=q.act;
    if(has){const free=!act||isMove(act)&&q.t>.14;if(u.shootDn&&free)this.shoot(q,false);else if(u.passDn&&free)this.pass(q,u.in.mx||0,u.in.mz||0,null,!!u.in.turbo);else if(u.stealDn&&!act&&q.cd<=0){if(!q.nod)this.dribble(q,u.in.mx||0,u.in.mz||0);else if(this.R>2)this.whistle(q,5)}}
    else{if(u.shootDn&&!act){q.act='jump';q.t=0;q.k=0}
      if(u.stealDn&&!act&&q.cd<=0)this.swipe(q,u.in.turbo);
      if(u.passDn){if(this.pos===q.team&&this.b.st==='held'){const h=this.p[this.b.h];if(!h.user&&!h.act)this.pass(h,0,0,q)}
        else if(!u.lock&&!this.ct){const c=this.p.filter(o=>o.team===q.team&&!o.user).sort((a,b)=>hyp(a.x-this.b.x,a.z-this.b.z)-hyp(b.x-this.b.x,b.z-this.b.z))[0];if(c){q.user=null;c.user=u.uid}}}}
  }
  shoot(q,ai){
    const hx=this.hoop(q.team),dx=hx-q.x,d=hyp(dx,q.z),v=hyp(q.vx,q.vz),behind=Math.abs(q.x)>HX-.2;q.t=0;q.rel=null;q.k=0;q.sv=v;
    const can=this.arc||q.h>1.93;q.f=Math.atan2(dx,-q.z);
    if(!behind&&can&&d>.9&&(this.arc?d<(q.tb?6.8:3.6):d<4&&q.tb&&v>3&&q.s[1]>70)){q.act='dunk';q.k=this.arc?(rnd()*5|0):(rnd()*2|0);q.sx=q.x;q.sz=q.z;q.dur=this.arc?.55+d*.1:.42+d*.07;q.f=Math.atan2(dx,-q.z);this.emit('takeoff',q.id,q.k);return}
    if(d<(v>2?3.9:1.9)){q.act='layup';q.sx=q.x;q.sz=q.z;const a=d<.01?0:Math.max(.62,Math.min(.75,d))/d;q.ex=hx-dx*a;q.ez=q.z*a;if(Math.abs(q.ex)>HX-.1)q.ex=Math.sign(hx)*(HX-.35);return}
    q.act='shoot';q.vx*=.5;q.vz*=.5;const[o,od]=this.near(q,1-q.team);if(o&&o.jf&&o.act==='jump'&&od<1.2)this.fouled(o,q,.5); // caught in the air by a pump fake
  }
  chance(q,d,kind,err){ // probability the shot goes in
    const[o,od]=this.near(q,1-q.team);const three=this.is3(q);let p;if(this.ct&&!q.user&&this.ct.type==='three')return this.ctChance(q);
    if(kind==='layup')p=.62+q.s[1]*.0032;else p=three?clamp(.2+q.s[0]*.0033-(d-7.2)*.045,.02,.6):.3+Math.max(q.s[0],q.s[1])*.0033-d*.012;
    let c=0;if(o&&od<2.1){c=(2.1-od)/2.1*(.28+o.s[2]*.0022);if(o.act==='jump')c*=1.5}
    p*=1-c*(kind==='layup'?.55:.8);q.con=c;
    if(kind==='shoot'){p*=1-clamp((q.sv||0)-2.5,0,5)*(q.user?.02:.04);if(this.caught&&this.caught[0]===q.id&&this.tick-this.caught[1]<75)p*=1.08} // off the dribble at speed is harder, catch and shoot easier
    if(q.user){p*=this.lv.aid;if(kind==='shoot'){const w=.055*this.lv.aid;if(err==null)p*=1.02;else if(Math.abs(err)<w){p=c<.12?.97:Math.max(p*1.5,.65);q.green=1}else p*=clamp(1.12-Math.abs(err)*1.6,.45,1.05)}}
    else{p*=this.grade(q).shot;const lead=this.s[q.team]-this.s[1-q.team];if(this.lv.shot<1)p*=1-clamp(lead-5,0,12)*.025}
    if(this.arc)p*=1.12;if(q.fire)p=Math.max(p,.88);return clamp(p,.02,.98)
  }
  is3(q){const hx=this.hoop(q.team);return Math.abs(q.z)>6.7&&Math.abs(q.x)>HL-4.27||hyp(hx-q.x,q.z)>7.24}
  release(q,kind,err){
    const b=this.b,hx=this.hoop(q.team),d=hyp(hx-q.x,q.z);q.green=0;const F=kind==='ft'&&this.ft;if(F)q.con=0;const p=F?(this.ct&&this.ct.type==='ft'&&!q.user?this.ctChance(q):this.ftChance(q,err)):this.chance(q,d,kind,err),make=rnd()<p,fx=Math.sin(q.f),fz=Math.cos(q.f);
    b.x=q.x+fx*.3;b.z=q.z+fz*.3;b.y=q.h*(kind==='layup'?1.52:1.42);b.st='shot';b.t=0;b.shot={by:q.id,team:q.team,pts:F?1:this.ct&&this.ct.type==='three'?(this.ct.ball===4?2:1):this.is3(q)?3:2,make,live:true,kind,d};
    if(F){F.t=0;if(++F.i<F.n)F.st=2;else{this.ft=null;this.ph='play';if(this.ct&&this.ct.type==='ft'){this.ph='ct';this.ct.t=0}}} // the last one is live, so everyone can go for the rebound
    this.aim(b,hx,make,kind,err,q.con||0,d);
    const e=err||0,w=.055*this.lv.aid,t=!q.user||kind==='layup'?0:q.green?1:err==null?0:e<-w*2.4?3:e<0?2:e>w*2.4?5:4;this.emit('shot',q.id,t+(F?20:q.con>.16?10:0))}
  // Finds a real flight path that ends the way the shot should: clean, off the glass or rattling in, or a miss off the
  // part of the rim that fits the mistake (early falls short, late goes long). Nothing steers the ball after release.
  aim(b,hx,make,kind,err,con,d){
    const s=b.shot,sg=Math.sign(hx),dx=hx-b.x,l=hyp(dx,b.z)||.01,ux=dx/l,uz=-b.z/l,style=rnd(),angle=Math.abs(b.z)/l;let last=null;
    for(let i=0;i<70;i++){
      let tx=hx,tz=0,along=0,across=0,bank=false;
      if(make){if(i<55&&kind==='layup'&&angle>.3&&style<.6||i<30&&kind==='shoot'&&angle>.45&&angle<.9&&d<5&&style<.35){bank=true;tx+=sg*(.2+rnd()*.7);tz=-Math.sign(b.z)*rnd()*.45}
        else if(style<.7||i>50){along=(rnd()-.35)*.09;across=(rnd()-.5)*.07}else{along=(rnd()-.4)*.36;across=(rnd()-.5)*.3}}
      else{const bias=err==null?(rnd()-.5)*.5:clamp(err*2.4,-.34,.34)+(rnd()-.5)*.16,wide=.12+con*.5;along=(kind==='layup'?(rnd()-.5)*.5:bias)+(rnd()-.5)*i*.012;across=(rnd()-.5)*2*(wide+i*.006)}
      tx+=ux*along-uz*across;tz+=uz*along+ux*across;
      const top=Math.max(b.y,RIM)+(kind==='layup'?.3+rnd()*.2:.75+d*.085),vy=Math.sqrt(2*G*(top-b.y)),t=(vy+Math.sqrt(2*G*(top-RIM)))/G,c={vx:(tx-b.x)/t,vy,vz:(tz-b.z)/t},r=this.fly(b,c,hx);
      if(r.in===make&&(make?(!bank||r.board):(r.rim||r.board||con>.3&&d>7&&i>20))){last=[c,r];break}
      if(!last||r.in===make)last=[c,r]}
    Object.assign(b,last[0]);const r=last[1];s.make=r.in;s.lx=r.x;s.lz=r.z;s.lt=r.t}
  fly(from,v,hx){const b={x:from.x,y:from.y,z:from.z,vx:v.vx,vy:v.vy,vz:v.vz},r={in:false,rim:0,board:0,x:hx,z:0,t:3};
    for(let i=1;i<900;i++){const h=this.bounce(b,1/240);if(h&1)r.rim++;if(h&2)r.board++;if(this.through(b,hx)){r.in=true;r.x=b.x;r.z=b.z;r.t=i/240;return r}if(b.vy<0&&b.y<2.3){r.x=b.x;r.z=b.z;r.t=i/240;return r}}return r}
  through(b,hx){return b.vy<0&&b.y<RIM&&b.y>RIM-.35&&hyp(b.x-hx,b.z)<RR-.07}
  // One slice of ball flight, with the rims and backboards. Returns what it hit hard: 1 rim, 2 glass.
  bounce(b,dt){
    let hit=0;b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    const hx=b.x<0?-HX:HX,sg=Math.sign(hx);if(Math.abs(b.x-hx)>1.2||b.y<2.5)return 0;
    const dx=b.x-hx,dz=b.z,r=hyp(dx,dz)||1e-6,px=hx+dx/r*RR,pz=dz/r*RR,ex=b.x-px,ey=b.y-RIM,ez=b.z-pz,d=hyp(ex,ey,ez)||1e-6;
    if(r>.01&&d<BR+.008){const nx=ex/d,ny=ey/d,nz=ez/d,vn=b.vx*nx+b.vy*ny+b.vz*nz;if(vn<0){const k=-1.52*vn;b.vx=b.vx*.97+nx*k;b.vy+=ny*k;b.vz=b.vz*.97+nz*k;if(vn<-.7)hit|=1}b.x=px+nx*(BR+.009);b.y=RIM+ny*(BR+.009);b.z=pz+nz*(BR+.009)}
    const bx=hx+sg*.375;if(Math.abs(b.z)<.95&&b.y>2.8&&b.y<4.05&&(b.x-bx)*sg>-BR&&(b.x-bx)*sg<.15&&b.vx*sg>0){b.vx*=-.66;b.vz*=.92;b.vy*=.96;b.x=bx-sg*BR;hit|=2}
    return hit}
  act(q,dt,u,has){ // returns true when the action controls movement
    const b=this.b;
    switch(q.act){
      case'shoot':{q.vx*=.93;q.vz*=.93;q.x+=q.vx*dt;q.z+=q.vz*dt;const hx=this.hoop(q.team);q.f=turn(q.f,Math.atan2(hx-q.x,-q.z),dt*14);
        if(has&&!q.k){let go=false,err=null;if(u){if(u.shootUp&&q.rel==null){q.rel=q.t;if(this.R>1&&q.rel<.17&&this.ph==='play'&&!q.nod){this.fake(q);return true}}const early=q.rel!=null&&q.rel<.24;if(early)go=q.t>=SHOT_T;else if(q.rel!=null){go=true;err=q.t-SHOT_T;if(q.t<.38){go=false;if(q.t>=.36)go=true}}else if(q.t>.84){go=true;err=.28}}else go=q.t>=SHOT_T;
          if(go){q.k=1;this.release(q,this.ph==='ft'?'ft':'shoot',err)}}
        else if(!has&&!q.k)q.act='';if(q.t>1.15)q.act='';return true}
      case'layup':{const s=clamp(q.t/LAY_T,0,1);if(!q.k){const ox=q.x,oz=q.z;q.x=q.sx+(q.ex-q.sx)*s;q.z=q.sz+(q.ez-q.sz)*s;q.vx=(q.x-ox)/dt;q.vz=(q.z-oz)/dt;const hx=this.hoop(q.team);q.f=turn(q.f,Math.atan2(hx-q.x,-q.z),dt*8);if(!has)q.k=1;else if(s>=1){q.k=1;this.release(q,'layup');q.vx*=.25;q.vz*=.25}}else{q.vx*=.94;q.vz*=.94;q.x=clamp(q.x+q.vx*dt,-HL-1,HL+1);q.z+=q.vz*dt}if(q.t>1.2)q.act='';return true}
      case'dunk':{const hx=this.hoop(q.team),sg=Math.sign(hx),reach=q.h*1.27,yE=Math.max(.1,RIM+.1-reach),ln=hyp(hx-q.sx,q.sz)||1,ex=hx-(hx-q.sx)/ln*.42,ez=q.sz/ln*.42;
        if(q.t<q.dur){const s=q.t/q.dur;q.x=q.sx+(ex-q.sx)*s;q.z=q.sz+(ez-q.sz)*s;q.y=yE*s+(this.arc?1.7:.35)*4*s*(1-s);if(!has&&!(q.oop&&b.st==='pass'&&b.to===q.id)){q.act='jump';q.t=.4;q.vy=0;q.oop=0;return true}}
        else if(!q.hung){q.hung=1;if(has&&this.ct&&this.ct.type==='dunk')this.ctDunk(q);else if(has){b.st='shot';b.shot={by:q.id,team:q.team,pts:this.is3({x:q.sx,z:q.sz,team:q.team})?3:2,make:true,live:true,kind:'dunk',d:1};b.x=hx;b.z=0;b.y=RIM+.05;b.vx=b.vz=0;b.vy=-7;b.t=0;this.emit(q.oop?'oop':'dunk',q.id,q.k);q.oop=0}q.x=ex;q.z=ez;q.y=yE;q.vy=0}
        else if(q.t>q.dur+(this.arc?.55:.3)){q.vy-=G*dt;q.y+=q.vy*dt;if(q.y<=0){q.y=0;q.act='';q.hung=0;q.vx=q.vz=0;if(this.ct&&this.ct.score){const c=this.ct.score;this.ct.score=null;this.ctJudge(q,...c)}}}return true}
      case'jump':if(q.y>0){q.vy-=G*dt;q.y=Math.max(0,q.y+q.vy*dt)}q.x+=q.vx*dt;q.z+=q.vz*dt;q.vx*=.97;q.vz*=.97;if(q.t>.12&&q.t<.6)this.contest(q);if(q.t>.95&&q.y<=0){q.act='';q.gt=0}return true;
      case'cross':case'back':case'step':case'spin':{const D=DRIBBLE[q.act];if(!has){q.act='';return false}const k=1-Math.exp(-dt*(this.arc?10:7.5));q.vx+=(q.mvx-q.vx)*k;q.vz+=(q.mvz-q.vz)*k;q.x=clamp(q.x+q.vx*dt,-HL+.35,HL-.35);q.z=clamp(q.z+q.vz*dt,-HW+.35,HW-.35);if(q.t>D*.35)q.hd=q.side;if(q.t>=D){q.bst=.45;q.act=''}return true}
      case'stun':q.vx*=.93;q.vz*=.93;q.x=clamp(q.x+q.vx*dt,-HL,HL);q.z=clamp(q.z+q.vz*dt,-HW,HW);if(q.t>(q.user?.4:.6))q.act='';return true;
      case'fall':q.vx*=.9;q.vz*=.9;q.x=clamp(q.x+q.vx*dt,-HL,HL);q.z=clamp(q.z+q.vz*dt,-HW,HW);if(q.t>1.5)q.act='';return true;
      case'fake':q.vx*=.85;q.vz*=.85;q.x+=q.vx*dt;q.z+=q.vz*dt;if(!has||q.t>.42)q.act='';return true;
      case'pass':if(q.t>.45)q.act='';return false;
      case'steal':case'shove':if(q.t>.4)q.act='';return false;
      case'cheer':if(q.t>1.7||this.ph==='play')q.act='';return false;
    }return false}
  contest(q){const b=this.b;if(q.k)return;const h=b.st==='held'?this.p[b.h]:null;let s=null;if(h&&h.team!==q.team&&((h.act==='shoot'||h.act==='layup')&&h.t>.2||h.act==='dunk'&&h.t>h.dur*.35&&h.t<h.dur*.92))s=h;else if(b.st==='shot'&&b.t<.22&&b.shot.kind!=='dunk'&&b.shot.team!==q.team)s=this.p[b.shot.by];
    if(!s)return;const d=hyp(s.x-q.x,s.z-q.z);if(d<1.55){q.k=1;const pr=(.1+q.s[2]*.0032+(q.h-s.h)*.5)*(q.user?this.lv.aid*1.15:this.grade(q).def*(s.user?.55:1))*(s.fire?.3:1)*(s.act==='dunk'?this.sharp(q)?1.1:.4:1);if(rnd()<pr){const a=q.f+(rnd()-.5)*1.4;b.x=s.x;b.z=s.z;b.y=s.y+s.h*1.4;b.st='loose';b.shot=null;b.t=0;this.last=q.team;b.vx=Math.sin(a)*4.5;b.vz=Math.cos(a)*4.5;b.vy=2.5;s.k=1;this.emit('block',q.id,s.id)}else if(d<1.3)this.fouled(q,s,.2)}}
  swipe(q,hard){if(this.ph!=='play'||this.pr)return;const push=this.arc;q.act=push?'shove':'steal';q.t=0;q.cd=push?.9:.8;const b=this.b,h=b.st==='held'?this.p[b.h]:null;
    if(push){const[o,d]=this.near(q,1-q.team);if(o&&d<1.7&&!['dunk','fall'].includes(o.act)){const pr=(q.user?.72:.5*this.grade(q).def)*(o.user?.8:this.sharp(o)?.5:1)*(o.fire?.6:1);q.f=Math.atan2(o.x-q.x,o.z-q.z);if(rnd()<pr){const dx=(o.x-q.x)/(d||1),dz=(o.z-q.z)/(d||1);o.act='fall';o.t=0;o.vx=dx*6;o.vz=dz*6;this.emit('shove',q.id,o.id);if(h===o){b.st='loose';b.t=0;b.vx=dx*2-(o.x-q.x);b.vz=dz*2;b.vy=2.5;b.y=1}}}return}
    if(h&&h.team!==q.team&&SHOOTING.includes(h.act)&&hyp(h.x-q.x,h.z-q.z)<1.2){this.fouled(q,h,.24);return} // reaching at someone who is shooting
    if(h&&h.team!==q.team&&(!h.act||h.act==='fake'||isMove(h.act))){const d=hyp(h.x-q.x,h.z-q.z);if(d<1.4&&this.reachFoul(q,h,this.reachable(q,h)))return;if(d<1.5&&rnd()<(q.user?.36*this.lv.aid*(this.sharp(h)?.5:1):.17*this.grade(q).def*(h.user?.6:1))*(.5+q.s[2]*.007)*(h.act==='spin'?.3:1)*this.reachable(q,h)){this.emit('steal',q.id,h.id);b.t=0;this.hold(q)}}}
  // A steal is easiest from the side the ball is on, and hard from behind the dribbler's body.
  reachable(q,h){const[rx,rz]=right(h),d=hyp(q.x-h.x,q.z-h.z)||1,side=((q.x-h.x)*rx+(q.z-h.z)*rz)/d*h.hd,front=((q.x-h.x)*Math.sin(h.f)+(q.z-h.z)*Math.cos(h.f))/d;return clamp(.8+side*.5+front*.35,.25,1.5)}
  dunker(q){return this.arc||q.h>1.93&&q.s[1]>70}
  pass(q,mx,mz,to,lob){let best=to,bs=-9;if(!best)for(const o of this.p)if(o.team===q.team&&o!==q&&!o.rest&&o.act!=='fall'){const dx=o.x-q.x,dz=o.z-q.z,d=hyp(dx,dz)||1,[,op]=this.near(o,1-q.team);let s=Math.min(op,4)*.35-d*.03+(o.user?.5:0);if(this.front&&this.R&&o.x*Math.sign(this.hoop(q.team))<.5)s-=8;if(hyp(mx,mz)>.25)s+=3*(dx*mx+dz*mz)/d/hyp(mx,mz);else s+=(6-hyp(this.hoop(q.team)-o.x,o.z)*.1)*.1;if(s>bs){bs=s;best=o}}
    if(!best)return;const b=this.b,d=hyp(best.x-q.x,best.z-q.z),hx=this.hoop(q.team),bd=hyp(hx-best.x,best.z);
    q.act='pass';q.t=0;q.f=Math.atan2(best.x-q.x,best.z-q.z);const[rx,rz]=right(q);b.x=q.x+Math.sin(q.f)*.45+rx*.1*q.hd;b.z=q.z+Math.cos(q.f)*.45+rz*.1*q.hd;b.y=q.h*.68;b.st='pass';b.to=best.id;b.t=0;b.from=q.id;b.safe=false;b.low=false;
    if(lob&&!best.act&&this.dunker(best)&&bd>1.2&&bd<(this.arc?6.5:4.6)&&Math.abs(best.x)<HX-.2&&d>1.5){ // alley-oop: the teammate leaves the floor and meets the ball
      best.act='dunk';best.t=0;best.k=this.arc?(rnd()*2|0)*3:0;best.oop=1;best.hung=0;best.sx=best.x;best.sz=best.z;best.dur=Math.max(.72+bd*.06,d*.075+.45);best.f=Math.atan2(hx-best.x,-best.z);b.T=best.dur*.74;b.safe=this.arc;b.vy=(RIM-.15-b.y)/b.T+G*.5*b.T;this.emit('pass',q.id,best.id);this.emit('takeoff',best.id,best.k);return}
    const t=clamp(d/((this.arc?17:12.5)+Math.min(d,10)*.25),.16,1.2);b.T=t;b.vy=(best.h*.66-b.y)/t+G*.5*t;
    if(d>2&&d<7.5)b.low=this.p.some(o=>{if(o.team===q.team||o.act==='fall')return false;const ax=best.x-q.x,az=best.z-q.z,k=((o.x-q.x)*ax+(o.z-q.z)*az)/(d*d);return k>.1&&k<.9&&hyp(q.x+ax*k-o.x,q.z+az*k-o.z)<.9}); // bounce it past a defender in the lane
    b.y0=b.y;this.emit('pass',q.id,best.id)}
  ball(dt){
    const b=this.b;if(b.st==='toss')return;
    if(b.st==='held'){const q=this.p[b.h];b.x=q.x+Math.sin(q.f)*.4;b.z=q.z+Math.cos(q.f)*.4;b.y=q.y+1;return}
    if(b.st==='pass'){const o=this.p[b.to],r=Math.max(.02,b.T-b.t);let gx=o.x,gz=o.z;if(o.oop){const k=clamp((b.T-b.t)/o.dur,0,1);gx+=(this.hoop(o.team)-o.x)*k*.9;gz-=o.z*k*.9}
      b.vx=(gx-b.x)/r;b.vz=(gz-b.z)/r;const v=hyp(b.vx,b.vz);if(v>24){b.vx*=24/v;b.vz*=24/v}b.x+=b.vx*dt;b.z+=b.vz*dt;
      if(b.low){const k=clamp(b.t/b.T,0,1),was=b.y;b.y=k<.58?b.y0+(BR-b.y0)*(k/.58)**1.25:BR+(o.h*.52-BR)*Math.sin((k-.58)/.42*Math.PI/2);if(k>=.58&&!b.hop){b.hop=true;this.emit('bounce',-1,5)}}else{b.vy-=G*dt;b.y=Math.max(BR,b.y+b.vy*dt);b.hop=false}if(b.t<.03)b.hop=false;
      if(!b.safe)for(const q of this.p)if(q.team!==o.team&&q.act!=='fall'&&q.act!=='stun'&&b.t>.08&&hyp(q.x-b.x,q.z-b.z)<.55&&b.y<q.h*1.25&&rnd()<dt*(b.low?.55:1)*(q.user?5*this.lv.aid:3.2*this.grade(q).def)){this.emit('steal',q.id,b.from);if(o.oop)o.oop=0;this.hold(q);return}
      if(hyp(o.x-b.x,o.z-b.z)<.5&&b.t>.1&&(!o.oop||b.t>=b.T-.03)||b.t>b.T+.4){if(o.act==='fall'){b.st='loose';b.vx*=.3;b.vz*=.3}else{if(o.act!==''&&!o.oop)o.act='';const s=!b.safe;this.hold(o);if(s)this.caught=[o.id,this.tick]}}return}
    const s=b.shot,py=b.y,hit=this.bounce(b,dt);if(hit&1){this.emit('rim');if(s)s.rim=true}if(hit&2)this.emit('board');
    if(s&&s.live){const hx=this.hoop(s.team);if(s.kind==='dunk'?b.y<RIM:this.through(b,hx)){this.score(s,hx);return}}
    if(s&&s.done&&b.y>RIM-.5&&b.y<RIM){const hx=this.hoop(s.team),dx=b.x-hx,r=hyp(dx,b.z);b.vx*=1-dt*9;b.vz*=1-dt*9;if(b.vy<-2.4)b.vy=-2.4;if(r>.1){b.x=hx+dx/r*.1;b.z*=.1/r}} // the net holds the ball for a moment
    if(b.y<BR){b.y=BR;if(b.vy<-.6){this.emit('bounce',-1,Math.min(9,-b.vy|0));b.vy*=-.76;b.vx*=.84;b.vz*=.84}else{b.vy=0;b.vx*=1-dt*.9;b.vz*=1-dt*.9}if(b.st==='shot'&&!(s&&s.done))b.st='loose'}
    if(this.ph!=='play')return;
    if(s&&s.live&&s.make){const hx=this.hoop(s.team);if(this.goaltend(s,hx)){b.x=hx;b.z=0;b.vx=b.vz=0;this.score(s,hx);return}}
    if(Math.abs(b.x)>HL+(this.arc?.6:.1)||Math.abs(b.z)>HW+(this.arc?.5:.1)){if(this.arc||this.pr){if(Math.abs(b.x)>HL+.6){b.vx*=-.7;b.x=Math.sign(b.x)*(HL+.6)}if(Math.abs(b.z)>HW+.5){b.vz*=-.7;b.z=Math.sign(b.z)*(HW+.5)}}else if(b.y<.4||hyp(b.x,b.z)>19){this.emit('out');this.dead(1-(this.last??this.pos));return}}
    if(b.st==='loose'||b.st==='shot'&&!(s&&s.make&&s.live&&b.t<4)&&(b.t>.4&&b.y<RIM+.5&&b.vy<0||b.t>2.5)){let best=null,bd=9;for(const q of this.p){if(q.rest||q.act==='fall'||q.act==='stun'||q.act==='dunk'||(s&&q.id===s.by&&b.t<.5))continue;const up=q.act==='jump'?q.h*1.27+.45*Math.max(0,Math.sin(clamp((q.t-.1)/.6,0,1)*Math.PI)):q.h*1.12,d=hyp(q.x-b.x,q.z-b.z);if(d<(q.user?.8:.66)&&b.y<up&&d<bd){bd=d;best=q}}
      if(best&&b.t>.12){this.last=best.team;const reb=b.y>1.4;this.emit(reb?'rebound':'pickup',best.id);best.act='';const same=best.team===this.pos,rim=s&&s.rim;if(!same)this.sc=24;else if(rim)this.sc=Math.max(this.sc,14);this.hold(best)}}
  }
  score(s,hx){const b=this.b,q=this.p[s.by];s.live=false;s.done=true;b.vx*=.4;b.vz*=.4;this.s[s.team]+=s.pts;q.pts+=s.pts;if(this.ph==='ft'){this.emit('score',q.id,s.pts);return}
    this.p.forEach(o=>{if(o.team!==s.team&&o.fire){o.fire=false;o.hot=0;this.emit('cool',o.id)}if(o.team===s.team&&o!==q&&!o.fire)o.hot=0});
    q.hot++;this.emit('score',q.id,s.pts);if(this.arc&&!this.ct&&q.hot===2&&!q.fire)this.emit('heat',q.id);if(this.arc&&!this.ct&&q.hot===3&&!q.fire){q.fire=true;this.emit('fire',q.id)}if(q.fire&&q.hot>=8){q.fire=false;q.hot=0}
    if(this.pr||this.ct&&this.ct.type!=='duel')return;
    this.pos=s.team;if(q.act!=='dunk'&&q.t>.9){q.act='cheer';q.t=0}this.ph='score';this.pt=s.kind==='dunk'?1.7:1.25;this.inbounder(1-s.team);if(this.clock<=.05)this.clock=.001;if(this.foul&&this.foul.on===s.by){this.emit('and1',s.by);this.award(1)}}
  // Bodies are solid: the overlap is shared by weight, and running into someone costs speed for both.
  collide(dt){const p=this.p,b=this.b,busy=q=>q.act==='layup'||q.act==='shoot'||q.act==='dunk';for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const a=p[i],c=p[j];if(a.y>.3||c.y>.3||a.act==='fall'||c.act==='fall')continue;let dx=c.x-a.x,dz=c.z-a.z,d=hyp(dx,dz);const foe=a.team!==c.team,m=foe?.8:.85;if(d>=m)continue;
    if(d<.01){dx=.01;dz=0;d=.01}const nx=dx/d,nz=dz/d,wa=busy(a)?5:mass(a)*(hyp(a.vx,a.vz)<1.5?1.4:1),wc=busy(c)?5:mass(c)*(hyp(c.vx,c.vz)<1.5?1.4:1),ka=wc/(wa+wc),kc=1-ka,o=m-d;a.x-=nx*o*ka;a.z-=nz*o*ka;c.x+=nx*o*kc;c.z+=nz*o*kc;
    const close=(a.vx-c.vx)*nx+(a.vz-c.vz)*nz;if(foe&&close>2.6&&this.ph==='play'&&b.st==='held'&&(b.h===a.id||b.h===c.id)){const h=p[b.h];if(this.contact(h,h===a?c:a,close))return}if(close>0){const g=foe?1.08:.6;a.vx-=nx*close*ka*g;a.vz-=nz*close*ka*g;c.vx+=nx*close*kc*g;c.vz+=nz*close*kc*g;
      if(foe&&close>4.2&&this.ph==='play'){const h=b.st==='held'?p[b.h]:null;this.emit('bump',a.id,c.id);for(const[q,k]of[[a,ka],[c,kc]])if(!q.act&&q!==h&&!q.user&&k>.42&&rnd()<.5){q.act='stun';q.t=.2}}}}}
  brain(q,dt,has,assist){if(q.rest)return[0,0,false];
    const b=this.b,A=q.ai,ohx=this.hoop(q.team),dir=Math.sign(ohx);A.t-=dt;const go=(x,z,t,slow=.6)=>{const dx=x-q.x,dz=z-q.z,d=hyp(dx,dz);if(d<(q.still>.25?.3:.12))return[0,0,false];const k=Math.min(1,d/slow,Math.sqrt(d*.65));return[dx/d*k,dz/d*k,t]};
    const T=this.thr;if(T&&q.id===T.by)return[0,0,false];if(T&&q.id===T.rc&&this.pos===q.team){const[x,z]=this.throwSpot(q);return go(x,z,false,1)}
    if(this.ph==='score'||this.ph==='dead'||T&&T.x*(this.pos?-1:1)<3){const off=T?this.pos:this.ph==='score'?1-this.pos:this.next;const s=SPOTS[this.ct?5:this.n][q.slot];if(q.team===off)return q.id!==this.inb?go(-dir*2+dir*q.slot*2,s[1],false,2):this.ph==='score'?go(-dir*(HL-1.5),clamp(b.z,-1.2,1.2),true,.8):go(clamp(b.x,-HL+.6,HL-.6),clamp(b.z,-HW+.6,HW-.6),false,.8);return go(-dir*(HX-(s[0]*.6+2.2)),s[1]*.6,true,2)}
    if(this.ph!=='play'&&!T)return[0,0,false];
    if(b.st==='loose'||b.st==='shot'){const sh=b.st==='shot'?b.shot:null,read=sh&&b.t>.3&&!sh.make&&sh.lx!=null,hx=sh?this.hoop(sh.team):0,sg=Math.sign(hx);
      const tx=sh?(read?clamp(sh.lx,-HL+.3,HL-.3):hx-sg*(1.3+(q.slot%3)*.7)):b.x+b.vx*.25,tz=sh?(read?clamp(sh.lz,-HW+.3,HW-.3):(q.slot*1.7+q.team*.9)%3.6-1.8):b.z+b.vz*.25;
      const rank=this.p.filter(o=>o.team===q.team&&!o.rest&&hyp(o.x-tx,o.z-tz)<hyp(q.x-tx,q.z-tz)).length;if(!assist&&!q.act&&b.y>q.h*1.1&&b.y<3.2&&b.vy<0&&hyp(q.x-b.x,q.z-b.z)<1.2&&rnd()<dt*9){q.act='jump';q.t=0;q.k=1}
      if(sh&&q.team!==sh.team&&rank>0&&rank<3){const m=this.p.filter(o=>o.team===sh.team).sort((a,c)=>hyp(a.x-tx,a.z-tz)-hyp(c.x-tx,c.z-tz))[rank-1];if(m&&hyp(m.x-tx,m.z-tz)<5){const l=hyp(tx-m.x,tz-m.z)||1;return go(m.x+(tx-m.x)/l*.75,m.z+(tz-m.z)/l*.75,false,.4)}} // box out
      if(sh?rank<Math.max(1,this.n-3)+(q.team===sh.team?0:1):rank<2)return go(tx,tz,sh?hyp(tx-q.x,tz-q.z)>2.5:true,.3);return this.pos===q.team?go(ohx-dir*7,(q.slot-2)*2,false,2):go(-ohx+dir*4,(q.slot-2)*1.6,false,2)}
    if(has)return assist?[0,0,false]:this.handler(q,dt,go,ohx,dir);
    if(this.pos===q.team){ // off the ball
      const s=SPOTS[this.ct?5:this.n][q.slot];if(A.t<=0){A.t=1.6+rnd()*2.4;A.cut=!A.cut&&rnd()<.3?1:0;A.tx=ohx-dir*(s[0]+(rnd()-.5)*1.6);A.tz=s[1]+(rnd()-.5)*1.8;if(A.cut){A.tx=ohx-dir*1.4;A.tz=(rnd()-.5)*2.4;A.t=1.2}}
      if((q.key||0)>1.7){A.cut=0;A.t=1.2;A.tx=ohx-dir*3.5;A.tz=(q.z<0?-1:1)*4.4}
      if(b.st==='pass'&&b.to===q.id)return go(q.x+(b.x-q.x)*.2,q.z+(b.z-q.z)*.2,false);if(!A.tx)A.t=0;
      const h=b.st==='held'?this.p[b.h]:null;if(h&&!A.cut&&A.t<1.4&&hyp(h.x-A.tx,h.z-A.tz)<2.6&&Math.abs(h.x-ohx)<9){A.tz=clamp(A.tz+(A.tz>=h.z?3.4:-3.4),-6.6,6.6);A.tx=ohx-dir*clamp(Math.abs(ohx-A.tx)+.8,3,8);A.t=1.4} // make room for the drive
// keep the floor spread: whoever has the later place in the team drifts away from a team-mate nearby
if(!A.cut&&this.n>2&&!this.ct&&Math.abs(q.x-ohx)<9.5){let best=null,bd=3.3;for(const o of this.p)if(o!==q&&o.team===q.team&&!o.ai.cut&&(o.slot<q.slot||o.user||h===o)){const d=hyp(o.x-q.x,o.z-q.z);if(d<bd){bd=d;best=o}}if(best){const l=bd||1;let ux=(q.x-best.x)/l,uz=(q.z-best.z)/l;if(bd<.1)uz=1;const X=clamp(q.x+ux*2.4,-HL+1.2,HL-1.2),Z=clamp(q.z+uz*2.4,-6.9,6.9),k=(3.3-bd)/3.3;A.tx+=(X-A.tx)*Math.min(1,dt*3*k+.02*k);A.tz+=(Z-A.tz)*Math.min(1,dt*3*k+.02*k);const g=go(X,Z,false,1);if(hyp(X-q.x,Z-q.z)>.5)return g}}
if(!A.cut&&q.still>.3&&hyp(A.tx-q.x,A.tz-q.z)<.9)return[0,0,false];const g=go(A.tx,A.tz,Math.abs(q.x-A.tx)>7,1);if(!A.cut&&!g[2]){g[0]*=.7;g[1]*=.7}return g} // off the ball people jog to a spot and sprint only on a cut
    // defence: stay between your player and the basket, reading them a beat late; press shooters, sag off drivers, help in the lane
    const foes=this.p.filter(o=>o.team!==q.team&&!o.rest),m=foes[q.slot]||foes[0],hx=-ohx,on=b.st==='held'&&b.h===m.id,iq=!assist&&this.grade(q).iq,L=assist?1:this.grade(q).def,lag=1-Math.exp(-dt*(assist?14:4+L*7));A.vx=(A.vx||0)+(m.vx-(A.vx||0))*lag;A.vz=(A.vz||0)+(m.vz-(A.vz||0))*lag;
    const dx=hx-m.x,dz=-m.z,d=hyp(dx,dz)||1,coming=b.st==='pass'&&b.to===m.id;let gap=on||coming?(d<8.6?1.15+clamp(80-m.s[0],0,30)*.02:2.2):Math.min(3.2,1.5+hyp(m.x-b.x,m.z-b.z)*.14);gap=Math.min(gap+(1-L)*.9,d*.7);
    const h=b.st==='held'?this.p[b.h]:null;if(h&&!on&&!assist&&this.n>1){const hd=hyp(hx-h.x,h.z),g=this.p.find(o=>o.team===q.team&&foes[o.slot]===h);if(hd<6.5&&h.vx*(hx-h.x)-h.vz*h.z>0&&(!g||g.act==='fall'||g.act==='stun'||!this.between(g,h,hx)&&hyp(g.x-h.x,g.z-h.z)>.9)){const first=this.p.filter(o=>o.team===q.team&&o!==g&&!o.user&&o.act!=='fall').sort((a,c)=>hyp(a.x-hx,a.z)+hyp(a.x-h.x,a.z-h.z)-hyp(c.x-hx,c.z)-hyp(c.x-h.x,c.z-h.z))[0];
      if(first===q&&(A.help=A.help>0?A.help-dt:rnd()<dt*9*L?.6:0)>0){const l=hyp(hx-h.x,h.z)||1,k=Math.min(1.5,l*.6);if(!q.act&&q.cd<=0&&(h.act==='layup'||h.act==='dunk')&&h.t>.1&&h.t<.5&&hyp(h.x-q.x,h.z-q.z)<2&&rnd()<dt*6*L){q.act='jump';q.t=.05;q.k=0}return go(h.x+(hx-h.x)/l*k,h.z-h.z/l*k,true,.4)}}}
    // Extreme: the nearest helper leaves a player who is far from the ball to trap a dribbler near the basket
    if(iq&&h&&!on&&this.n>1&&!q.act&&!h.act){const hd=hyp(hx-h.x,h.z),far=o=>hyp(o.x-h.x,o.z-h.z);if(hd<8.5&&far(m)>3.2&&far(q)<6&&!this.p.some(o=>o.team===q.team&&o!==q&&!o.user&&!o.rest&&foes[o.slot]!==h&&far(o)<far(q))){if(far(q)<1.4&&q.cd<=0&&rnd()<dt*(this.arc?2:.7))this.swipe(q);const l=hd||1,s=h.z>0?-1:1;return go(h.x+(hx-h.x)/l*.9,h.z-h.z/l*.9+s*.5,far(q)>1.5,.4)}}
    const beat=on&&!this.between(q,m,hx)&&hyp(m.vx,m.vz)>2;
    if(!assist&&on&&!q.act&&q.cd<=0){const dd=hyp(m.x-q.x,m.z-q.z);if((m.act==='shoot'||m.act==='layup'||m.act==='dunk')&&dd<2&&m.t>.12&&m.t<.45&&rnd()<dt*(iq?16:7)*L){q.act='jump';q.t=.05;q.k=0;q.vx=(m.x-q.x);q.vz=(m.z-q.z)}else if(dd<1.4&&!m.act&&rnd()<dt*(this.arc?iq?2.2:.55:iq&&this.reachable(q,m)>.8?1.1:.5)*L)this.swipe(q)}
    if(!assist&&!on&&this.arc&&!q.act&&q.cd<=0&&rnd()<dt*(iq?.3:.08)*L){const[,dd]=this.near(q,1-q.team);if(dd<1.3)this.swipe(q)}
    const lead=beat?.34*L:.2*L;return go(m.x+dx/d*gap+A.vx*lead,m.z+dz/d*gap+A.vz*lead,beat||on&&hyp(m.vx,m.vz)>(iq?3.5:5)||hyp(m.x-q.x,m.z-q.z)>(coming?2.5:5),.5)}
  handler(q,dt,go,ohx,dir){const A=q.ai;if(q.act)return[0,0,false];if(this.front&&this.R&&q.x*dir<1.4)return go(q.x+dir*3,q.z*.8,false,1);
    if(q.nod){if(!(A.nt>0))A.nt=.25+rnd()*.3;A.nt-=dt;if(A.nt<=0){const[,g]=this.near(q,1-q.team),d=hyp(ohx-q.x,q.z);if(d<9&&(g>1.2||this.n<2||d<3||rnd()<.4))this.shoot(q,true);else this.pass(q,0,0)}return[0,0,false]}
    if(this.b.t>.3&&this.n>1&&Math.abs(ohx-q.x)>17&&q.slot){const m=this.p.find(o=>o.team===q.team&&o.user&&!o.act)||this.p.find(o=>o.team===q.team&&!o.slot&&!o.act);if(m&&m!==q&&hyp(m.x-q.x,m.z-q.z)<15&&this.near(m,1-q.team)[1]>1){this.pass(q,0,0,m);return[0,0,false]}}
    const d=hyp(ohx-q.x,q.z),[o,od]=this.near(q,1-q.team),time=this.arc?this.b.t:24-this.sc;
    if(A.t<=0){A.t=this.grade(q).think*(.7+rnd()*.8);const three=this.is3(q),late=time>(this.arc?6:15)||this.sc<8;let want=0;if(d<9.2){want=three?(q.s[0]-60)/100:(d<3?.75:.24);want*=od>1.9?1.25:od>1.2?.5:.16;if(d<3.8&&!(o&&od<1&&this.between(o,q,ohx)))want+=.5;if(this.grade(q).iq&&!late&&d>2.6)want=od>2?want*1.6:od<1.4?want*.15:want;if(late)want+=.35;if(q.fire)want+=.4}if(this.sc<5&&d<10)want+=.5;if(this.sc<2.2&&d<15)want=1;
      if((q.key||0)>1.9)want=1;if(this.R>1&&this.b.t>.6&&d<8.6&&d>2&&od<1.7&&rnd()<want*.3){this.fake(q);return[0,0,false]}
      if(this.b.t>.45&&rnd()<want){this.shoot(q,true);return[0,0,false]}
      const iq=this.grade(q).iq,mate=this.p.filter(p=>p.team===q.team&&p!==q&&!p.act).map(p=>{const pd=hyp(ohx-p.x,p.z),[,op]=this.near(p,1-q.team);return[p,op*.5+(pd<3?1:0)+(p.user?1.4:0)+(p.fire?1.2:0)+(this.is3(p)?(p.s[0]-70)*.015:0)-(Math.abs(p.x-q.x)>13?3:0)]}).sort((a,b)=>b[1]-a[1])[0];
      if(mate&&!this.ct&&this.b.t>.7&&d<13&&rnd()<(mate[1]>1.6?iq&&od<1.6?.6:.34:iq?.03:.08)+(od<1.1?.14:0)+(mate[0].user?.25:0)){this.pass(q,0,0,mate[0],hyp(ohx-mate[0].x,mate[0].z)<4.5&&hyp(mate[0].vx,mate[0].vz)>1.5&&!mate[0].user&&rnd()<(this.arc?.6:.35));return[0,0,false]}
      A.drive=rnd()<(q.s[1]-45)/90||d>9||!!iq&&(od>1.6||!this.between(o,q,ohx));A.side=o&&(o.z-q.z)*(ohx-q.x)>0?1:-1;if(!A.drive){A.tx=ohx-dir*(6.8+rnd()*1.5);A.tz=clamp(q.z+(rnd()-.5)*5,-6,6)}}
    if(o&&od<1.9&&q.cd<=0&&d>2.2&&d<11&&this.between(o,q,ohx)&&rnd()<dt*(A.drive?1.5:.5)*this.grade(q).shot){const l=d||1,s=rnd()<.5?1:-1,back=d>5&&d<8&&rnd()<.25;const px=(ohx-q.x)/l,pz=-q.z/l;this.dribble(q,back?-px:px*.4-pz*s,back?-pz:pz*.4+px*s);if(this.R>1&&rnd()<.012)this.whistle(q,4);return[0,0,false]}
    if(A.drive||!A.tx){let tx=ohx-dir*.8,tz=0;if(o&&od<2.2&&this.between(o,q,ohx)){const l=d||1;tx=q.x+(ohx-q.x)/l*1.4;tz=q.z+(-q.z)/l*1.4+A.side*-1.7*Math.sign(ohx-q.x||1)}return go(tx,tz,d>8&&od>2||d<6&&rnd()<.9,.4)}
    return go(A.tx,A.tz,false,.8)}
  between(o,q,hx){const ax=hx-q.x,az=-q.z,bx=o.x-q.x,bz=o.z-q.z;return ax*bx+az*bz>.55*hyp(ax,az)*hyp(bx,bz)}
  snap(){const r=(v,k=100)=>Math.round(v*k)/k,b=this.b;return{k:this.tick,c:r(this.clock,10),sc:Math.ceil(this.sc),q:this.q,s:this.s,ph:this.ph,pos:this.pos,dr:r(this.dr),b:[b.st,b.h,r(b.x),r(b.y),r(b.z)],e:this.ev,
    p:this.p.map(q=>[r(q.x),r(q.z),r(q.y),r(q.f),q.act,r(q.t),q.k|0,q.user||0,r(q.turbo),(q.fire?1:0)|(q.tb?2:0)|(q.hung?4:0)|(q.hd<0?8:0)|(q.nod?16:0),r(q.dur||0),q.pts,q.sk]),tf:this.tf,...(this.ct?{ct:this.ctSnap()}:{})}}
}
Object.assign(Sim.prototype,rules,fouls,contests,practice);
