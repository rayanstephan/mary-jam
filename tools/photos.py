"""Fetches a free photo of every player and every team's arena from Wikipedia and Wikimedia Commons.

  pip install pillow 'opencv-python-headless<5'
  python3 tools/photos.py [--only "Stephen Curry,GSW"] [--sheets DIR]

A player's photo is the one at the top of their own Wikipedia article, so the article vouches for who it is. Only photos
that Commons lists under a free licence are kept. Writes photos/*.webp and js/photos.js (which holds the credits), prints
who is missing, and with --sheets draws contact sheets to look through. Where the pick is wrong, put the right article or
Commons file in OVERRIDE; None means no photo. Then run tools/stamp.py."""
import argparse,html,io,json,pathlib,re,time,unicodedata,urllib.parse,urllib.request
R=pathlib.Path(__file__).resolve().parent.parent
WP,CM='https://en.wikipedia.org/w/api.php','https://commons.wikimedia.org/w/api.php'
OVERRIDE={ # name or team id: 'Article title', 'File:Name on Commons.jpg' or None
}
ARENA=dict(GSW='Chase Center',ATL='State Farm Arena',BOS='TD Garden',BKN='Barclays Center',CHA='Spectrum Center (arena)',CHI='United Center',CLE='Rocket Arena',DAL='American Airlines Center',DEN='Ball Arena',DET='Little Caesars Arena',HOU='Toyota Center',IND='Gainbridge Fieldhouse',LAC='Intuit Dome',LAL='Crypto.com Arena',MEM='FedExForum',MIA='Kaseya Center',MIL='Fiserv Forum',MIN='Target Center',NOP='Smoothie King Center',NYK='Madison Square Garden',OKC='Paycom Center',ORL='Kia Center',PHI='Xfinity Mobile Arena',PHX='Mortgage Matchup Center',POR='Moda Center',SAC='Golden 1 Center',SAS='Frost Bank Center',TOR='Scotiabank Arena',UTA='Delta Center',WAS='Capital One Arena')
FREE=re.compile(r'^(cc0|cc[ -]by(-sa)?[ -]|public domain|pd|attribution|no restrictions)',re.I)

def get(url,tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'MaryJamPhotoFetch/1.0 (fan-made game)'}),timeout=60) as r:return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in(429,500,502,503) or i==tries-1:raise
            time.sleep(int(e.headers.get('Retry-After') or 0) or 5*2**i)
def api(base,**q):return json.loads(get(base+'?'+urllib.parse.urlencode({'action':'query','format':'json','formatversion':2,'redirects':1,**q})))['query'].get('pages',[])
def article(title):
    p=api(WP,titles=title,prop='pageimages|description|pageprops',piprop='name',pilicense='free',ppprop='disambiguation')[0]
    return None if p.get('missing') or 'disambiguation' in p.get('pageprops',{}) else p
def find(key,player):
    o=OVERRIDE.get(key,key if player else ARENA[key])
    if o is None:return None,'set to none'
    if o.startswith('File:'):return o[5:],''
    for t in [o]+([o+' (basketball)',o+' (basketball player)'] if player and key not in OVERRIDE else []):
        p=article(t)
        if p and (not player or 'basketball' in p.get('description','').lower()):
            return (p['pageimage'],'') if p.get('pageimage') else (None,f'article "{p["title"]}" has no free photo')
    return None,'no matching article'
def details(name,width):
    p=api(CM,titles='File:'+name,prop='imageinfo',iiprop='url|extmetadata|mime',iiurlwidth=width)[0]
    if not p.get('imageinfo'):return None,'not on Commons'
    i=p['imageinfo'][0];m={k:str(v['value']) for k,v in i['extmetadata'].items()}
    text=lambda s:' '.join(html.unescape(re.sub(r'<[^>]+>',' ',s)).split())
    lic=text(m.get('LicenseShortName',''))
    if not FREE.match(lic):return None,f'licence "{lic}"'
    if i['mime'] not in('image/jpeg','image/png','image/webp'):return None,i['mime']
    url=lambda s:s if s.startswith('https://') else 'https://'+s[7:] if s.startswith('http://') else ''
    return dict(url=i.get('thumburl') or i['url'],by=(text(m.get('Artist','')) or 'Unknown')[:90],lic=lic,licurl=url(m.get('LicenseUrl','')),page=url(i['descriptionurl']),about=text(m.get('ImageDescription',''))[:160]),''
