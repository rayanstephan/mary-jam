# atlas.py OUTDIR: packs the pictures into crowd.webp (colour) and crowdm.webp (red: dyeable shirt, green: cut-out)
import sys,numpy as np
from PIL import Image,ImageFilter
CW,CH=146,256;C=Image.new('RGB',(2048,2048));M=Image.new('RGB',(2048,2048))
for n in range(28):
    i=Image.open(f'p/{n}.png');m=Image.open(f'p/{n}m.png').convert('RGB')
    pm=i.convert('RGBa').resize((CW*4,CH),Image.BOX);a=np.asarray(pm)[...,3];r=Image.fromarray(np.asarray(pm)[...,:3]);m=m.resize((CW*4,CH),Image.BOX)
    # spread colour outwards so the edges never go dark
    acc=np.asarray(r).astype('f4');w=(a/255).astype('f4');out=np.where(w[...,None]>.02,acc/np.maximum(w,.02)[...,None],0);have=w>.35
    cur=np.where(have[...,None],out,0);ok=have.astype('f4')
    for _ in range(7):
        bl=np.asarray(Image.fromarray(np.uint8(np.clip(cur,0,255))).filter(ImageFilter.BoxBlur(3))).astype('f4');bw=np.asarray(Image.fromarray(np.uint8(ok*255)).filter(ImageFilter.BoxBlur(3))).astype('f4')/255
        new=(ok<.5)&(bw>.01);cur[new]=np.clip(bl[new]/bw[new][:,None],0,255);ok[new]=1
    fill=np.median(cur[have],0);cur[ok<.5]=fill
    x=(n%7)*2*CW;y=(n//7)*2*CH
    # layout: two poses side by side, sitting above, standing below
    c=Image.fromarray(np.uint8(np.clip(cur,0,255)))
    for k in range(4):
        b=(k*CW,0,(k+1)*CW,CH);C.paste(c.crop(b),(x+k%2*CW,y+k//2*CH));M.paste(m.crop(b),(x+k%2*CW,y+k//2*CH))
C.save(sys.argv[1]+'/crowd.webp',quality=78,method=6);M.save(sys.argv[1]+'/crowdm.webp',quality=55,method=6)
