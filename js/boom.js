// The explosion at the hoop when a team scores in Arcade mode.
// The graphics chip moves every particle, so a blast costs one draw call and no work per particle on the processor.
// Kept safe for photosensitive players: one short flash per basket, only around the hoop, never the whole screen and never strobing.
import * as T from 'three';
import {HX,RIM} from './sim.js';
const calm=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
export const gentle=()=>calm.matches;
// Kinds: 0 spark, 1 coloured cloud, 2 confetti, 3 flash, 4 ring in the air, 5 ring on the floor, 6 glow on the floor
const VERT=`attribute vec4 a,b;attribute vec3 c;uniform float t,power,side,spin,soft;uniform vec3 c1,c2;varying vec2 q;varying vec4 col;varying float kind,fill;
void main(){q=position.xy*2.;kind=a.w;float d=b.x,life=b.y,size=b.z,seed=b.w,s=t-d,u=s/life;gl_Position=vec4(2.,2.,2.,1.);fill=0.;col=vec4(0.);
  if(s<0.||u>=1.||c.x>power)return;                       // not started, finished, or only in bigger blasts
  float cs=cos(spin),sn=sin(spin);vec3 v=vec3(a.x,a.y*cs-a.z*sn,a.y*sn+a.z*cs),o=vec3(side*${HX},${RIM},0.),tint=mix(c1,c2,step(.5,c.y));float k=.7+.3*power;
  if(kind<.5||kind>1.5&&kind<2.5){
    bool paper=kind>1.;float drag=paper?2.6:2.9,g=paper?1.5:5.;v*=k;v.x=v.x*.85-side*(paper?1.6:1.2);if(paper)v.y=abs(v.y)*.9+1.5;
    if(d>.01&&!paper)o+=vec3(-side*(1.2+2.*c.z),1.+1.1*fract(c.z*7.3),(fract(c.z*3.7)-.5)*4.); // the later pops, above the court
    float e=exp(-drag*s);vec3 p=o+v*(1.-e)/drag;p.y-=.5*g*s*s/(1.+(paper?s*1.6:0.));vec3 w=v*e;w.y-=g*s;
    if(paper)p+=vec3(sin(s*3.+seed*40.),0.,cos(s*2.6+seed*70.))*.12*s;if(p.y<.03){p.y=.03;w=vec3(.1,0.,0.);}
    vec4 m=modelViewMatrix*vec4(p,1.);
    if(paper){float r=seed*6.28+s*(2.+seed*4.),f=cos(s*(5.+seed*6.)+seed*9.);vec2 h=position.xy*vec2(1.,.62*f)*size;m.xy+=vec2(h.x*cos(r)-h.y*sin(r),h.x*sin(r)+h.y*cos(r));col=vec4(tint*(.55+.35*abs(f)),1.-smoothstep(.75,1.,u));fill=1.;}
    else{vec3 z=mat3(modelViewMatrix)*w;float l=length(z.xy);vec2 n=l>.001?z.xy/l:vec2(0.,1.);m.xy+=n*position.y*(size+min(l*.055,.85))+vec2(-n.y,n.x)*position.x*size;float f=1.-u;col=vec4(mix(tint,vec3(1.),.4*exp(-s*9.))*soft*(.62+.3*exp(-s*5.)),f*f);}
    gl_Position=projectionMatrix*m;return;}
  if(kind<1.5){float e=1.-exp(-4.5*s);vec4 m=modelViewMatrix*vec4(o+v*k*e*.42,1.);m.xy+=position.xy*size*k*(.35+e);col=vec4(tint*.85,.6*(1.-u)*(1.-u)*smoothstep(0.,.06,s));gl_Position=projectionMatrix*m;return;}
  if(kind<3.5){vec4 m=modelViewMatrix*vec4(o,1.);m.xy+=position.xy*size*k*(.6+.4*u);col=vec4(mix(c1,vec3(1.),.3)*soft*.5,(1.-u)*(1.-u));gl_Position=projectionMatrix*m;return;}
  float e=1.-(1.-u)*(1.-u)*(1.-u);
  if(kind<4.5){vec4 m=modelViewMatrix*vec4(o,1.);m.xy+=position.xy*size*k*e;col=vec4(mix(c2,vec3(1.),.15)*soft*.5,1.-u);gl_Position=projectionMatrix*m;return;}
  vec3 p=vec3(o.x-side*.6,kind<5.5?.03:.025,0.)+vec3(position.x,0.,-position.y)*size*k*(kind<5.5?e:.7+.3*e);col=vec4(kind<5.5?c1*soft*.5:c1*.5,(1.-u)*(1.-u)*(kind<5.5?1.:.7));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FRAG=`varying vec2 q;varying vec4 col;varying float kind,fill;
