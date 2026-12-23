// The game itself: rules, ball physics, shooting, defence and computer players. No graphics in here.
export const HL=14.325,HW=7.62,HX=12.725,RIM=3.05,RR=.2286,BR=.12,G=9.81;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,rnd=Math.random,TAU=Math.PI*2;
const turn=(a,b,m)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+clamp(d,-m,m)};
export const SHOT_T=.56,LAY_T=.66;
const LEVEL={easy:{spd:.86,def:.55,shot:.72,aid:1.35,think:.42},medium:{spd:.95,def:.8,shot:.9,aid:1.12,think:.3},hard:{spd:1.02,def:1,shot:1.05,aid:1,think:.2}};
const SPOTS={1:[[7,0]],2:[[7.6,2.5],[4,-4.6]],3:[[7.9,0],[4.8,5.6],[4,-5]],5:[[8,.3],[5,6],[5.2,-5.9],[.7,-6.6],[1.6,2.6]]};
const PRES={1:0};
export class Sim{
  constructor(cfg){ // cfg:{mode,n,level,quarter(sec),teams:[{players:[...]}x2]}
    this.cfg=cfg;this.arc=cfg.mode==='arcade';this.lv=LEVEL[cfg.level]||LEVEL.easy;this.n=cfg.n;this.p=[];
    cfg.teams.forEach((t,ti)=>t.players.slice(0,cfg.n).forEach((q,i)=>this.p.push({id:this.p.length,team:ti,slot:i,name:q.name,num:q.num,h:q.h,s:q.s,star:!!q.star,user:null,x:0,z:0,y:0,vx:0,vz:0,vy:0,f:0,act:'',t:0,k:0,turbo:1,hot:0,fire:false,cd:0,ai:{t:rnd(),tx:0,tz:0,cut:0},pts:0,idle:9})));
    this.users={};this.s=[0,0];this.q=1;this.clock=cfg.quarter;this.sc=24;this.ph='tip';this.pt=1.6;this.tick=0;this.ev=[];this.evn=0;this.pos=0;this.dr=0;
    this.b={x:0,y:1,z:0,vx:0,vy:0,vz:0,st:'held',h:0,t:0};this.setup(0,true);
  }
  emit(type,a=-1,b=0){this.ev.push([++this.evn,type,a,b]);if(this.ev.length>10)this.ev.shift()}
  hoop(team){return team?-HX:HX}
  addUser(uid,team,lock,want){const c=this.p.filter(q=>q.team===team&&!q.user);const q=c.find(q=>want==='star'&&q.star)||c.find(q=>!q.star||c.length===1)||c[0];if(!q)return null;q.user=uid;this.users[uid]={uid,team,lock,home:q.id,prev:null};return q}
  dropUser(uid){this.p.forEach(q=>q.user===uid&&(q.user=null));delete this.users[uid]}
  setup(team,centre){ // give the ball to `team`
    this.pos=team;this.sc=24;const d=team?-1:1;
    for(const q of this.p){q.act='';q.t=0;q.y=0;q.vy=0;const s=(SPOTS[this.n]||SPOTS[5])[q.slot];
      if(centre){const own=q.team?-1:1;q.x=q.team===team?-d*(1+q.slot*.9):d*(2+q.slot*1.2);q.z=q.slot?s[1]*.8:0;q.vx=q.vz=0;q.f=Math.atan2(q.team===team?d:-d,0)}}
    const h=this.p.find(q=>q.team===team&&q.slot===0);
    if(!centre){h.x=-d*(HL-1.1);h.z=1.4;h.vx=h.vz=0;h.f=Math.atan2(d,0)}
    this.hold(h);
  }
  hold(q){const b=this.b;b.st='held';b.h=q.id;b.t=0;b.shot=null;if(this.pos!==q.team||this.sc>24)this.sc=24;this.pos=q.team;this.dr=0;q.catchT=0;
    for(const u of Object.values(this.users))if(!u.lock&&u.team===q.team&&!q.user){this.p.forEach(o=>o.user===u.uid&&(o.user=null));q.user=u.uid}}
  near(q,team){let b=null,bd=99;for(const o of this.p)if(o.team===team&&o!==q){const d=hyp(o.x-q.x,o.z-q.z);if(d<bd&&o.act!=='fall'){bd=d;b=o}}return[b,bd]}
  step(dt,inp){
    this.tick++;this.dr+=dt*1.75;const b=this.b;b.t+=dt;
    if(this.ph==='over')return;
    if(this.ph!=='play'){this.pt-=dt;if(this.pt<=0){if(this.ph==='score'){this.setup(1-this.pos);this.ph='play'}else if(this.ph==='dead'){this.setup(this.next);this.ph='play'}else if(this.ph==='quarter'){this.q++;this.clock=this.q>4?60:this.cfg.quarter;this.setup(this.q%2?0:1,true);this.ph='tip';this.pt=1.2;this.emit('quarter',-1,this.q)}else{this.ph='play';this.emit('start')}}}
    else{this.clock-=dt;if(!this.arc&&b.st==='held'){this.sc-=dt;if(this.sc<=0){this.emit('violation');this.dead(1-this.pos)}}
      if(this.clock<=0&&b.st!=='shot'){this.clock=0;this.emit('buzzer');if(this.q>=4&&this.s[0]!==this.s[1]){this.ph='over';this.emit('over',this.s[0]>this.s[1]?0:1);this.p.forEach(q=>{if(q.team===(this.s[0]>this.s[1]?0:1)){q.act='cheer';q.t=0}});return}this.ph='quarter';this.pt=2.6}}
    this.clock=Math.max(0,this.clock);
    for(const u of Object.values(this.users)){const i=inp[u.uid]||{};u.in=i;const v=u.prev||i;u.shootDn=!!i.shoot&&!v.shoot;u.shootUp=!i.shoot&&!!v.shoot;u.passDn=(i.pass|0)!==(v.pass|0);u.stealDn=(i.steal|0)!==(v.steal|0);u.prev={...i}}
    for(const q of this.p)this.player(q,dt);
    this.collide();for(let i=0;i<4;i++)this.ball(dt/4);
  }
  dead(team){this.ph='dead';this.pt=1.3;this.next=team;this.b.st='dead'}
  player(q,dt){
    q.t+=dt;q.cd=Math.max(0,q.cd-dt);const u=q.user&&this.users[q.user],b=this.b,has=b.st==='held'&&b.h===q.id,live=this.ph==='play';
    let mx=0,mz=0,tb=false;
    if(u){const i=u.in||{};mx=+i.mx||0;mz=+i.mz||0;tb=!!i.turbo;const l=hyp(mx,mz);if(l>1){mx/=l;mz/=l}q.idle=l<.12?q.idle+dt:0;
      if(live)this.command(q,u,has);
      if(q.idle>.5&&!has&&this.lv.aid>1.05){const a=this.brain(q,dt,has,true);mx=a[0];mz=a[1];tb=false}}
    else{const a=this.brain(q,dt,has,false);[mx,mz,tb]=a}
    if(!live&&this.ph!=='score'&&this.ph!=='dead'){mx=mz=0}
    if(this.act(q,dt,u,has))return;if(q.y>0&&q.act!=='dunk'){q.vy-=G*dt;q.y=Math.max(0,q.y+q.vy*dt);q.hung=0}else if(q.y<=0)q.vy=0;
    tb=tb&&(q.turbo>.02||q.fire)&&hyp(mx,mz)>.2;q.turbo=clamp(q.turbo+(tb&&!q.fire?-dt*.24:dt*.16),0,1);q.tb=tb;
    let sp=(this.arc?6.3:5.3)*(tb?1.42:1)*(has?.93:1)*(u?1:this.lv.spd)*(1+(2-q.h)*.12);if(q.act==='pass'||q.act==='steal')sp*=.45;if(q.act==='cheer')sp*=.3;
    const ax=mx*sp-q.vx,az=mz*sp-q.vz,al=hyp(ax,az),mxa=(this.arc?34:24)*dt,k=al>mxa?mxa/al:1;q.vx+=ax*k;q.vz+=az*k;q.x+=q.vx*dt;q.z+=q.vz*dt;
    const m=.35;q.x=clamp(q.x,-HL-(has?-m:1.2),HL+(has?-m:1.2));q.z=clamp(q.z,-HW-(has?-m:.8),HW+(has?-m:.8));
    const v=hyp(q.vx,q.vz);let want=q.f;
    if(this.pos!==q.team&&(b.st==='held')&&!q.tb){const h=this.p[b.h];want=Math.atan2(h.x-q.x,h.z-q.z)}
    else if(v>.6)want=Math.atan2(q.vx,q.vz);else if(has||this.pos===q.team){const o=has?{x:this.hoop(q.team),z:0}:b;want=Math.atan2(o.x-q.x,o.z-q.z)}
    q.f=turn(q.f,want,dt*11);
  }
  command(q,u,has){
    const act=q.act;
    if(has){if(u.shootDn&&!act)this.shoot(q,false);else if(u.passDn&&!act)this.pass(q,u.in.mx||0,u.in.mz||0);else if(u.stealDn&&!act&&q.cd<=0){q.cd=.7;const s=rnd()<.5?1:-1;q.vx+=Math.cos(q.f)*s*6;q.vz+=-Math.sin(q.f)*s*6;this.emit('move',q.id);const[o,d]=this.near(q,1-q.team);if(o&&d<1.7&&rnd()<.35){o.vx=o.vz=0;o.cd=.9}}}
    else{if(u.shootDn&&!act){q.act='jump';q.t=0;q.k=0}
      if(u.stealDn&&!act&&q.cd<=0)this.swipe(q,u.in.turbo);
      if(u.passDn){if(this.pos===q.team&&this.b.st==='held'){const h=this.p[this.b.h];if(!h.user&&!h.act)this.pass(h,0,0,q)}
        else if(!u.lock){const c=this.p.filter(o=>o.team===q.team&&!o.user).sort((a,b)=>hyp(a.x-this.b.x,a.z-this.b.z)-hyp(b.x-this.b.x,b.z-this.b.z))[0];if(c){q.user=null;c.user=u.uid}}}}
  }
  shoot(q,ai){
    const hx=this.hoop(q.team),dx=hx-q.x,d=hyp(dx,q.z),v=hyp(q.vx,q.vz),behind=Math.abs(q.x)>HX-.2;q.t=0;q.rel=null;q.k=0;
    const can=this.arc||q.h>1.93;q.f=Math.atan2(dx,-q.z);
    if(!behind&&can&&d>.9&&(this.arc?d<(q.tb?6.8:3.6):d<4&&q.tb&&v>3&&q.s[1]>70)){q.act='dunk';q.k=this.arc?(rnd()*5|0):(rnd()*2|0);q.sx=q.x;q.sz=q.z;q.dur=this.arc?.55+d*.1:.42+d*.07;q.f=Math.atan2(dx,-q.z);this.emit('takeoff',q.id,q.k);return}
    if(d<(v>2?3.9:1.9)){q.act='layup';q.sx=q.x;q.sz=q.z;const a=d<.01?0:Math.max(.62,Math.min(.75,d))/d;q.ex=hx-dx*a;q.ez=q.z*a;if(Math.abs(q.ex)>HX-.1)q.ex=Math.sign(hx)*(HX-.35);return}
    q.act='shoot';q.vx*=.25;q.vz*=.25;
  }
  chance(q,d,kind,err){ // probability the shot goes in
    const[o,od]=this.near(q,1-q.team);const three=this.is3(q);let p;
    if(kind==='layup')p=.62+q.s[1]*.0032;else p=three?clamp(.2+q.s[0]*.0033-(d-7.2)*.045,.02,.6):.3+Math.max(q.s[0],q.s[1])*.0033-d*.012;
    let c=0;if(o&&od<2.1){c=(2.1-od)/2.1*(.28+o.s[2]*.0022);if(o.act==='jump')c*=1.5}
    p*=1-c*(kind==='layup'?.55:.8);
    if(q.user){p*=this.lv.aid;if(kind==='shoot'){const w=.055*this.lv.aid;if(err==null)p*=1.02;else if(Math.abs(err)<w){p=Math.max(p*1.45,.6);q.green=1}else p*=clamp(1.12-Math.abs(err)*1.6,.45,1.05)}}
    else p*=this.lv.shot;
    if(this.arc)p*=1.12;if(q.fire)p=Math.max(p,.88);return clamp(p,.02,.98)
  }
  is3(q){const hx=this.hoop(q.team);return Math.abs(q.z)>6.7&&Math.abs(q.x)>HL-4.27||hyp(hx-q.x,q.z)>7.24}
  release(q,kind,err){
    const b=this.b,hx=this.hoop(q.team),d=hyp(hx-q.x,q.z);q.green=0;const p=this.chance(q,d,kind,err),make=rnd()<p,fx=Math.sin(q.f),fz=Math.cos(q.f);
    b.x=q.x+fx*.3;b.z=q.z+fz*.3;b.y=q.h*(kind==='layup'?1.52:1.42);let tx=hx,tz=0;
    if(!make){const a=rnd()*TAU,r=d>9&&rnd()<.12?.55:.2+rnd()*.1;tx+=Math.cos(a)*r;tz+=Math.sin(a)*r}
    const top=Math.max(b.y,RIM)+(kind==='layup'?.35:.75+d*.085),vy=Math.sqrt(2*G*(top-b.y)),t=(vy+Math.sqrt(2*G*(top-RIM)))/G;
    b.vy=vy;b.vx=(tx-b.x)/t;b.vz=(tz-b.z)/t;b.st='shot';b.t=0;b.shot={by:q.id,team:q.team,pts:this.is3(q)?3:2,make,live:true,kind,d};this.emit('shot',q.id,q.green?1:0);
  }
  act(q,dt,u,has){ // returns true when the action controls movement
    const b=this.b;
    switch(q.act){
      case'shoot':{q.vx*=.86;q.vz*=.86;q.x+=q.vx*dt;q.z+=q.vz*dt;const hx=this.hoop(q.team);q.f=turn(q.f,Math.atan2(hx-q.x,-q.z),dt*14);
        if(has&&!q.k){let go=false,err=null;if(u){if(u.shootUp&&q.rel==null)q.rel=q.t;const early=q.rel!=null&&q.rel<.24;if(early)go=q.t>=SHOT_T;else if(q.rel!=null){go=true;err=q.t-SHOT_T;if(q.t<.38){go=false;if(q.t>=.36)go=true}}else if(q.t>.84){go=true;err=.28}}else go=q.t>=SHOT_T;
          if(go){q.k=1;this.release(q,'shoot',err)}}
        else if(!has&&!q.k)q.act='';if(q.t>1.15)q.act='';return true}
      case'layup':{const s=clamp(q.t/LAY_T,0,1);if(!q.k){const ox=q.x,oz=q.z;q.x=q.sx+(q.ex-q.sx)*s;q.z=q.sz+(q.ez-q.sz)*s;q.vx=(q.x-ox)/dt;q.vz=(q.z-oz)/dt;const hx=this.hoop(q.team);q.f=turn(q.f,Math.atan2(hx-q.x,-q.z),dt*8);if(!has)q.k=1;else if(s>=1){q.k=1;this.release(q,'layup');q.vx*=.25;q.vz*=.25}}else{q.vx*=.94;q.vz*=.94;q.x=clamp(q.x+q.vx*dt,-HL-1,HL+1);q.z+=q.vz*dt}if(q.t>1.2)q.act='';return true}
      case'dunk':{const hx=this.hoop(q.team),sg=Math.sign(hx),reach=q.h*1.27,yE=Math.max(.1,RIM+.1-reach),ln=hyp(hx-q.sx,q.sz)||1,ex=hx-(hx-q.sx)/ln*.42,ez=q.sz/ln*.42;
        if(q.t<q.dur){const s=q.t/q.dur;q.x=q.sx+(ex-q.sx)*s;q.z=q.sz+(ez-q.sz)*s;q.y=yE*s+(this.arc?1.7:.35)*4*s*(1-s);if(!has){q.act='jump';q.t=.4;q.vy=0;return true}}
        else if(!q.hung){q.hung=1;if(has){b.st='shot';b.shot={by:q.id,team:q.team,pts:this.is3({x:q.sx,z:q.sz,team:q.team})?3:2,make:true,live:true,kind:'dunk',d:1};b.x=hx;b.z=0;b.y=RIM+.05;b.vx=b.vz=0;b.vy=-7;b.t=0;this.emit('dunk',q.id,q.k)}q.x=ex;q.z=ez;q.y=yE;q.vy=0}
        else if(q.t>q.dur+(this.arc?.55:.3)){q.vy-=G*dt;q.y+=q.vy*dt;if(q.y<=0){q.y=0;q.act='';q.hung=0;q.vx=q.vz=0}}return true}
      case'jump':if(q.y>0){q.vy-=G*dt;q.y=Math.max(0,q.y+q.vy*dt)}q.x+=q.vx*dt;q.z+=q.vz*dt;q.vx*=.97;q.vz*=.97;if(q.t>.12&&q.t<.6)this.contest(q);if(q.t>.95&&q.y<=0)q.act='';return true;
      case'fall':q.vx*=.9;q.vz*=.9;q.x=clamp(q.x+q.vx*dt,-HL,HL);q.z=clamp(q.z+q.vz*dt,-HW,HW);if(q.t>1.5)q.act='';return true;
      case'pass':if(q.t>.45)q.act='';return false;
      case'steal':case'shove':if(q.t>.4)q.act='';return false;
      case'cheer':if(q.t>1.7||this.ph==='play')q.act='';return false;
    }return false}
  contest(q){const b=this.b;if(q.k)return;const h=b.st==='held'?this.p[b.h]:null;let s=null;if(h&&h.team!==q.team&&(h.act==='shoot'||h.act==='layup')&&h.t>.2)s=h;else if(b.st==='shot'&&b.t<.22&&b.shot.kind!=='dunk'&&b.shot.team!==q.team)s=this.p[b.shot.by];
    if(!s)return;const d=hyp(s.x-q.x,s.z-q.z);if(d<1.55){q.k=1;const pr=(.1+q.s[2]*.0032+(q.h-s.h)*.5)*(q.user?this.lv.aid*1.15:this.lv.def*(s.user?.55:1))*(s.fire?.3:1);if(rnd()<pr){const a=q.f+(rnd()-.5)*1.4;b.x=s.x;b.z=s.z;b.y=s.h*1.4;b.st='loose';b.shot=null;b.t=0;b.vx=Math.sin(a)*4.5;b.vz=Math.cos(a)*4.5;b.vy=2.5;s.k=1;this.emit('block',q.id,s.id)}}}
  swipe(q,hard){const push=this.arc;q.act=push?'shove':'steal';q.t=0;q.cd=push?.9:.8;const b=this.b,h=b.st==='held'?this.p[b.h]:null;
    if(push){const[o,d]=this.near(q,1-q.team);if(o&&d<1.7&&!['dunk','fall'].includes(o.act)){const pr=(q.user?.72:.5*this.lv.def)*(o.user?.8:1)*(o.fire?.6:1);q.f=Math.atan2(o.x-q.x,o.z-q.z);if(rnd()<pr){const dx=(o.x-q.x)/(d||1),dz=(o.z-q.z)/(d||1);o.act='fall';o.t=0;o.vx=dx*6;o.vz=dz*6;this.emit('shove',q.id,o.id);if(h===o){b.st='loose';b.t=0;b.vx=dx*2-(o.x-q.x);b.vz=dz*2;b.vy=2.5;b.y=1}}}return}
    if(h&&h.team!==q.team&&!h.act){const d=hyp(h.x-q.x,h.z-q.z);if(d<1.5&&rnd()<(q.user?.36*this.lv.aid:.17*this.lv.def*(h.user?.6:1))*(.5+q.s[2]*.007)){this.emit('steal',q.id,h.id);b.t=0;this.hold(q)}}}
  pass(q,mx,mz,to){let best=to,bs=-9;if(!best)for(const o of this.p)if(o.team===q.team&&o!==q&&o.act!=='fall'){const dx=o.x-q.x,dz=o.z-q.z,d=hyp(dx,dz)||1,[,op]=this.near(o,1-q.team);let s=Math.min(op,4)*.35-d*.03+(o.user?.5:0);if(hyp(mx,mz)>.25)s+=3*(dx*mx+dz*mz)/d/hyp(mx,mz);else s+=(6-hyp(this.hoop(q.team)-o.x,o.z)*.1)*.1;if(s>bs){bs=s;best=o}}
    if(!best)return;const b=this.b,d=hyp(best.x-q.x,best.z-q.z),sp=this.arc?17:13,t=clamp(d/sp,.16,1.2);q.act='pass';q.t=0;q.f=Math.atan2(best.x-q.x,best.z-q.z);
    b.x=q.x+Math.sin(q.f)*.45;b.z=q.z+Math.cos(q.f)*.45;b.y=q.h*.68;b.st='pass';b.to=best.id;b.t=0;b.T=t;b.vy=(best.h*.68-b.y)/t+G*.5*t;b.from=q.id;this.emit('pass',q.id,best.id)}
  ball(dt){
    const b=this.b;if(b.st==='held'){const q=this.p[b.h];b.x=q.x+Math.sin(q.f)*.4;b.z=q.z+Math.cos(q.f)*.4;b.y=q.y+1;return}
    if(b.st==='pass'){const o=this.p[b.to],r=Math.max(.02,b.T-b.t);b.vx=(o.x-b.x)/r;b.vz=(o.z-b.z)/r;const v=hyp(b.vx,b.vz);if(v>24){b.vx*=24/v;b.vz*=24/v}b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.y=Math.max(BR,b.y);
      for(const q of this.p)if(q.team!==o.team&&q.act!=='fall'&&b.t>.08&&hyp(q.x-b.x,q.z-b.z)<.55&&b.y<q.h*1.25&&rnd()<dt*(q.user?5*this.lv.aid:3.2*this.lv.def)){this.emit('steal',q.id,b.from);this.hold(q);return}
      if(hyp(o.x-b.x,o.z-b.z)<.5&&b.t>.1||b.t>b.T+.4){if(o.act==='fall'){b.st='loose';b.vx*=.3;b.vz*=.3}else{if(o.act!=='')o.act='';this.hold(o)}}return}
    b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    const s=b.shot;
    if(s&&s.live&&b.vy<0&&b.y<RIM&&b.y>RIM-.35){const hx=this.hoop(s.team);if(s.make||hyp(b.x-hx,b.z)<RR-.07){this.score(s,hx);return}}
    if(s&&s.make&&s.live)return;
    if(!s||!s.done){for(const hx of[HX,-HX]){const dx=b.x-hx,dz=b.z,r=hyp(dx,dz)||1e-6,px=hx+dx/r*RR,pz=dz/r*RR,ex=b.x-px,ey=b.y-RIM,ez=b.z-pz,d=hyp(ex,ey,ez);
        if(d<BR+.01){const nx=ex/d,ny=ey/d,nz=ez/d,vn=b.vx*nx+b.vy*ny+b.vz*nz;if(vn<0){const k=-1.55*vn;b.vx+=nx*k;b.vy+=ny*k;b.vz+=nz*k;if(vn<-1)this.emit('rim');}b.x=px+nx*(BR+.011);b.y=RIM+ny*(BR+.011);b.z=pz+nz*(BR+.011)}
        const bx=hx+Math.sign(hx)*.375,sg=Math.sign(hx);if(Math.abs(b.z)<.95&&b.y>2.85&&b.y<4.05&&(b.x-bx)*sg>-BR&&(b.x-bx)*sg<.15&&b.vx*sg>0){b.vx*=-.62;b.x=bx-sg*BR;this.emit('board')}}}
    if(b.y<BR){b.y=BR;if(b.vy<-.6){this.emit('bounce',-1,Math.min(9,-b.vy|0));b.vy*=-.72}else b.vy=0;b.vx*=.86;b.vz*=.86;if(b.st==='shot'&&!(s&&s.done))b.st='loose'}
    if(this.ph!=='play')return;
    if(Math.abs(b.x)>HL+(this.arc?.6:.1)||Math.abs(b.z)>HW+(this.arc?.5:.1)){if(this.arc){if(Math.abs(b.x)>HL+.6){b.vx*=-.7;b.x=Math.sign(b.x)*(HL+.6)}if(Math.abs(b.z)>HW+.5){b.vz*=-.7;b.z=Math.sign(b.z)*(HW+.5)}}else if(b.y<.4||hyp(b.x,b.z)>19){this.emit('out');this.dead(1-(this.last??this.pos));return}}
    if(b.st==='loose'||b.st==='shot'&&(b.t>.4&&b.y<RIM+.5&&b.vy<0||b.t>2.5)){let best=null,bd=9;for(const q of this.p){if(q.act==='fall'||q.act==='dunk'||(s&&q.id===s.by&&b.t<.5))continue;const up=q.act==='jump'?q.h*1.27+.45*Math.max(0,Math.sin(clamp((q.t-.1)/.6,0,1)*Math.PI)):q.h*1.12,d=hyp(q.x-b.x,q.z-b.z);if(d<(q.user?.8:.66)&&b.y<up&&d<bd){bd=d;best=q}}
      if(best&&b.t>.12){this.last=best.team;const reb=b.y>1.4;this.emit(reb?'rebound':'pickup',best.id);best.act='';this.sc=24;this.hold(best)}}
  }
  score(s,hx){const b=this.b,q=this.p[s.by];s.live=false;s.done=true;b.x=hx;b.z=0;b.vx=0;b.vz=0;b.vy=Math.max(b.vy,-3.2);b.y=RIM-.02;this.s[s.team]+=s.pts;q.pts+=s.pts;
    this.p.forEach(o=>{if(o.team!==s.team&&o.fire){o.fire=false;o.hot=0;this.emit('cool',o.id)}if(o.team===s.team&&o!==q&&!o.fire)o.hot=0});
    q.hot++;this.emit('score',q.id,s.pts);if(this.arc&&q.hot===3&&!q.fire){q.fire=true;this.emit('fire',q.id)}if(q.fire&&q.hot>=8){q.fire=false;q.hot=0}
    this.pos=s.team;if(q.act!=='dunk'&&q.t>.9){q.act='cheer';q.t=0}this.ph='score';this.pt=s.kind==='dunk'?1.7:1.25;if(this.clock<=.05)this.clock=.001}
  collide(){const p=this.p;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const a=p[i],c=p[j];if(a.y>.3||c.y>.3||a.act==='fall'||c.act==='fall')continue;let dx=c.x-a.x,dz=c.z-a.z,d=hyp(dx,dz),m=a.team===c.team?.8:.68;if(d<m){if(d<.01){dx=.01;dz=0;d=.01}const k=(m-d)/d*.5,fa=a.act==='layup'||a.act==='shoot'?.2:1,fc=c.act==='layup'||c.act==='shoot'?.2:1;a.x-=dx*k*fa;a.z-=dz*k*fa;c.x+=dx*k*fc;c.z+=dz*k*fc}}}
  brain(q,dt,has,assist){
    const b=this.b,A=q.ai,ohx=this.hoop(q.team),dir=Math.sign(ohx);A.t-=dt;const go=(x,z,t,slow=.6)=>{const dx=x-q.x,dz=z-q.z,d=hyp(dx,dz);if(d<.12)return[0,0,false];const k=Math.min(1,d/slow);return[dx/d*k,dz/d*k,t]};
    if(this.ph==='score'||this.ph==='dead'){const off=this.ph==='score'?1-this.pos:this.next;const s=SPOTS[this.n][q.slot];if(q.team===off)return q.slot?go(-dir*2+dir*q.slot*2,s[1],false,2):go(-dir*(HL-1.5),1.4,false,2);return go(-dir*(HX-(s[0]*.6+2.2)),s[1]*.6,true,2)}
    if(this.ph!=='play')return[0,0,false];
    if(b.st==='loose'||b.st==='shot'){const hx=b.st==='shot'?this.hoop(b.shot.team):b.x,tx=b.st==='shot'?hx-Math.sign(hx)*(1.3+(q.slot%3)*.7):b.x+b.vx*.25,tz=b.st==='shot'?((q.slot*1.7+q.team*.9)%3.6-1.8):b.z+b.vz*.25;
      const rank=this.p.filter(o=>o.team===q.team&&hyp(o.x-b.x,o.z-b.z)<hyp(q.x-b.x,q.z-b.z)).length;if(!assist&&!q.act&&b.y>q.h*1.1&&b.y<3.3&&b.vy<0&&hyp(q.x-b.x,q.z-b.z)<1.1&&rnd()<dt*7){q.act='jump';q.t=0;q.k=1}
      if(b.st==='loose'?rank<2:rank<Math.max(2,this.n-2)||q.team===b.shot.team&&rank<2)return go(tx,tz,b.st==='loose',.3);return this.pos===q.team?go(ohx-dir*7,(q.slot-2)*2,false,2):go(-ohx+dir*4,(q.slot-2)*1.6,false,2)}
    if(has)return assist?[0,0,false]:this.handler(q,dt,go,ohx,dir);
    if(this.pos===q.team){ // off the ball
      const s=SPOTS[this.n][q.slot];if(A.t<=0){A.t=1.6+rnd()*2.4;A.cut=!A.cut&&rnd()<.3?1:0;A.tx=ohx-dir*(s[0]+(rnd()-.5)*1.6);A.tz=s[1]+(rnd()-.5)*1.8;if(A.cut){A.tx=ohx-dir*1.4;A.tz=(rnd()-.5)*2.4;A.t=1.2}}
      if(b.st==='pass'&&b.to===q.id)return go(q.x+(b.x-q.x)*.2,q.z+(b.z-q.z)*.2,false);if(!A.tx)A.t=0;return go(A.tx,A.tz,Math.abs(q.x-A.tx)>7,1)}
    // defence: stay between your player and the basket
    const m=this.p.filter(o=>o.team!==q.team)[q.slot]||this.p.find(o=>o.team!==q.team),hx=-ohx,on=b.st==='held'&&b.h===m.id;let gap=on?1.35:Math.min(3.2,1.5+hyp(m.x-b.x,m.z-b.z)*.14);const L=assist?1:this.lv.def;gap+=(1-L)*.9;const dx=hx-m.x,dz=-m.z,d=hyp(dx,dz)||1;gap=Math.min(gap,d*.7);
    if(!assist&&on&&!q.act&&q.cd<=0){const dd=hyp(m.x-q.x,m.z-q.z);if((m.act==='shoot'||m.act==='layup')&&dd<2&&m.t>.12&&m.t<.45&&rnd()<dt*7*L){q.act='jump';q.t=.05;q.k=0;q.vx=(m.x-q.x);q.vz=(m.z-q.z)}else if(dd<1.4&&!m.act&&rnd()<dt*(this.arc?.55:.5)*L)this.swipe(q)}
    if(!assist&&!on&&this.arc&&!q.act&&q.cd<=0&&rnd()<dt*.08*L){const[,dd]=this.near(q,1-q.team);if(dd<1.3)this.swipe(q)}
    const lead=.18*L;return go(m.x+dx/d*gap+m.vx*lead,m.z+dz/d*gap+m.vz*lead,on&&hyp(m.vx,m.vz)>5||hyp(m.x-q.x,m.z-q.z)>5,.5)}
  handler(q,dt,go,ohx,dir){const A=q.ai;if(q.act)return[0,0,false];const d=hyp(ohx-q.x,q.z),[o,od]=this.near(q,1-q.team),time=this.arc?this.b.t:24-this.sc;
    if(A.t<=0){A.t=this.lv.think*(.7+rnd()*.8);const three=this.is3(q),late=time>(this.arc?6:15);let want=0;if(d<9.2){want=three?(q.s[0]-60)/100:(d<3?.75:.24);want*=od>1.9?1.25:od>1.2?.5:.16;if(d<3.8&&!(o&&od<1&&this.between(o,q,ohx)))want+=.5;if(late)want+=.35;if(q.fire)want+=.4}
      if(this.b.t>.45&&rnd()<want){this.shoot(q,true);return[0,0,false]}
      const mate=this.p.filter(p=>p.team===q.team&&p!==q&&!p.act).map(p=>{const pd=hyp(ohx-p.x,p.z),[,op]=this.near(p,1-q.team);return[p,op*.5+(pd<3?1:0)+(p.user?1.4:0)+(p.fire?1.2:0)+(this.is3(p)?(p.s[0]-70)*.015:0)-(Math.abs(p.x-q.x)>13?3:0)]}).sort((a,b)=>b[1]-a[1])[0];
      if(mate&&this.b.t>.7&&d<13&&rnd()<(mate[1]>1.6?.34:.08)+(od<1.1?.14:0)+(mate[0].user?.25:0)){this.pass(q,0,0,mate[0]);return[0,0,false]}
      A.drive=rnd()<(q.s[1]-45)/90||d>9;A.side=o&&(o.z-q.z)*(ohx-q.x)>0?1:-1;if(!A.drive){A.tx=ohx-dir*(6.8+rnd()*1.5);A.tz=clamp(q.z+(rnd()-.5)*5,-6,6)}}
    if(A.drive||!A.tx){let tx=ohx-dir*.8,tz=0;if(o&&od<2.2&&this.between(o,q,ohx)){const px=-(0-q.z),l=d||1;tx=q.x+(ohx-q.x)/l*1.4+(q.z)/l*0;tz=q.z+(-q.z)/l*1.4+A.side*-1.7*Math.sign(ohx-q.x||1)}return go(tx,tz,d>8&&od>2||d<6&&rnd()<.9,.4)}
    return go(A.tx,A.tz,false,.8)}
  between(o,q,hx){const ax=hx-q.x,az=-q.z,bx=o.x-q.x,bz=o.z-q.z;return ax*bx+az*bz>.55*hyp(ax,az)*hyp(bx,bz)}
  snap(){const r=(v,k=100)=>Math.round(v*k)/k,b=this.b;return{k:this.tick,c:r(this.clock,10),sc:Math.ceil(this.sc),q:this.q,s:this.s,ph:this.ph,pos:this.pos,dr:r(this.dr),b:[b.st,b.h,r(b.x),r(b.y),r(b.z)],e:this.ev,
    p:this.p.map(q=>[r(q.x),r(q.z),r(q.y),r(q.f),q.act,r(q.t),q.k|0,q.user||0,r(q.turbo),(q.fire?1:0)|(q.tb?2:0)|(q.hung?4:0),r(q.dur||0),q.pts])}}
}
