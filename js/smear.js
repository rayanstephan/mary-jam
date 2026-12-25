// The camera's shutter: hands, feet and the ball smear when they are fast, and the background does when the camera turns, as on television.
// Every arm, leg and body is drawn as a fat line into a small picture that holds how far that spot moved while the shutter was open
// (red and green, in screen widths and heights) and how sure that is (alpha). The last step of the picture (see `finish`) blurs along it.
import * as T from 'three';
import {boneIndex} from './characters.js';
const OPEN=1/72,MAX=.045; // how long the shutter is open, and the longest smear as a part of the screen
// from bone, to bone, radius in metres
const LIMBS=[['hips','neck',.26],['neck','head',.15],['thighL','shinL',.14],['thighR','shinR',.14],['shinL','toeL',.13],['shinR','toeR',.13],['uarmL','larmL',.09],['uarmR','larmR',.09],['larmL','fingL',.1],['larmR','fingR',.1]];
const N=11*LIMBS.length+1;
export class Smear{
  constructor(){const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const at=(n,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a.array};
    this.a=at('seg',4);this.b=at('vel',4);this.r=at('rad',2);
    this.mat=new T.ShaderMaterial({uniforms:{asp:{value:1}},depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
      vertexShader:'attribute vec4 seg,vel;attribute vec2 rad;uniform float asp;varying vec2 q;varying vec4 v;varying float l,r;void main(){vec2 a=seg.xy*vec2(asp,1.),b=seg.zw*vec2(asp,1.),d=b-a;l=max(length(d),1e-4);d/=l;r=max(rad.x,rad.y);vec2 n=vec2(-d.y,d.x);q=vec2(position.x<0.?-r:l+r,position.y*r);v=vel;vec2 p=a+d*q.x+n*q.y;gl_Position=r<=0.?vec4(2.,2.,2.,1.):vec4(p/vec2(asp,1.),0.,1.);}',
      fragmentShader:'varying vec2 q;varying vec4 v;varying float l,r;void main(){float t=clamp(q.x/l,0.,1.),d=length(q-vec2(t*l,0.))/r,a=1.-smoothstep(.55,1.,d);gl_FragColor=vec4(mix(v.xy,v.zw,t)*a,0.,a);}'});
    this.mesh=new T.Mesh(g,this.mat);this.mesh.frustumCulled=false;this.scene=new T.Scene();this.scene.add(this.mesh);this.cam=new T.Camera();this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});
    this.vp=new T.Matrix4();this.old=new T.Matrix4();this.back=new T.Matrix4();this.pos=new Float32Array(N*6);this.has=false;this.on=false;this.p=new T.Vector3()}
  size(w,h){this.rt.setSize(Math.max(4,w>>2),Math.max(4,h>>2));this.mat.uniforms.asp.value=w/h}
  // Called once for every step of the game, after everybody and the camera are in place.
  track(view,dt){if(!(dt>0)){this.on=false;return}
    const cam=view.cam,B=boneIndex(),{a,b,r,pos,p}=this,k=.5*OPEN/dt,first=!this.has;if(!this.ix)this.ix=LIMBS.map(([f,t])=>[B[f],B[t]]);
    this.old.copy(this.vp);this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const f=1/Math.tan(cam.fov*Math.PI/360);
    const cut=first||!this.eye||this.eye.distanceTo(cam.position)>30*dt+.15;(this.eye||=new T.Vector3()).copy(cam.position);this.back.copy(this.vp).invert().premultiply(cut?this.vp:this.old);this.k=k;
    let i=0;const end=(e,x,y,z,o)=>{const h=i*6+o*3,X=pos[h],Y=pos[h+1],Z=pos[h+2],jump=cut||Math.hypot(x-X,y-Y,z-Z)>30*dt+.1;pos[h]=x;pos[h+1]=y;pos[h+2]=z;p.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);const d=-p.z;p.applyMatrix4(cam.projectionMatrix);const u=p.x,v=p.y;a[i*4+o*2]=u;a[i*4+o*2+1]=v;
      let du=0,dv=0;if(!jump){p.set(X,Y,Z).applyMatrix4(this.old);du=(u-p.x)*k;dv=(v-p.y)*k;const l=Math.hypot(du,dv);if(l>MAX){du*=MAX/l;dv*=MAX/l}}b[i*4+o*2]=du;b[i*4+o*2+1]=dv;return d>.4&&d<60?f*e/d:0};
    const all=view.players.length>10?view.players.slice(0,10):view.players.slice();if(view.ref)all.push(view.ref.p);
    for(const P of all){const show=P.root.visible;LIMBS.forEach(([,,rad],j)=>{const m=P.bones[this.ix[j][0]].matrixWorld.elements,n=P.bones[this.ix[j][1]].matrixWorld.elements;r[i*2]=end(rad,m[12],m[13],m[14],0);r[i*2+1]=end(rad,n[12],n[13],n[14],1);if(!show||!r[i*2]||!r[i*2+1])r[i*2]=r[i*2+1]=0;i++})}
    {const q=view.ball.position,R=end(.14,q.x,q.y,q.z,0);end(.14,q.x,q.y,q.z,1);b[i*4+2]=b[i*4];b[i*4+3]=b[i*4+1];r[i*2]=r[i*2+1]=view.ball.visible?R:0;i++}
    this.g.instanceCount=i;for(const n of['seg','vel','rad'])this.g.attributes[n].needsUpdate=true;this.has=true;this.on=true}
  render(ren){const t=ren.getRenderTarget(),c=ren.getClearColor(new T.Color()),al=ren.getClearAlpha();ren.setClearColor(0,0);ren.setRenderTarget(this.rt);ren.clear();ren.render(this.scene,this.cam);ren.setRenderTarget(t);ren.setClearColor(c,al)}
}
// The last step of the picture: the smear, a lens that isn't perfectly sharp, a little less colour and a trace of sensor noise.
export function finish(pass){const m=pass.material,u=pass.uniforms;Object.assign(u,{tVel:{value:null},back:{value:new T.Matrix4()},amt:{value:0},px:{value:new T.Vector2()},time:{value:0},far:{value:.99}});m.uniforms=u;
  m.fragmentShader=m.fragmentShader.replace('void main() {',`uniform sampler2D tVel;uniform mat4 back;uniform float amt,time,far;uniform vec2 px;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 lens(vec2 u){vec3 c=min(texture2D(tDiffuse,u).rgb,vec3(6.));vec2 d=px*.75;vec3 s=min(texture2D(tDiffuse,u+vec2(d.x,d.y)).rgb,vec3(6.))+min(texture2D(tDiffuse,u+vec2(-d.x,d.y)).rgb,vec3(6.))+min(texture2D(tDiffuse,u+vec2(d.x,-d.y)).rgb,vec3(6.))+min(texture2D(tDiffuse,u-d).rgb,vec3(6.));return mix(c,s*.25,.45);}
void main() {`).replace('gl_FragColor = texture2D( tDiffuse, vUv );',`
vec3 col=lens(vUv);float n0=hs(gl_FragCoord.xy+fract(time)*61.);
if(amt>0.){vec4 s=texture2D(tVel,vUv);vec4 w=back*vec4(vUv*2.-1.,far,1.);vec2 bg=(vUv*2.-1.-w.xy/w.w)*amt;float bl=length(bg);if(bl>.045)bg*=.045/bl;
 vec2 v=s.xy+bg*(1.-s.a);vec2 pv=v/px;if(dot(pv,pv)>1.4){float t=0.;vec3 c=vec3(0.);for(int i=0;i<9;i++){float k=(float(i)+n0)/9.-.5;c+=min(texture2D(tDiffuse,vUv+v*k).rgb,vec3(6.));}col=c/9.;}}
gl_FragColor=vec4(col,1.);`).replace('gl_FragColor = sRGBTransferOETF( gl_FragColor );',`gl_FragColor = sRGBTransferOETF( gl_FragColor );
float lu=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));gl_FragColor.rgb=mix(vec3(lu),gl_FragColor.rgb,.9);vec2 e=vUv-.5;gl_FragColor.rgb*=1.-.22*dot(e,e);gl_FragColor.rgb+=(n0-.5)*.026*(1.-.5*lu);`);m.needsUpdate=true}