def crop(raw,player):
    import cv2,numpy as np;from PIL import Image,ImageOps
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB');w,h=im.size
    if not player:return ImageOps.fit(im,(640,320),centering=(.5,.45)),True
    g=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2GRAY);c=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
    f=[q for q in c.detectMultiScale(g,1.08,7,minSize=(w//14,w//14)) if q[1]+q[3]/2<h*.7]
    if f:x,y,fw,_=max(f,key=lambda q:q[2]);s=min(w,h,int(fw*2.3));cx,cy=x+fw/2,y+fw*.62
    else:s=min(w,h);cx,cy=w/2,s/2 # no face found: the top of the picture
    x=int(min(max(cx-s/2,0),w-s));y=int(min(max(cy-s/2,0),h-s))
    return im.crop((x,y,x+s,y+s)).resize((200,200),Image.LANCZOS),bool(f)
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',s.replace('đ','d')).encode('ascii','ignore').decode().lower()).strip('-')

def main():
    a=argparse.ArgumentParser();a.add_argument('--only');a.add_argument('--sheets');a=a.parse_args()
    src=(R/'js/teams.js').read_text();ids=re.findall(r"^T\('(\w+)'",src,re.M)
    names=[n for _,n,_ in re.findall(r"\[(['\"])(.+?)\1,(\d+),[\d.]+,\[",src)]
    assert len(ids)==30 and len(names)==150 and len(set(names))==150,(len(ids),len(names))
    js=R/'js/photos.js';old=[json.loads(x) for x in re.findall(r'^export const \w+=(\{.*?\});$',js.read_text(),re.M|re.S)]
    out=[{k:v for k,v in old[0].items() if k in names},{k:v for k,v in old[1].items() if k in ids}];only=a.only and set(a.only.split(','))
    (R/'photos').mkdir(exist_ok=True);missing=[];check=[]
    for k in names+ids:
        if only and k not in only:continue
        pl=k in names;o=out[0 if pl else 1];o.pop(k,None);name,why=find(k,pl);d=None
        if name:d,why=details(name,640 if pl else 1024)
        if not d:missing.append((k,why));continue
        im,sure=crop(get(d['url']),pl);f=slug(k)+'.webp';im.save(R/'photos'/f,quality=80 if pl else 72,method=6)
        o[k]=[f,d['by'],d['lic'],d['licurl'],d['page']]
        print(k,'|',name,'|',d['lic'],'|',d['about'],'' if sure else '| NO FACE FOUND, CHECK CROP',flush=True);time.sleep(.5)
    w=lambda o,l:'{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(o[k],ensure_ascii=False) for k in l if k in o)+'\n}' if o else '{}'
    js.write_text(''.join(js.read_text().split('export const')[0])+f'export const PLAYER_PHOTOS={w(out[0],names)};\nexport const TEAM_PHOTOS={w(out[1],ids)};\n')
    used={v[0] for o in out for v in o.values()}
    for f in(R/'photos').glob('*.webp'):
        if f.name not in used:f.unlink()
    if a.sheets:
        from PIL import Image,ImageDraw
        S=pathlib.Path(a.sheets);S.mkdir(parents=True,exist_ok=True)
        for part,o,(cw,ch),cols in(('players',out[0],(200,200),10),('teams',out[1],(320,160),5)):
            l=list(o)
            for n in range(0,len(l),50):
                c=l[n:n+50];sh=Image.new('RGB',(cols*cw,-(-len(c)//cols)*(ch+18)),'white');dr=ImageDraw.Draw(sh)
                for i,k in enumerate(c):x,y=i%cols*cw,i//cols*(ch+18);sh.paste(Image.open(R/'photos'/o[k][0]).resize((cw,ch)),(x,y));dr.text((x+3,y+ch+3),slug(k),fill='black')
                sh.save(S/f'{part}{n//50+1}.jpg',quality=88)
    print(f'\n{len(out[0])} of 150 players, {len(out[1])} of 30 teams');[print('MISSING',*m) for m in missing]
if __name__=='__main__':main()
