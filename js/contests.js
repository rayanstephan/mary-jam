// Contests: free throws in turns, the three-point contest, one-on-one turns (attack, then defend) and the dunk contest.
// They run on the same game, with this.ct holding whose turn it is. Two to six people or computer players take turns.
import {COURT} from './rules.js';
const {HL,HW}=COURT,HX=12.725,RIM=3.05,BR=.12,hyp=Math.hypot,rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const CONTESTS={ft:'Free throws',three:'Three-point contest',duel:'One-on-one turns',dunk:'Dunk contest'};
export const contestMode=t=>t==='dunk'?'arcade':'real';
const ROUNDS={ft:5,three:1,duel:4,dunk:3},TIME={easy:75,medium:65,hard:60,extreme:60},DUNK={0:34,3:37,1:41,2:44,4:45};
// The five racks, from one corner to the other: distance from the basket towards half way, and across.
export const RACKS=[[-.35,-6.95],[5.2,-5.35],[7.5,0],[5.2,5.35],[-.35,6.95]];
const out=i=>{const[a,b]=RACKS[i],l=hyp(a,b);return[a/l,b/l]};
// Where the rack stands (just behind the shooter's hip) and where each of its balls sits.
export const rackPos=(d,i)=>{const[x,z]=rackAt(d,i),[a,b]=out(i);return[x-d*a*.25+d*b*.85,z+b*.25+a*.85]};
export const rackBall=(d,i,j)=>{const[x,z]=rackPos(d,i),[a,b]=out(i);return[x-d*a*(j-2)*.26,1.0,z+b*(j-2)*.26]};
export const rackAt=(d,i)=>[d*(HX-RACKS[i][0]),RACKS[i][1]];
export const contests={
  contestSetup(type){this.ct={type,k:0,rounds:this.n>1&&type!=='three'?Math.max(2,ROUNDS[type]-2):ROUNDS[type],order:[],st:'',t:0,clock:0,rack:0,ball:0,used:{},rel:null,n:this.n};this.n=1;this.xb=[];this.ctOrder();this.ctPlace()},
  // People go first, then the sides take turns.
  ctOrder(){const C=this.ct,side=t=>this.p.filter(q=>q.team===t).sort((a,b)=>(a.user?0:1)-(b.user?0:1)||a.slot-b.slot),a=side(0),b=side(1),f=!a[0].user&&b[0].user?[b,a]:[a,b];C.order=[];for(let i=0;i<C.n;i++)C.order.push(f[0][i].id,f[1][i].id)},
  ctPlace(){
    const C=this.ct,q=this.p[C.order[C.k%C.order.length]],d=q.team?-1:1,b=this.b;C.by=q.id;C.st='ready';C.t=0;C.rack=C.ball=0;C.step='walk';C.rel=null;C.vs=C.type==='duel'?this.ctFoe(q).id:-1;this.pos=q.team;this.ft=this.foul=null;this.quiet=20;this.clock=C.type==='three'?TIME[this.cfg.level]||60:0;C.clock=this.clock;
    let i=0;for(const o of this.p){o.act='';o.t=0;o.y=o.vy=o.vx=o.vz=0;o.hung=0;o.nod=0;o.key=0;o.turbo=1;o.rest=o!==q&&o.id!==C.vs;if(!o.rest)continue;o.x=d*(3+i++*1.15);o.z=-HW-.75;o.f=0}
    if(C.type==='three'){[q.x,q.z]=rackAt(d,0);q.f=Math.atan2(d*HX-q.x,-q.z)}else if(C.type==='dunk'){q.x=d*.5;q.z=0;q.f=d*Math.PI/2}else if(C.type==='duel'){const o=this.p[C.vs];q.x=d*4.6;q.z=0;q.f=d*Math.PI/2;o.x=d*6.4;o.z=0;o.f=-q.f}else{q.x=d*(HL-6.6);q.z=0;q.f=d*Math.PI/2}
    this.ph='ct';this.hold(q);if(C.type==='three'){b.st='toss';this.ctRest(d)}this.emit('turn',q.id,1+(C.k/C.order.length|0))},
  ctFoe(q){const l=this.p.filter(o=>o.team!==q.team),i=this.ct.order.filter(id=>this.p[id].team===q.team).indexOf(q.id),m=this.ct.order.filter(id=>this.p[id].team!==q.team);return this.p[m[i]]||l[0]},
  ctNext(){
    const C=this.ct,L=C.order.length;if(C.again)C.again=false;else C.k++;
    if(C.k%L===0&&C.k>=C.rounds*L&&this.s[0]!==this.s[1]){const w=this.s[0]>this.s[1]?0:1;this.ph='over';this.emit('over',w);for(const q of this.p)if(q.team===w){q.act='cheer';q.t=0}return}this.ctPlace()},
  ctEnd(wait=1.3){const C=this.ct;C.st='end';C.t=0;C.wait=wait;if(this.ph!=='dead'&&this.ph!=='score')this.ph='ct'},
  // The next ball waits on its rack until it is picked up.
  ctRest(d){const C=this.ct,b=this.b;if(C.rack>4||C.st==='end'){b.x=b.z=0;b.y=-3;return}[b.x,b.y,b.z]=rackBall(d,C.rack,C.ball);b.vx=b.vy=b.vz=0},
  ctHold(q){const C=this.ct;if(C.type==='duel'&&C.st==='live'&&q.team!==this.p[C.by].team){this.emit('stopped',q.id,C.by);this.ctEnd(1.1)}},
  contestStep(dt){
    const C=this.ct,q=this.p[C.by],b=this.b,u=q.user&&this.users[q.user],d=q.team?-1:1;C.t+=dt;
    // Alone against the computer, a tap on Shoot skips its turn
    const us=Object.values(this.users);if(!u&&us.length===1&&this.ph!=='over'&&C.type!=='duel'&&C.st!=='end'&&C.t>.8&&us[0].shootDn)return this.ctSkip(q);
    if(C.st==='end'){if(C.t>C.wait&&!this.xb.length)this.ctNext();return}
    if(C.type==='ft'){if(C.st==='ready'){C.st='shot';this.ft={by:q.id,i:0,n:1,st:0,t:0};this.lineUp();this.front=false}else if(b.shot&&b.shot.done?b.y<1.8:b.y<1.6||C.t>9)this.ctEnd(.5);return}
    if(C.st==='ready'){if(C.t<(C.type==='three'?1.6:.9))return;C.t=0;C.st='live';this.emit('start');if(C.type==='duel'){this.ph='play';this.clock=599;this.hold(q);this.sc=14;this.front=true}return}
    if(C.type==='duel'){if(this.ph==='score'||this.ph==='dead')this.ctEnd(this.ph==='dead'?1.2:1.5);return}
    if(C.type==='three')return this.ctThree(q,u,d,dt);
    this.ctFly(q,u,d,dt)},
  ctThree(q,u,d,dt){
    const C=this.ct,b=this.b;C.clock=this.clock=Math.max(0,this.clock-dt);if(this.clock<=0&&C.step!=='shoot'||C.rack>4){b.st='toss';b.y=-3;return this.ctEnd(.6)}
    if(b.st==='toss')this.ctRest(d);const[x,z]=rackAt(d,C.rack);C.step2=(C.step2||0)+dt;
    if(C.step==='walk'){if(!q.act&&hyp(x-q.x,z-q.z)<.12){C.step='grab';C.step2=0}}
    else if(C.step==='grab'){if(C.step2>.24){this.hold(q);q.nod=1;q.vx=q.vz=0;C.step='aim';C.step2=0;C.gap=.12+rnd()*.3}}
    else if(C.step==='aim'){if(u?u.shootDn:C.step2>C.gap){q.act='shoot';q.t=0;q.k=0;q.sv=0;q.rel=null;q.nod=0;C.step='shoot';C.step2=0}}
    else if(b.st==='shot'&&b.t>.3){this.xb.push({...b,shot:{...b.shot}});b.st='toss';b.shot=null;C.gone=true}
    else if(b.st==='toss'&&(q.t>.92||!q.act)){q.act='';C.step2=0;C.gone=false;if(++C.ball>4){C.ball=0;C.rack++;C.step='walk'}else C.step='grab'}
    else if(b.st==='held'&&!q.act)C.step='aim'},
  // Dunk contest: run, press Shoot to take off (the stick chooses the dunk) and let go when the bar hits green.
  ctFly(q,u,d,dt){
    const C=this.ct,dist=hyp(d*HX-q.x,q.z);if(q.act==='dunk'){if(u&&(u.shootUp||u.shootDn)&&C.rel===null&&q.t>q.dur*.4)C.rel=q.t/q.dur;return} // a second tap works as well as letting go
    if(C.t>14)return this.ctJudge(q,20,false);
    if(u){if(u.stealDn)C.fancy=this.tick;if(u.shootDn&&dist<8&&dist>.9)this.ctLaunch(q,d,dist,this.ctKind(u.in.mx||0,u.in.mz||0,d,this.tick-(C.fancy||-999)<70))}
    else if(dist<(C.gap||=3+rnd()*3.6))this.ctLaunch(q,d,dist,(this.cfg.level==='easy'?[0,3,0,1,2]:this.cfg.level==='extreme'?[1,2,4,2,4]:[3,1,2,4,0])[rnd()*5|0])},
  ctKind(mx,mz,d,fancy){if(fancy)return Math.abs(mz)>.45?4:2;return Math.abs(mz)>.45?1:mx*d<-.3?2:hyp(mx,mz)<.25?3:0},
  ctLaunch(q,d,dist,k){const C=this.ct;C.gap=0;C.far=dist;q.act='dunk';q.t=0;q.hung=0;q.k=k;q.sx=q.x;q.sz=q.z;q.dur=.62+dist*.1;q.f=Math.atan2(d*HX-q.x,-q.z);this.emit('takeoff',q.id,k)},
  ctDunk(q){ // the ball reaches the rim: in or out, and what the judges make of it
    const C=this.ct,b=this.b,hx=q.team?-HX:HX,u=!!q.user,l=this.cfg.level,err=u?(C.rel===null?.3:C.rel-.8):(rnd()<{easy:.25,medium:.45,hard:.55,extreme:.8}[l]?0:.2),wide={easy:.13,medium:.1,hard:.075}[l]||.1,top=Math.abs(err)<wide,
      make=top||rnd()>(u?clamp((Math.abs(err)-wide)*2.1,.04,.75):{easy:.3,medium:.2,hard:.12,extreme:.05}[l]);
    b.shot={by:q.id,team:q.team,pts:0,make,live:false,done:make,kind:'dunk',d:1};b.st='shot';b.t=0;b.x=hx;b.z=0;if(make){b.y=RIM+.05;b.vx=b.vz=0;b.vy=-7}else{b.y=RIM+.2;b.vx=(q.team?1:-1)*(1.5+rnd());b.vz=(rnd()-.5)*3;b.vy=3.5;this.emit('rim')}
    const key=q.id+'.'+q.k,again=C.used[key]||0;C.used[key]=again+1;const pts=make?clamp(Math.round(DUNK[q.k]+clamp((C.far-3)*1.3,0,5)+(top?4:0)+(u&&l==='easy'?4:0)-again*(l==='easy'?2:5)+rnd()*2-1),28,50):20+(rnd()*5|0);if(make)this.emit('dunk',q.id,q.k);C.score=[pts,make]},
  ctJudge(q,pts,make){const C=this.ct;this.s[q.team]+=pts;q.pts+=pts;this.emit('judge',q.id,pts,make?1:2);this.ctEnd(2.4)},
  ctSkip(q){const C=this.ct,l=this.cfg.level,p={easy:.4,medium:.55,hard:.7}[l]||.5;let pts=0;if(C.type==='three'){for(let r=C.rack;r<5;r++)for(let i=r===C.rack?C.ball:0;i<5;i++)if(rnd()<p*.85)pts+=i===4?2:1}else if(C.type==='ft')pts=rnd()<.55+p*.4?1:0;else pts=34+(rnd()*(8+p*10)|0);
    this.s[q.team]+=pts;q.pts+=pts;this.ft=null;q.act='';this.b.st='toss';this.b.y=-3;this.b.shot=null;this.xb=[];C.st='end';C.wait=.9;C.t=0;this.ph='ct';this.emit('skipped',q.id,pts)},
  // Where a contest sends a player: [across, along, turbo], or nothing to leave the usual rules in charge.
  ctMove(q,mx,mz,tb){const C=this.ct;if(this.ph==='over')return null;if(this.ph==='ft')return null;if(q.id!==C.by&&q.id!==C.vs)return[0,0,false];if(C.type==='duel')return this.ph==='play'?null:[0,0,false];if(C.st!=='live')return[0,0,false];const d=q.team?-1:1;
    if(C.type==='three'){if(C.rack>4)return[0,0,false];const[x,z]=rackAt(d,C.rack),dx=x-q.x,dz=z-q.z,l=hyp(dx,dz),k=l<.1?0:Math.min(1,l/.6,Math.sqrt(l*.65))/l;if(C.step==='walk'&&l<.5&&l>0){q.x+=dx*.12;q.z+=dz*.12}return C.step==='walk'?[dx*k,dz*k,l>3.5]:[0,0,false]} // slowing in time to stop at the rack
    if(C.type==='dunk'){if(q.user)return[mx,mz,tb];const l=hyp(d*HX-q.x,q.z)||1;return[(d*HX-q.x)/l,-q.z/l,true]}return[0,0,false]},
  ctBalls(dt){ // balls still in the air after the next one is picked up
    if(this.ct.type==='duel'&&this.ph==='play'&&this.clock<575&&this.b.st!=='shot'&&!this.foul){this.emit('stopped',-1,this.ct.by);this.ctEnd(1)}
    for(const b of this.xb){b.t+=dt;for(let i=0;i<4;i++){const h=this.bounce(b,dt/4),s=b.shot,hx=this.hoop(s.team);if(h&1)this.emit('rim');if(s.live&&this.through(b,hx)){s.live=false;s.done=true;b.vx*=.4;b.vz*=.4;this.ctScore(s)}if(s.done&&b.y>RIM-.5&&b.y<RIM&&b.vy<-2.4)b.vy=-2.4;if(b.y<BR){b.y=BR;if(b.vy<-.6){this.emit('bounce',-1,Math.min(9,-b.vy|0));b.vy*=-.72;b.vx*=.84;b.vz*=.84}else b.vy=0}}}
    this.xb=this.xb.filter(b=>b.t<2.9)},
  ctScore(s){const q=this.p[s.by];this.s[s.team]+=s.pts;q.pts+=s.pts;this.emit('score',q.id,s.pts)},
  ctChance(q){if(this.ph==='ft')return{easy:.5,medium:.68,extreme:.95}[this.cfg.level]||clamp(q.s[0]/100,.6,.92);return{easy:.42,medium:.55,hard:.72,extreme:.85}[this.cfg.level]||.5},
  ctSnap(){const C=this.ct;return{y:C.type,by:C.by,g:C.gone?1:0,r:1+(C.k/C.order.length|0),n:C.rounds,a:C.rack,l:C.ball,st:C.st,x:this.xb.map(b=>[+b.x.toFixed(2),+b.y.toFixed(2),+b.z.toFixed(2),b.shot.pts===2?1:0])}}
};
