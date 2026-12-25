// Moving like real people. Running, cutting, stopping, dribbling and defending are not looped animations: a few times a
// second each player looks through a library of motion-capture clips (assets/motion.json, made by motiondb.py) for the
// moment that best continues what their body is doing now and where the game is about to take them.
const DT=1/30,FUT=[6,12,18],NF=28;
let M=null; // {n,w,A,bones,clips,feat[2],cost arrays}
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// Weights: feet positions, feet velocities, body velocity, where the body will be, which way it will face.
const W=[1.3,1,1.3,1.3,1,1.3, .16,.16,.16,.16, .6,.6];for(const k of[.9,.75,.6])W.push(k,k);for(const k of[.55,.55,.5])W.push(k,k);while(W.length<NF)W.push(0);
const qmul=(o,a,ax,ay,az,aw,bx,by,bz,bw)=>{o[a]=aw*bx+ax*bw+ay*bz-az*by;o[a+1]=aw*by-ax*bz+ay*bw+az*bx;o[a+2]=aw*bz+ax*by-ay*bx+az*bw;o[a+3]=aw*bw-ax*bx-ay*by-az*bz};
const rot=(q,i,v)=>{const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return[v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]};
export function init(meta,buf,bones,rest){
  const A=new Int16Array(buf),n=meta.n,w=meta.w,K=meta.bones,NB=bones.length,idx={};bones.forEach((b,i)=>idx[b[0]]=i);
  M={n,w,A,K,NB,clips:meta.clips,idx,mir:bones.map(b=>idx[b[0].replace(/[LR]$/,s=>s==='L'?'R':'L')]??idx[b[0]]),of:new Uint16Array(n),kind:new Uint8Array(n),left:new Uint16Array(n),hand:new Int8Array(n),slot:K.reduce((o,b,i)=>(o[b]=i,o),{})};
  M.clips.forEach(([,k,s,l],c)=>{for(let i=0;i<l;i++){M.of[s+i]=c;M.kind[s+i]='fbds'.indexOf(k);M.left[s+i]=l-1-i}});
  // features, worked out once for every frame, plain and mirrored
  const P=rest.map(r=>r.slice()),T=NB*4,o=new Float32Array(T+3),feet=new Float32Array(n*6),hands=new Float32Array(n*2);
  const chain=(tip,leaf)=>{const l=[];for(let b=tip;b>=0;b=bones[b][1])l.unshift(b);let p=[o[T],o[T+1],o[T+2]],q=[o[0],o[1],o[2],o[3]];for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=rot(q,0,[P[b][0]-P[a][0],P[b][1]-P[a][1],P[b][2]-P[a][2]]);p=[p[0]+d[0],p[1]+d[1],p[2]+d[2]];const r=[0,0,0,0];qmul(r,0,q[0],q[1],q[2],q[3],o[b*4],o[b*4+1],o[b*4+2],o[b*4+3]);q=r}return p};
  for(let f=0;f<n;f++){pose(f,0,o);const a=chain(idx.toeL),b=chain(idx.toeR);feet.set(a,f*6);feet.set(b,f*6+3);hands[f*2]=chain(idx.handL)[1];hands[f*2+1]=chain(idx.handR)[1]}
  // A few of the running clips have jumps over hurdles in them. Nobody hurdles in basketball: those moments are never picked, and a clip is left before it gets there.
  for(const[,k,s,l]of M.clips){if(k==='s')continue;for(let i=0;i<l;i++){if(Math.min(feet[(s+i)*6+1],feet[(s+i)*6+4])<.27)continue;for(let j=Math.max(0,i-9);j<Math.min(l,i+10);j++)M.kind[s+j]=3;for(let j=i-9;j>=0&&M.kind[s+j]!==3;j--)M.left[s+j]=Math.min(M.left[s+j],i-9-j)}}
  M.X=[new Float32Array(n*NF),new Float32Array(n*NF)];const X=M.X[0];
  for(const[,k,s,l]of M.clips)for(let i=0;i<l;i++){const f=s+i,g=f*NF,j=Math.min(i,l-2)+s,rt=root(j);
    for(let e=0;e<6;e++)X[g+e]=feet[f*6+e];
    for(let e=0;e<2;e++){const a=j*6+e*3,b=a+6,c=Math.cos(rt[2]),t=Math.sin(rt[2]),nx=feet[b]*c+feet[b+2]*t+rt[0],nz=-feet[b]*t+feet[b+2]*c+rt[1];X[g+6+e*2]=(nx-feet[a])/DT;X[g+7+e*2]=(nz-feet[a+2])/DT}
    X[g+10]=rt[0]/DT;X[g+11]=rt[1]/DT;
    let x=0,z=0,th=0,m=0;for(let u=0;u<18;u++){const r=root(Math.min(s+l-2,f+u)),c=Math.cos(th),t=Math.sin(th);x+=r[0]*c+r[1]*t;z+=-r[0]*t+r[1]*c;if(i+u<l-1)th+=r[2];if(u+1===FUT[m]){X[g+12+m*2]=x;X[g+13+m*2]=z;X[g+18+m*2]=Math.sin(th);X[g+19+m*2]=Math.cos(th);m++}}
    if(k==='b'){let v=[0,0];for(let e=0;e<2;e++){let a=0,b=0,c=0;for(let u=Math.max(s,f-12);u<=Math.min(s+l-1,f+12);u++){const y=hands[u*2+e];a+=y;b+=y*y;c++}v[e]=b/c-(a/c)**2}M.hand[f]=v[1]>v[0]?1:-1}}
  const Y=M.X[1];for(let f=0;f<n;f++){const g=f*NF;for(let e=0;e<3;e++){Y[g+e]=X[g+3+e]*(e?1:-1);Y[g+3+e]=X[g+e]*(e?1:-1)}Y[g+6]=-X[g+8];Y[g+7]=X[g+9];Y[g+8]=-X[g+6];Y[g+9]=X[g+7];for(let e=10;e<24;e+=2){Y[g+e]=-X[g+e];Y[g+e+1]=X[g+e+1]}}
  // the same numbers with their weights, future first, so a search can give up on a frame early
  M.Z=M.X.map(X=>{const Z=new Float32Array(n*24);for(let f=0;f<n;f++)for(let e=0;e<24;e++){const j=(e+12)%24;Z[f*24+e]=X[f*NF+j]*W[j]}return Z});
  // the spins: how far round the body is at each frame, to line the clip up with the game's spin
  M.spins=M.clips.filter(c=>c[1]==='s').map(([,,s,l])=>{const t=[0];for(let i=0;i<l-1;i++)t.push(t[i]+root(s+i)[2]);const all=t[l-1],a=t.findIndex(v=>v/all>.06),b=t.findIndex(v=>v/all>.94);return{s,a,b,t,all}});return M}
