"""Makes logos/*.webp from the team logos in Wikipedia's team articles: python3 tools/logos.py CACHE_FOLDER
CACHE_FOLDER holds one large transparent PNG per team, named by team id (GSW.png). Needs Pillow and numpy."""
import pathlib,sys
import numpy as np
from PIL import Image,ImageFilter
SIZE=512  # longest side: the centre circle on the best floor is about 450 pixels wide
# These have dark or team-coloured outer edges, so they get a thin white edge to stay readable on dark and team colours.
EDGE='BKN BOS CHI CLE GSW HOU MEM MIA MIL NOP OKC ORL PHX POR SAS UTA ADE CNS PER SEM SYD'.split()
src,out=pathlib.Path(sys.argv[1]),pathlib.Path(__file__).resolve().parent.parent/'logos'
def make(f):
    im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>8)).getbbox())
    pad=round(max(im.size)*.016) if f.stem in EDGE else 0
    k=(SIZE*2-2*pad*2)/max(im.size)  # work at double size, shrink once at the end
    # premultiplied, so no dark or light fringe appears at the transparent edge
    a=im.convert('RGBa').resize([max(1,round(v*k)) for v in im.size],Image.LANCZOS)
    big=Image.new('RGBa',[v+4*pad+4 for v in a.size]);big.paste(a,(2*pad+2,2*pad+2))
    if pad:
        m=Image.fromarray(np.asarray(big)[...,3].copy()).filter(ImageFilter.GaussianBlur(1))
        for _ in range(2*pad//3):m=m.filter(ImageFilter.MaxFilter(3)) if _%2 else m.filter(ImageFilter.GaussianBlur(.8)).filter(ImageFilter.MaxFilter(5))
        m=np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)),np.float32)[...,None]/255;m=np.clip((m-.25)/.5,0,1)
        b=np.asarray(big,np.float32);b=b+np.concatenate([m*255]*4,2)*(1-b[...,3:]/255)
        big=Image.frombytes('RGBa',big.size,b.clip(0,255).round().astype('uint8').tobytes())
    big=big.resize([round(v*SIZE/max(big.size)) for v in big.size],Image.LANCZOS).convert('RGBA')
    p=out/f'{f.stem}.webp';big.save(p,quality=84,alpha_quality=100,method=6)
    return p.stat().st_size
if __name__=='__main__':
    from multiprocessing import Pool
    print(sum(Pool().map(make,sorted(src.glob('*.png'))))//1024,'KB')
