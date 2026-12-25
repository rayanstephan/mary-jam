# people.py: poses 28 made-up spectators (MakeHuman, CC0) and writes their meshes for render.mjs
import numpy as np,json,os,random
SRC=open('/mnt/project-files/mary-jam-tools/bake.py').read().split("suit=Cloth(")[0]
MH=os.environ.get('MH','/home/user/makehumancommunity/makehuman/makehuman/data');IT=os.environ.get('IT','/home/user/simgine/simgine/characters/visuals/make_human/items')
SRC=SRC.replace('/home/claude/mh/makehuman/data',MH).replace('/home/claude/dl/simgine/characters/visuals/make_human/items',IT);exec(SRC)
OUT='/tmp/c/m';os.makedirs(OUT,exist_ok=True)
def delv(d):
    n=d.split('/')[-1];o=set();on=0
    for l in open(f'{d}/{n}.mhclo',errors='ignore'):
        t=l.split()
        if not t: continue
        if t[0]=='delete_verts': on=1;continue
        if on:
            if not t[0].isdigit(): break
            i=0
            while i<len(t):
                a=int(t[i])
                if i+2<len(t) and t[i+1]=='-': o.update(range(a,int(t[i+2])+1));i+=3
                else: o.add(a);i+=1
    return o
_c={}
def cloth(p):
    if p not in _c: _c[p]=Cloth(f'{IT}/{p}' if not p.startswith('eyes') else f'{MH}/{p}')
    return _c[p]
