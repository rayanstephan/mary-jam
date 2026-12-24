// Practice: one player alone on the court with a ball. No clock, no calls and nobody else; the ball comes back after every shot.
// `practice` is mixed into the Sim, with this.pr holding what it needs. `Guide` is the card that teaches one move at a time.
const RIM=3.05,HX=12.725,hyp=Math.hypot;
export const practice={
  practiceSetup(){this.pr={side:1,made:0,row:0,shot:null,t:0,ask:false};this.R=Math.min(this.R,2);this.ph='play';this.pos=0;const q=this.p[0];q.x=HX-6.2;q.z=0;q.f=Math.PI/2;this.hold(q);this.practiceClock()},
  // The clocks never run down.
  practiceClock(){this.clock=600;this.sc=24;this.ph='play'},
  practiceStep(dt){
    const P=this.pr,b=this.b,q=this.p[0],u=q.user&&this.users[q.user],s=b.shot;this.practiceClock();
    if(b.st==='held'&&!q.act&&q.x*P.side<-.15)P.side=-P.side; // you shoot at the hoop in the half you are in; it never changes during a shot
    if(b.st==='shot'&&s&&s!==P.shot&&!s.seen){P.shot=s;s.seen=true}
    if(P.shot){if(P.shot.done){P.made++;P.row++;P.shot=null}else if(b.shot!==P.shot||b.st!=='shot'){P.shot=null;P.row=0;if(!q.fire)q.hot=0}}
    if(b.st==='held'||b.st==='pass'){P.t=0;P.ask=false;return}
    if(u&&u.passDn)P.ask=true;const over=!s||s.done||b.st!=='shot'||b.vy<0&&b.y<RIM-.4;if(!over&&b.t<4)return;
    if(b.st!=='shot'||b.y<.35||P.t>0)P.t+=dt; // from the first time it touches the floor: after a miss there is time to chase it
    if((P.ask||P.t>(s&&s.done?.12:1.3)||b.t>4)&&(!q.act||q.act==='cheer')&&q.y<=0){this.toss(q);b.vy=Math.max(b.vy,2)}}
};
// What to learn, in order: [name, how with touch, how with keys, when it counts as done].
const LESSONS=(arc,fake)=>[
  ['Run','Slide your left thumb','Use the arrow keys',m=>m.run>1.2],
  ['Shoot','Hold Shoot. Let go when the bar hits green','Hold Space. Let go when the bar hits green',m=>m.did==='shoot'],
  ['Turbo','Hold Turbo while you run','Hold Shift while you run',m=>m.turbo>.8],
  ['Layup','Run at the hoop and tap Shoot when you are close','Run at the hoop and press Space when you are close',m=>m.did==='layup',arc?'no':''],
  ['Dunk','Hold Turbo, run at the hoop and tap Shoot','Hold Shift, run at the hoop and press Space',m=>m.did==='dunk',arc?'':'no'],
  ['Crossover','Stand still, then tap Move','Stand still, then press L',m=>m.did==='cross'],
  ['Behind the back','Run at the hoop and tap Move','Run at the hoop and press L',m=>m.did==='back'],
  ['Step back','Near the hoop, steer away from it and tap Move','Near the hoop, steer away from it and press L',m=>m.did==='step'],
  ['Pump fake','Tap Shoot quickly, then hold it to shoot','Tap Space quickly, then hold it to shoot',m=>m.did==='fake',fake?'':'no'],
  ['Three-pointer','Go behind the big curved line and shoot','Go behind the big curved line and shoot',m=>m.three]
].filter(l=>l[4]!=='no');
export class Guide{
  constructor(el,sim){this.el=el;this.l=LESSONS(sim.arc,!sim.arc&&sim.R>1);this.done=new Set;this.i=0;this.wait=0;this.act='';this.m={run:0,turbo:0};this.key='';const $=s=>el.querySelector(s);this.n=$('b');this.h=$('p');this.c=$('small');
    $('[data-g="-1"]').onclick=()=>this.move(-1);$('[data-g="1"]').onclick=()=>this.move(1);$('[data-g="0"]').onclick=()=>el.classList.toggle('shut');for(const b of el.querySelectorAll('button'))b.addEventListener('click',()=>b.blur())} // or Space would press it again
  move(d){this.i=(this.i+d+this.l.length)%this.l.length;this.wait=0;this.m.run=this.m.turbo=0}
  // Watches the player and ticks off the move on the card. Returns its name the first time it is done.
  see(sim,q,kind,dt){
    const m=this.m,act=q.act,v=hyp(q.vx,q.vz);m.did=act!==this.act?act:'';this.act=act;if(v>2.5&&!act)m.run+=dt;if(q.tb&&v>3)m.turbo+=dt;m.three=m.did==='shoot'&&sim.is3(q);
    let won='';const nx=this.i+1;if(this.wait>0&&nx<this.l.length&&!this.done.has(nx)&&this.l[nx][3](m)){this.i=nx;this.wait=0} // already on to the next move
    const l=this.l[this.i];if(this.wait>0){if((this.wait-=dt)<=0){let k=0;do this.i=(this.i+1)%this.l.length;while(this.done.has(this.i)&&++k<this.l.length);m.run=m.turbo=0}}else if(!this.done.has(this.i)&&l[3](m)){this.done.add(this.i);this.wait=1.6;won=l[0]}
    const ok=this.done.has(this.i),all=this.done.size===this.l.length&&this.wait<=0,c=this.l[this.i],key=[this.i,ok,all,kind].join();
    if(key!==this.key){this.key=key;this.n.textContent=(ok?'✓ ':'')+c[0];this.h.textContent=c[kind==='touch'?1:2];this.c.textContent=all?'You know every move!':`Move ${this.i+1} of ${this.l.length}`;this.el.classList.toggle('ok',ok)}
    return won}
}