void main(){float r=length(q),a;if(fill>.5)a=1.;else if(kind<.5){float x=1.-abs(q.x);a=x*x*(1.-q.y*q.y);}else if(kind>3.5&&kind<5.5){float w=(r-.92)/.035;a=exp(-w*w)*step(r,1.);}else{a=max(0.,1.-r);a*=a;}
  a*=col.a;gl_FragColor=vec4(col.rgb*a,kind>.5&&kind<1.5?a*.9:a*fill);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// Dark team colours would not show up as light, so they are lifted; black gives way to the team's other colours.
const light=(t,i)=>{const h={},l=[t.c1,t.c2,t.c3].map(x=>new T.Color(x)).filter(x=>{x.getHSL(h);return h.l>.06});const x=(l[i]||l[0]||new T.Color('#ffffff')).clone();x.getHSL(h);return h.s<.12?x.setScalar(Math.max(.5,h.l*.7)):x.setHSL(h.h,Math.max(h.s,.7),Math.max(h.l,.5))};
export class Boom{
  constructor(scene,hi){const n=hi?620:330,puffs=hi?14:8,paper=hi?150:80,A=[],B=[],C=[],R=Math.random,add=(kind,v,d,life,size,min)=>{A.push(...v,kind);B.push(d,life,size,R());C.push(min,R(),0)};
    const ball=s=>{const y=R()*2-1,f=R()*Math.PI*2,h=Math.sqrt(1-y*y);return[Math.cos(f)*h*s,y*s,Math.sin(f)*h*s]};
    add(3,[0,0,0],0,.3,3.6,0);add(4,[0,0,0],.02,.5,6.4,0);add(5,[0,0,0],.05,.75,10,0);add(6,[0,0,0],0,.7,8,0);
    for(let i=0;i<puffs;i++)add(1,ball(3+R()*3),R()*.05,.6+R()*.45,1.7+R()*1.3,0);
    // A third of the sparks fly for any basket; the rest join in for threes, dunks and buzzer-beaters.
    for(let i=0;i<n;i++){const f=i/n;if(f<.72)add(0,ball(6+R()*11),0,.45+R()*.75,.05+R()*.05,f<.34?0:f<.52?1.4:1.9);else{const k=i%4;add(0,ball(3+R()*4.5),.28+k*.17,.5+R()*.4,.045+R()*.035,k<2?1.9:2.4);C[C.length-1]=[.12,.62,.35,.88][k]}}
    for(let i=0;i<paper;i++)add(2,ball(4+R()*7),R()*.08,1.9+R()*1.3,.09+R()*.07,i<paper*.3?1.4:1.9);
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);for(const[k,l,s]of[['a',A,4],['b',B,4],['c',C,3]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(l),s));g.instanceCount=B.length/4;
    // Two, so the confetti of one basket can still be falling when the next goes in.
    this.at=0;this.slots=[0,1].map(()=>{const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:{value:99},power:{value:1},side:{value:1},spin:{value:0},soft:{value:hi?2.4:1.25},c1:{value:new T.Color()},c2:{value:new T.Color()}}}));m.frustumCulled=false;m.renderOrder=3;scene.add(m);return m});this.warm=3}
  // team: from teams.js. side: 1 or -1, which hoop. power: 1 basket, 1.5 three, 2 dunk or long three, 2.5 buzzer-beater.
  fire(team,side,power){const m=this.slots[this.at^=1],u=m.material.uniforms;if(gentle())power=Math.min(power,1);u.t.value=0;u.power.value=power;u.side.value=side;u.spin.value=Math.random()*6.28;u.c1.value.copy(light(team,0));u.c2.value.copy(light(team,1));m.visible=true}
  clear(){for(const m of this.slots)m.material.uniforms.t.value=99}
  // Drawn, though empty, for the first frames, so the first basket doesn't wait for the graphics chip to get ready.
  update(dt){if(this.warm>0)this.warm--;for(const m of this.slots){const t=m.material.uniforms.t;t.value+=dt;m.visible=t.value<3.4||this.warm>0}}
}