def align(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
def eul(x,y=0,z=0):
    x,y,z=np.radians([x,y,z]);cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
H0={b[0]:b[2] for b in BONES};PAR={b[0]:b[1] for b in BONES}
CH={}
for s in'LR': CH.update({'uarm'+s:'larm'+s,'larm'+s:'hand'+s,'hand'+s:'fing'+s,'thigh'+s:'shin'+s,'shin'+s:'foot'+s})
def pose(v,ds,eu):
    # ds: bone -> direction it should point; eu: bone -> turn relative to its parent
    h={b:J(v,H0[b]) for b in H0};R={};P={}
    for b,p,_ in BONES:
        Rp=R[p] if p else np.eye(3);P[b]=P[p]+Rp@(h[b]-h[p]) if p else h[b]
        if b in ds:
            d=np.array(ds[b],float);r=h[CH[b]]-h[b];cur=Rp@r;R[b]=align(cur,d)@Rp
        else: R[b]=Rp@eul(*eu.get(b,(0,0,0)))
    A=np.stack([R[b[0]] for b in BONES]);T=np.stack([P[b[0]]-R[b[0]]@h[b[0]] for b in BONES]);return A,T
def skin(v,w,A,T): return np.einsum('nb,bij,nj->ni',w,A,v)+w@T
rnd=random.Random(4);U=rnd.uniform
def sit_arms(k):
    e={};d={}
    lean=0
    for s,g in(('L',1),('R',-1)):
        if k=='lap': d['uarm'+s]=(g*.32,-1,.22);d['larm'+s]=(-g*.32,-.42,.9);d['hand'+s]=(-g*.6,-.35,.6)
        if k=='knees': d['uarm'+s]=(g*.28,-.9,.55);d['larm'+s]=(-g*.05,-.45,.95);d['hand'+s]=(-g*.1,-.75,.6);lean=14
        if k=='cross': d['uarm'+s]=(g*.35,-1,.42);d['larm'+s]=(-g*1,.12 if g>0 else -.02,.38 if g>0 else .5);d['hand'+s]=(-g*1,.1,.05)
        if k=='chin' : 
            if g>0: d['uarmL']=(.05,-.8,.72);d['larmL']=(-.42,.85,.22);d['handL']=(-.3,.9,-.1)
            else: d['uarmR']=(-.15,-.9,.55);d['larmR']=(.75,-.25,.7);d['handR']=(.9,0,.3)
            lean=13
        if k=='clap': d['uarm'+s]=(g*.22,-.85,.5);d['larm'+s]=(-g*.62,.5,.75);d['hand'+s]=(-g*.22,.8,.6)
        if k=='phone':
            d['uarm'+s]=(g*.35,-.8,.62);d['larm'+s]=(-g*.42,.75,.62);d['hand'+s]=(-g*.3,.9,.2)
        if k=='drink':
            if g>0: d['uarmL']=(.4,-.9,.35);d['larmL']=(-.1,.35,.95);d['handL']=(-.2,.3,.95)
            else: d['uarmR']=(-.32,-1,.22);d['larmR']=(.32,-.42,.9);d['handR']=(.6,-.35,.6)
        # one hand talks, the other rests; turned to the person beside them
        if k=='talk':
            if g>0: d['uarmL']=(.45,-.8,.5);d['larmL']=(.1,.55,.8);d['handL']=(.35,.6,.6)
            else: d['uarmR']=(-.3,-1,.2);d['larmR']=(.35,-.4,.9);d['handR']=(.6,-.35,.6)
        # hands on the thighs, arms loose
        if k=='thighs': d['uarm'+s]=(g*.42,-1,.12);d['larm'+s]=(g*.02,-.5,.95);d['hand'+s]=(-g*.05,-.3,.95);lean=-9
        # an arm along the next seat
        if k=='spread':
            if g>0: d['uarmL']=(1,-.18,-.12);d['larmL']=(.95,-.2,.25);d['handL']=(.7,-.6,.3)
            else: d['uarmR']=(-.35,-1,.15);d['larmR']=(.2,-.5,.9);d['handR']=(.2,-.3,.9)
            lean=-10
        if k=='point':
            if g>0: d['uarmL']=(.3,-.05,1);d['larmL']=(.12,.18,1);d['handL']=(0,.1,1)
            else: d['uarmR']=(-.3,-1,.25);d['larmR']=(.2,-.5,.9);d['handR']=(.3,-.4,.9)
        # leaning right forward, forearms on the knees
        if k=='elbows': d['uarm'+s]=(g*.22,-.75,.8);d['larm'+s]=(-g*.28,-.35,.95);d['hand'+s]=(-g*.3,-.8,.5);lean=30
        if k=='face':
            if g>0: d['uarmL']=(.25,-.95,.45);d['larmL']=(-.12,.98,.3);d['handL']=(-.3,.9,.1)
            else: d['uarmR']=(-.1,-.95,.4);d['larmR']=(.95,-.1,.5);d['handR']=(1,.1,.1)
    return d,lean
def sitp(k):
    d,l=sit_arms(k);sp=U(.10,.24);tw=U(-14,14)
    for s,g in(('L',1),('R',-1)): d['thigh'+s]=(g*sp*U(.7,1.6),-.06,1);d['shin'+s]=(g*U(-.12,.12),-1,U(-.35,.3));
    l+=U(-6,5);e={'spine':(l*.5+4,0,0),'spine1':(l*.35,tw*.3,0),'chest':(l*.25,tw*.3,U(-3,3)),'neck':(-l*.45+U(-2,6),tw*.5,0),'head':(-l*.35+U(-3,8),tw+U(-14,14),U(-5,5))};return d,e
def standp(k):
    d={};e={'spine':(U(-5,3),0,U(-4,4)),'chest':(-5,U(-12,12),U(-4,4)),'neck':(-3,0,0),'head':(U(-8,2),U(-16,16),U(-6,6))};q=U(.05,.13)
    for s,g in(('L',1),('R',-1)):
        d['thigh'+s]=(g*q,-1,.04);d['shin'+s]=(g*q*.7,-1,-.05)
        if k=='up': d['uarm'+s]=(g*U(.4,.75),.9,U(.05,.3));d['larm'+s]=(g*U(-.1,.3),1,U(0,.25));d['hand'+s]=(g*.1,1,.1)
        if k=='pump':
            if (g>0): d['uarmL']=(.5,.75,.25);d['larmL']=(-.15,1,.1);d['handL']=(-.1,1,.2)
            else: d['uarmR']=(-.4,-.75,.5);d['larmR']=(.25,.75,.6);d['handR']=(.2,.9,.3)
        if k=='clap': d['uarm'+s]=(g*.3,-.4,.75);d['larm'+s]=(-g*.68,.75,.42);d['hand'+s]=(-g*.12,1,.2)
        if k=='claphi': d['uarm'+s]=(g*.42,.6,.55);d['larm'+s]=(-g*.75,.75,.15);d['hand'+s]=(-g*.15,1,0)
        if k=='arms': d['uarm'+s]=(g*.85,-.1,.4);d['larm'+s]=(g*.22,.95,.25);d['hand'+s]=(g*.2,1,.2)
    return d,e
SITA=['thighs','elbows','cross','face','lap','drink','spread','phone','chin','thighs','cross','elbows','talk'];SITB=['talk','clap','phone','thighs','point','drink','clap','face','spread','lap','elbows'];STA=['up','pump','arms','up','claphi'];STB=['clap','claphi','clap']
MC=['male_casualsuit04','male_casualsuit06','male_casualsuit02','male_casualsuit03','male_casualsuit01','male_casualsuit04','male_casualsuit05','male_casualsuit02','male_elegantsuit01','male_casualsuit06','male_casualsuit04','male_casualsuit02','male_casualsuit01','male_casualsuit06']
FC=['female_casualsuit01','female_casualsuit01','female_casualsuit02','female_elegantsuit01','female_casualsuit01','female_casualsuit01','female_casualsuit01']*2
MHR=['short01','short04','short02','afro01','short03',None,'short01','short02','short04','short03',None,'short04','short02','afro01'];FHR=['long01','ponytail01','bob01','afro01','braid01','bob02','long01']*2
RACE=[('caucasian',1),('african',1),('asian',1),('caucasian',1),('african',.75)]
UVB=BT;meta=[]
def tri(F):
    t=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);return t[(t[:,0,0]!=t[:,2,0])&(t[:,1,0]!=t[:,2,0])]