const root=f=>{const a=(f+1)*M.w-4;return[M.A[a]*1e-4,M.A[a+1]*1e-4,M.A[a+2]*1e-4]};
// One captured pose, written as bone rotations and then the hips' place. mir=1 gives its mirror image.
function pose(f,mir,o){const{A,K,NB,w}=M,s=f*w;for(let i=0;i<NB*4;i++)o[i]=(i&3)===3?1:0;
  for(let i=0;i<K.length;i++){const a=s+i*3,x=A[a]/32767,y=A[a+1]/32767,z=A[a+2]/32767,b=(mir?M.mir[K[i]]:K[i])*4,m=mir?-1:1;o[b]=x;o[b+1]=y*m;o[b+2]=z*m;o[b+3]=Math.sqrt(Math.max(0,1-x*x-y*y-z*z))}
  const h=s+K.length*3;o[NB*4]=A[h]*1e-4*(mir?-1:1);o[NB*4+1]=A[h+1]*1e-4;o[NB*4+2]=A[h+2]*1e-4}
const contact=(f,mir)=>{const c=M.A[(f+1)*M.w-1];return mir?(c&1)<<1|c>>1:c};
let p0,p1,seed=0;const Qy=new Float32Array(NF),Qw=new Float32Array(24);
export class Mover{
  constructor(){p0||=new Float32Array(M.NB*4+3);p1||=new Float32Array(M.NB*4+3);this.f=M.clips.find(c=>c[0]==='15_12')[2];this.m=0;this.wait=(seed++%5)*.03;this.fresh=true;this.jumped=true;this.mode='';this.ax=this.az=this.yr=0;this.vx=this.vz=0;this.pf=null;this.lead=[0,0,0,0,0,0]}
  // The game's own motion, turned into the player's directions and the clips' size. S is how big this player is next to the clips.
  sense(vx,vz,face,S,dt){
    const k=1-Math.exp(-dt*16);if(dt>0){this.ax+=((vx-this.vx)/dt-this.ax)*k;this.az+=((vz-this.vz)/dt-this.az)*k;if(this.pf!==null){let d=(face-this.pf)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;this.yr+=(clamp(d/dt,-9,9)-this.yr)*k}}
    this.vx=vx;this.vz=vz;this.pf=face;const s=Math.sin(face),c=Math.cos(face),loc=(x,z)=>[(x*c-z*s)/S,(x*s+z*c)/S],q=Qy,al=hyp(this.ax,this.az),ka=al>22?22/al:1,v=loc(vx,vz),a=loc(this.ax*ka,this.az*ka);q[10]=v[0];q[11]=v[1];const T=.16,run=hyp(vx,vz);
    for(let i=0;i<3;i++){const t=FUT[i]*DT,e=T*(1-Math.exp(-t/T));q[12+i*2]=v[0]*t+a[0]*T*(t-e);q[13+i*2]=v[1]*t+a[1]*T*(t-e);
      let th=clamp(this.yr*.22*(1-Math.exp(-t/.22)),-1.6,1.6);const fx=v[0]+a[0]*e,fz=v[1]+a[1]*e;if(!this.square&&run>1.2&&hyp(fx,fz)>1)th=clamp(Math.atan2(fx,fz),-1.6,1.6);q[18+i*2]=Math.sin(th);q[19+i*2]=Math.cos(th)}}
  search(mode,hand){
    const q=Qy,X=M.X,cur=this.f|0,g=cur*NF,n=M.n;for(let e=0;e<10;e++)q[e]=this.fresh?0:X[this.m][g+e];
    const pen=mode==='b'?[3.4,0,2.5,99]:mode==='d'?[2.6,3,0,99]:[0,1.6,2.2,99],sp=hyp(q[10],q[11]);if(mode==='b'&&sp>5.2)pen[0]=.5;if(mode==='d'){const fw=q[11]/(sp+.01);if(sp>3.3)pen[0]=0;else if(sp>.9&&fw>.7)pen[0]=sp>1.6?.3:.9} // a defender going forwards walks or runs like anyone else
    const here=M.of[cur],{Z:ZZ,of,left,kind,hand:hd}=M;for(let e=0;e<24;e++){const j=(e+12)%24;Qw[e]=q[j]*W[j]}if(this.fresh){Qw[12]=q[10]*W[10];Qw[13]=q[11]*W[11]}
    let best=1e9,bf=cur,bm=this.m;const look=(m,from,to,by)=>{const Z=ZZ[m],pose=this.fresh?0:12;for(let f=from;f<to;f+=by){if(left[f]<7)continue;const kd=kind[f];let c=pen[kd];if(kd===1&&mode==='b'&&hd[f]*(m?-1:1)!==hand)c+=.7;if(c>=best||m===this.m&&of[f]===here&&Math.abs(f-cur)<20&&!this.fresh)continue;const a=f*24;
        for(let e=0;e<12;e+=2){const x=Z[a+e]-Qw[e],y=Z[a+e+1]-Qw[e+1];c+=x*x+y*y}if(c>=best)continue;
        if(pose)for(let e=12;e<24;e++){const x=Z[a+e]-Qw[e];c+=x*x}else for(let e=22;e<24;e++){const x=Z[a+e]-Qw[e-10];c+=x*x}
        if(c<best){best=c;bf=f;bm=m}}};
    look(0,0,n,4);look(1,2,n,4);const c0=bf,m0=bm;look(m0,Math.max(0,c0-3),Math.min(n,c0+4),1);
    // what staying in the present clip would cost
    let stay=1e9;if(!this.fresh&&M.left[cur]>3&&M.kind[cur]!==3){stay=pen[M.kind[cur]]+(M.kind[cur]===1&&mode==='b'&&M.hand[cur]*(this.m?-1:1)!==hand?.7:0);const a=cur*NF,Z=X[this.m];for(let e=10;e<24;e++){const d=(Z[a+e]-q[e])*W[e];stay+=d*d}}
    this.cost=Math.min(best,stay);this.fresh=false;if(best<stay*.72-.25){this.f=bf;this.m=bm;this.jumped=true}}
  // Moves on by dt and writes the pose. mode: f without the ball, b dribbling, d defending. Sets .jumped when the clip changed.
  step(mode,hand,dt,o){
    this.wait-=dt;const f0=this.f|0;if(mode!==this.mode||this.fresh||this.wait<=0||M.left[f0]<2){this.mode=mode;this.wait=.13;this.search(mode,hand)}
    const f=this.f|0,X=M.X[this.m],cs=hyp(X[f*NF+10],X[f*NF+11]),v=hyp(Qy[10],Qy[11]);this.rate=cs>.8&&v>.5?clamp(v/cs,.8,1.28):1; // never played so fast or slow that it looks like a film run at the wrong speed
    this.read(o);const nx=this.f+dt/DT*this.rate,end=(this.f|0)+M.left[this.f|0];this.f=Math.min(nx,end)}
  read(o){const f=this.f|0,k=this.f-f,g=M.left[f]?f+1:f;pose(f,this.m,o);if(k>0&&g!==f){pose(g,this.m,p1);const T=M.NB*4;for(let j=0;j<T;j+=4){const s=o[j]*p1[j]+o[j+1]*p1[j+1]+o[j+2]*p1[j+2]+o[j+3]*p1[j+3]<0?-k:k;let l=0;for(let e=0;e<4;e++){o[j+e]=o[j+e]*(1-k)+p1[j+e]*s;l+=o[j+e]**2}l=1/Math.sqrt(l);for(let e=0;e<4;e++)o[j+e]*=l}for(let e=0;e<3;e++)o[T+e]+=(p1[T+e]-o[T+e])*k}
    this.down=contact(f,this.m)}
  // A spin move, s from 0 to 1, turning left (dir 1) or right (-1). Returns how far round the body is.
  spin(s,dir,o,pick=0){const p=M.spins[pick%M.spins.length],mir=Math.sign(p.all)!==dir?1:0,x=p.a+(p.b-p.a)*clamp(s,0,1),i=x|0,k=x-i,t=p.t[i]+(p.t[Math.min(i+1,p.t.length-1)]-p.t[i])*k;this.f=p.s+x;this.m=mir;this.read(o);this.fresh=false;this.wait=0;return dir*2*Math.PI*clamp((t-p.t[p.a])/(p.t[p.b]-p.t[p.a]),0,1)}
}
