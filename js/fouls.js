// Fouls in Realistic: on a shot, reaching in, blocking and charging. Free throws, team fouls and fouling out follow.
// `pace` keeps them about as common as in a real game (a little under one a minute): they get likelier the longer there has been none.
const hyp=Math.hypot,rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const FOUL=['Shooting foul','Reaching foul','Blocking foul','Offensive foul'];
const RATE={shot:[1,.45,1,.9],loose:[1,.15,.3,.3]}; // by this.R: Arcade, Easy, Medium, Hard
export const fouls={
  // The game is far shorter than a real one, so the limits shrink with it: 3 fouls in the shortest game, 5 in the longest.
  foulSetup(){this.limit=clamp(2+Math.round(this.cfg.quarter/60),3,6);this.tf=[0,0]},
  // Every defensive foul stops play for free throws, so they are kept few, most of all on Easy. Computer players foul a bit more
  // on Medium and Hard. `loose` is for fouls away from a shot (reaching and blocking).
  rough(q){return q.user?1:RATE.shot[this.R]},loose(q){return q.user?1:RATE.loose[this.R]},
  pace(){return clamp(this.quiet/42,.12,2)},
  called(by,on,kind){ // writes it down; returns the extra free throws owed
    by.pf++;if(kind!==3)this.tf[by.team]++;this.quiet=0;this.emit('foul',on.id,by.id,kind);if(by.pf<this.limit)return 0;
    // Fouled out: someone from the bench comes on. A person always stays in, and with nobody left on the bench so does the
    // player, but each further foul then gives the other team one more free throw, as in the real rules.
    const bench=this.cfg.teams[by.team].bench||[];if(!by.user&&!by.star&&this.n>1&&this.used[by.team]<bench.length){if(by.pf===this.limit)this.emit('foulout',by.id);by.off=true;return 0}
    if(by.pf===this.limit){this.emit('foulout',by.id,1);return 0}return this.R>1?1:0},
  substitute(){for(const q of this.p)if(q.off){const l=this.cfg.teams[q.team].bench,i=this.used[q.team]++,n=l[i];Object.assign(q,{off:false,name:n.name,num:n.num,h:n.h,s:n.s,pf:0,sk:i+1,hot:0,fire:false});this.emit('sub',q.id)}},
  // A foul away from a shot. A defender's foul always gives two free throws, straight away: there is no team-foul count to
  // reach first, which made free throws seem to come at the end of a quarter instead of after a foul. An offensive foul gives up the ball.
  common(by,on,kind){
    if(this.arc||this.foul||this.ph!=='play')return false;const b=this.b,extra=this.called(by,on,kind),keep=kind===3?0:Math.max(this.sc,14);on.act='stun';on.t=0;b.x=on.x;b.z=on.z;b.vx=b.vz=0;
    const n=(kind!==3?2:0)+extra;if(n){this.foul={on:on.id,by:by.id,n,t:this.tick};b.st='dead';this.award(n);return true}
    this.dead(on.team);this.keep=keep;return true},
  // Did reaching for the ball catch the dribbler instead? Mostly from the side away from the ball, or from behind.
  reachFoul(q,h,reach){const p=(q.user?.09*[1,.6,1,1.2][this.R]:.15)*clamp(1.5-reach,.25,1.2)*this.pace()*this.loose(q);return !this.arc&&rnd()<p&&this.common(q,h,1)},
  // Dribbler and defender run into each other. A defender who got there first and stood still has taken a charge.
  contact(h,o,close){
    if(this.arc||!this.R||h.act&&h.act!=='layup'&&!(h.act in{cross:1,back:1,step:1,spin:1})||o.act)return false;const l=hyp(h.vx,h.vz)||1,front=(h.vx*(o.x-h.x)+h.vz*(o.z-h.z))/(l*(hyp(o.x-h.x,o.z-h.z)||1));if(front<.55||close<2.6)return false;
    const set=(o.still||0)>.3;if(set?h.user&&this.R<2:false)return false;const p=(set?.36:.09)*this.pace()*(set?(h.user?(this.R>2?1:.5):1):(o.user?[1,.35,.7,1][this.R]:this.loose(o)));if(rnd()>=p)return false;
    if(set){o.act='fall';o.t=0;o.vx=h.vx*.5;o.vz=h.vz*.5;return this.common(h,o,3)}return h.act==='layup'?false:this.common(o,h,2)}
};