def pack(name,v4,F,uv,**kw):
    # one vertex per (corner,uv) pair, with smooth normals; v4 = four poses
    t=tri(F).reshape(-1,2);k,ix=np.unique(t,axis=0,return_inverse=True);P=[]
    for v in v4: n=normals(v,F[:,:,0]);P.append(np.concatenate([v[k[:,0]],n[k[:,0]]],1))
    a=np.concatenate([x.ravel() for x in P]+[uv[k[:,1]].ravel()]).astype('f4');return dict(n=len(k),i=len(t),**kw),a.tobytes()+ix.ravel().astype('u4').tobytes()
for n in range(28):
    fem=n%2==1;j=n//2;race,rw=RACE[(j+fem*2)%5];ages=[{'young':1},{'young':.6,'old':.4},{'young':1},{'old':.9,'young':.1},{'child':.45,'young':.55},{'young':.8,'old':.2},{'child':.75,'young':.25}]
    age=ages[(j*3+n)%7];wt=rnd.choice([{'average':1},{'average':.5,'max':.5},{'average':.7,'min':.3},{'average':.25,'max':.75}])
    r={race:rw};
    if rw<1:r['caucasian']=1-rw
    mix=body('female' if fem else 'male',r,age,{'average':1},wt,U(-.3,.4),.5)
    ex=lambda o,s:{f'expression/units/caucasian/mouth-corner-puller':s,f'expression/units/caucasian/mouth-open':o,**({'nose/nose-scale-horiz-incr':.3} if n%3==0 else {'chin/chin-width-incr':.3})}
    if fem: mix[f'breast/female-young-averagemuscle-averageweight-maxcup-averagefirmness']=.25*age.get('young',0) if os.path.exists(f'{MH}/targets/breast/female-young-averagemuscle-averageweight-maxcup-averagefirmness.target') else 0
    CS=.9;vs=[hands(morph(mix,ex(o,s))) for o,s in((0,.25),(.15,.7),(.75,.8),(.5,.9))]
    kinds=[SITA[(j*3+n)%13],SITB[(j*4+n)%11],STA[(j*2+n)%5],STB[(n+j)%3]];ps=[sitp(kinds[0]),sitp(kinds[1]),standp(kinds[2]),standp(kinds[3])]
    suit=(FC if fem else MC)[j];hair=(FHR if fem else MHR)[j];shoe=rnd.choice(['shoes01','shoes05','shoes06'] if not fem else ['shoes05','shoes06','shoes02'])
    if suit in('male_casualsuit01','male_elegantsuit01'): shoe=None
    items=[('clothes/'+suit,'suit'),('eyes/low-poly','eye')]+([('clothes/'+shoe,'shoe')] if shoe else [])+([('hair/'+hair,'hair')] if hair else [])
    hide=set();[hide.update(delv(f'{IT}/{p}')) for p,k in items if k in('suit','shoe')]
    AT=[pose(v,*q) for v,q in zip(vs,ps)];parts=[];blob=b'';bod=[skin(v,W,*a) for v,a in zip(vs,AT)]
    F=BF[BG=='body'];hv=np.zeros(len(BV),bool);hv[list(hide)]=1;F=F[~hv[F[:,:,0]].all(1)]
    # not everyone faces the same way: watching a corner, or turned to a neighbour
    for q in range(4):
        w=U(-34,34) if kinds[q]!='talk' else rnd.choice([-1,1])*U(30,48);w*=.45 if q>1 else 1;RY=eul(0,w);bod[q]=bod[q]@RY.T;AT[q]=(np.einsum('ij,bjk->bik',RY,AT[q][0]),AT[q][1]@RY.T)
    # ground: the lowest point of the feet at zero; hips stay centred front to back
    off=[];used=np.unique(BF[BG=='body'][:,:,0])
    for k,b in enumerate(bod): hp=b[JO[SK['bones']['root']['head']]].mean(0);off.append(np.array([hp[0],b[used][:,1].min()-.12,hp[2]]))
    m,b=pack('skin',[x-o for x,o in zip(bod,off)],F,BT,k='skin');parts.append(m);blob+=b
    for p,k in items:
        c=cloth(p);v4=[skin(c.fit(v),c.W if k!='hair' else np.eye(len(BONES))[np.full(len(c.V),BI['head'])]*.999+c.W*.001,*a)-o for v,a,o in zip(vs,AT,off)]
        m,b=pack(k,v4,c.F,c.T,k=k,p=p);parts.append(m);blob+=b
    tone={'caucasian':'C','asian':'S' if not fem else 'C','african':'A'}[race];light=U(.86,1.1) if race!='african' else U(.8,1.35)
    if race=='asian': light=U(.92,1.02)
    hc=rnd.choice(['#1a1310','#241812','#3a2517','#6b4526','#a87b45','#120e0d']) if race=='caucasian' else rnd.choice(['#120e0d','#1a1310'])
    if age.get('old',0)>.5: hc='#9a9690'
    hgt=[float((x-o)[used][:,1].max()) for x,o in zip(bod,off)]
    meta.append(dict(n=n,skin=('f' if fem else 'm')+tone,light=light,hair=hc,parts=parts,kinds=kinds,suit=suit,h=hgt));open(f'{OUT}/{n}.bin','wb').write(blob);print(n,suit,hair,race,kinds,[round(x,1) for x in hgt],flush=True)
json.dump(meta,open(OUT+'/meta.json','w'))
