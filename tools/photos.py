"""Fetches a free photo of every player and every team's arena from Wikipedia and Wikimedia Commons.

  pip install pillow 'opencv-python-headless<5'
  python3 tools/photos.py [--only "Stephen Curry,GSW"] [--sheets DIR]

A player's photo is the one at the top of their own Wikipedia article, so the article vouches for who it is. A team's photo
is the file named in OVERRIDE, or else the one at the top of its arena's article. Only photos
that Commons lists under a free licence are kept. Writes photos/*.webp and js/photos.js (which holds the credits), prints
who is missing, and with --sheets draws contact sheets to look through. Where the pick is wrong, put the right article or
Commons file in OVERRIDE; None means no photo. Then run tools/stamp.py."""
import argparse,hashlib,html,io,json,pathlib,re,time,unicodedata,urllib.parse,urllib.request
R=pathlib.Path(__file__).resolve().parent.parent
WP,CM='https://en.wikipedia.org/w/api.php','https://commons.wikimedia.org/w/api.php'
OVERRIDE={ # name or team id: 'Article title', 'File:Name on Commons.jpg' or None
'Brandon Miller':'Brandon Miller (basketball, born 2002)',
# Teams: a game or the court inside the home arena. Charlotte and New Orleans have no good one, so they show the building.
'GSW':'File:San Francisco - Chase Center 001.jpg',
'ATL':'File:State Farm Arena - Bulls VS Hawks NBA Game.jpg',
'BOS':'File:Boston Celtics NBA Eastern Conference Finals at TD Garden Boston Massachusetts.jpg',
'BKN':'File:Brooklyn Nets debut game against the Raptors on 3 November 2012.jpeg',
'CLE':'File:Cleveland Cavaliers vs. Boston Celtics (37559832030).jpg',
'DAL':'File:Nov2025 Dallas Mavericks game panorama.jpg',
'DEN':'File:Minnesota Timberwolves vs. Denver Nuggets (May 4, 2024) 3.jpg',
'DET':'File:New York Knicks vs. Detroit Pistons December 2021 06 (opening tip).jpg',
'HOU':'File:Toyota Center Game 7 2018 playoffs.jpg',
'IND':'File:Bankers Life for Pacers Game.jpg',
'LAC':'File:Intuit Dome Center Court.jpg',
'MEM':'File:FedExForum 2015.jpg',
'MIL':'File:Memphis Grizzlies @ Milwaukee Bucks, January 19, 2022.jpg',
'MIN':'File:012308-TC-Twolves001.jpg',
'NYK':'File:New-York Knicks in the Madison Square Garden (6054203290).jpg',
'OKC':'File:OKC Thunder.JPG',
'ORL':'File:AmwayCenterCourt.JPG',
'PHI':'File:76ers WFC 2016.jpg',
'PHX':'File:NBA basketball, Raptors in Phoenix.jpg',
'POR':'File:Portland Trail Blazers, Moda Center - December 2025 - 01.jpg',
'SAC':'File:G1C Interior.jpg',
'TOR':'File:Raptors vs Bucks 2.jpg',
'UTA':'File:Houston Rockets and Utah Jazz.jpg',
'WAS':'File:Capital One Arena interior 2017-04-19.jpg',
'CHI':'File:United Center pano.jpg',
'LAL':'File:Lakers vs Trail Blazers.jpg',
'MIA':'File:Ftxarena.jpg',
'SAS':'File:Los Angeles Lakers vs. San Antonio Spurs.jpg',
# Australia's NBL. Adelaide, Brisbane and Illawarra may show the building.
'Jordan Hunter':'Jordan Hunter (basketball, born 1997)','Jaylin Williams':'Jaylin Williams (basketball, born 2000)',
'SYD':'File:2026 NBL Championship Series Game 5 second half.jpg',
'BNE':'File:Brisbane Entertainment Centre 3 (387862797).jpg',
'CNS':'File:Cairns Convention Centre interior, with floor seating.jpg',
'MEL':'File:Melbourne United vs. Sydney Kings.jpg',
'NZB':'File:Vector court.jpg',
'PER':'File:Perth Wildcats vs Brisbane Bullets.jpg',
'SEM':'File:State Basketball Centre during an NBL Pre-Season Game between the South East Melbourne Phoenix and Melbourne United - 31 August 2024.jpg',
'TAS':'File:Mystatebankarena300422.jpg',
}
ARENA=dict(GSW='Chase Center',ATL='State Farm Arena',BOS='TD Garden',BKN='Barclays Center',CHA='Spectrum Center (arena)',CHI='United Center',CLE='Rocket Arena',DAL='American Airlines Center',DEN='Ball Arena',DET='Little Caesars Arena',HOU='Toyota Center',IND='Gainbridge Fieldhouse',LAC='Intuit Dome',LAL='Crypto.com Arena',MEM='FedExForum',MIA='Kaseya Center',MIL='Fiserv Forum',MIN='Target Center',NOP='Smoothie King Center',NYK='Madison Square Garden',OKC='Paycom Center',ORL='Kia Center',PHI='Xfinity Mobile Arena',PHX='Mortgage Matchup Center',POR='Moda Center',SAC='Golden 1 Center',SAS='Frost Bank Center',TOR='Scotiabank Arena',UTA='Delta Center',WAS='Capital One Arena',
SYD='Sydney SuperDome',ADE='Adelaide Entertainment Centre',BNE='Brisbane Entertainment Centre',CNS='Cairns Convention Centre',ILL='Wollongong Entertainment Centre',MEL='John Cain Arena',NZB='Spark Arena',PER='Perth Arena',SEM='State Basketball Centre',TAS='Derwent Entertainment Centre')
# Where the face finder gets it wrong: middle of the face across and down, and side of the square, as shares of the picture's width, height and height
CROP={
'Aaron Gordon':(.61,.48,.32),'Aaron Nesmith':(.35,.28,.34),'Amen Thompson':(.5,.2,.3),'Bam Adebayo':(.47,.21,.38),'Brandon Ingram':(.47,.24,.33),'Caleb Martin':(.5,.28,.5),
'Christian Braun':(.43,.27,.33),'Coby White':(.46,.2,.36),'Danny Wolf':(.62,.35,.25),'Darius Garland':(.43,.19,.36),"Day'Ron Sharpe":(.5,.2,.4),'Deni Avdija':(.48,.15,.3),
'Devin Booker':(.5,.17,.32),'Donovan Mitchell':(.5,.16,.26),'Jaime Jaquez Jr.':(.51,.16,.28),'Jalen Green':(.53,.14,.32),'Draymond Green':(.45,.42,.7),'Jalen Smith':(.5,.12,.25),'Jalen Williams':(.47,.15,.34),
'James Harden':(.51,.27,.5),'Jonathan Kuminga':(.5,.42,.36),'Julius Randle':(.46,.53,.36),'Matas Buzelis':(.55,.28,.45),'Max Strus':(.5,.17,.36),'Myles Turner':(.52,.21,.3),
'Darryn Peterson':(.54,.16,.34),'Jusuf Nurkić':(.52,.22,.42),'Kawhi Leonard':(.45,.2,.42),'Keyonte George':(.52,.2,.42),'Stephon Castle':(.46,.3,.5),'Trae Young':(.48,.17,.32),
'OG Anunoby':(.5,.17,.36),'Onyeka Okongwu':(.43,.15,.4),'Pelle Larsson':(.45,.15,.3),'Tyler Herro':(.47,.18,.42),'VJ Edgecombe':(.49,.12,.25),'Walker Kessler':(.66,.38,.32),'Zion Williamson':(.5,.16,.34),
'Bryce Cotton':(.48,.2,.34),'Zylan Cheatham':(.76,.1,.24),'John Jenkins':(.53,.2,.5),'Keanu Pinder':(.68,.2,.4),'Raul Neto':(.45,.1,.2),'Chris Goulding':(.55,.45,1),'Joe Ingles':(.53,.15,.28),
'Charles Bediako':(.65,.52,.34),'Kristian Doolittle':(.58,.23,.28),'Yannis Morin':(.51,.2,.5),'Elijah Pepper':(.52,.33,.5),'Tyler Harvey':(.43,.16,.3),
}
FREE=re.compile(r'^(cc0|cc[ -]by(-sa)?[ -]|public domain|pd|attribution|no restrictions)',re.I)

CACHE=None
def get(url,tries=9): # Wikimedia allows only a few requests a minute, and says how long to wait
    f=CACHE and CACHE/hashlib.sha1(url.split('?utm_')[0].encode()).hexdigest()
    if f and f.exists():return f.read_bytes()
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'game-photo-credits/1.0 (automated client)'}),timeout=60) as r:d=r.read()
            if f and 'api.php' not in url:f.write_bytes(d)
            time.sleep(1.5);return d
        except urllib.error.HTTPError as e:
            if e.code not in(429,500,502,503) or i==tries-1:raise
            w=(int(e.headers.get('Retry-After') or 0) or min(60,5*2**i))+2;print('waiting',w,'s for Wikimedia',flush=True);time.sleep(w)
def api(base,titles,**q): # 50 titles in one request; gives {title asked for: page}
    out={};titles=list(dict.fromkeys(titles))
    for i in range(0,len(titles),50):
        r=json.loads(get(base+'?'+urllib.parse.urlencode({'action':'query','format':'json','formatversion':2,'redirects':1,'titles':'|'.join(titles[i:i+50]),**q})))['query']
        to={x['from']:x['to'] for k in('normalized','redirects') for x in r.get(k,[])};pg={x['title']:x for x in r.get('pages',[])}
        for t in titles[i:i+50]:
            u=t
            while u in to:u=to[u]
            out[t]=pg.get(u,{'missing':True})
    return out
ART={}
def articles(titles):
    ART.update(api(WP,[t for t in titles if t not in ART],prop='pageimages|description|pageprops',piprop='name',pilicense='free',pilimit=50,ppprop='disambiguation'))
def article(title):
    if title not in ART:articles([title])
    p=ART[title]
    return None if p.get('missing') or 'disambiguation' in p.get('pageprops',{}) else p
FILES={}
def files(names,width):
    for w in(width,330,250): # a picture smaller than the size asked for comes as the original, which Wikimedia limits hard, so take the next size down
        r=api(CM,['File:'+n for n in names],prop='imageinfo',iiprop='url|extmetadata|mime',iiurlwidth=w)
        FILES.update({n:r['File:'+n] for n in names})
        names=[n for n in names if '/thumb/' not in (FILES[n].get('imageinfo') or [{'thumburl':'/thumb/'}])[0].get('thumburl','')]
def find(key,player):
    o=OVERRIDE.get(key,key if player else ARENA[key])
    if o is None:return None,'set to none'
    if o.startswith('File:'):return o[5:],''
    for t in [o]+([o+' (basketball)',o+' (basketball player)'] if player and key not in OVERRIDE else []):
        p=article(t)
        if p and (not player or 'basketball' in p.get('description','').lower()):
            return (p['pageimage'],'') if p.get('pageimage') else (None,f'article "{p["title"]}" has no free photo')
    return None,'no matching article'
def details(name):
    p=FILES[name]
    if not p.get('imageinfo'):return None,'not on Commons'
    i=p['imageinfo'][0];m={k:str(v['value']) for k,v in i['extmetadata'].items()}
    text=lambda s:' '.join(html.unescape(re.sub(r'<[^>]+>',' ',s)).split())
    lic=text(m.get('LicenseShortName',''))
    if not FREE.match(lic):return None,f'licence "{lic}"'
    if i['mime'] not in('image/jpeg','image/png','image/webp'):return None,i['mime']
    url=lambda s:s if s.startswith('https://') else 'https://'+s[7:] if s.startswith('http://') else ''
    return dict(url=i.get('thumburl') or i['url'],by=author(text(m.get('Artist',''))),lic=lic,licurl=url(m.get('LicenseUrl','')),page=url(i['descriptionurl']),about=text(m.get('ImageDescription',''))[:160]),''
def author(s): # Commons mixes notes and links into the photographer's name
    s=re.sub(r'^File:.*?\.\w{3,4} ?: ?','',s);s=re.sub(r'(Unknown author) .*',r'\1',s);s=re.sub(r' ?: Flickr ,.*','',s)
    return re.sub(r' derivative work:? ?',', edited by ',s).strip()[:90] or 'Unknown author'
def crop(raw,player,at=None):
    import cv2,numpy as np;from PIL import Image,ImageOps
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB');w,h=im.size
    if not player:return ImageOps.fit(im,(640,320),centering=(.5,.45)),True
    if at:s=int(min(w,h*at[2]));x=int(min(max(w*at[0]-s/2,0),w-s));y=int(min(max(h*at[1]-s/2,0),h-s));return im.crop((x,y,x+s,y+s)).resize((200,200),Image.LANCZOS),True
    g=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2GRAY);c=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
    f=[q for q in c.detectMultiScale(g,1.08,7,minSize=(w//14,w//14)) if q[1]+q[3]/2<h*.7]
    if f:x,y,fw,_=max(f,key=lambda q:q[2]);s=min(w,h,int(fw*2.3));cx,cy=x+fw/2,y+fw*.62
    else:s=min(w,h);cx,cy=w/2,s/2 # no face found: the top of the picture
    x=int(min(max(cx-s/2,0),w-s));y=int(min(max(cy-s/2,0),h-s))
    return im.crop((x,y,x+s,y+s)).resize((200,200),Image.LANCZOS),bool(f)
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',s.replace('đ','d')).encode('ascii','ignore').decode().lower()).strip('-')

def main():
    a=argparse.ArgumentParser();a.add_argument('--only');a.add_argument('--sheets');a.add_argument('--cache',help='folder that keeps downloads between runs');a=a.parse_args()
    global CACHE;CACHE=a.cache and pathlib.Path(a.cache)
    if CACHE:CACHE.mkdir(parents=True,exist_ok=True)
    src=(R/'js/teams.js').read_text();ids=re.findall(r"^T\('(\w+)'",src,re.M)
    names=[n for _,n,_ in re.findall(r"\[(['\"])(.+?)\1,(\d+),[\d.]+,\[",src)]
    assert len(ids)==40 and len(names)==200 and len(set(names))==200,(len(ids),len(names))
    js=R/'js/photos.js';old=[json.loads(x) for x in re.findall(r'^export const \w+=(\{.*?\});$',js.read_text(),re.M|re.S)]
    out=[{k:v for k,v in old[0].items() if k in names},{k:v for k,v in old[1].items() if k in ids}];only=a.only and set(a.only.split(','))
    (R/'photos').mkdir(exist_ok=True);missing=[];check=[]
    todo=[k for k in names+ids if not only or k in only];title=lambda k:OVERRIDE.get(k,k if k in names else ARENA[k])
    articles([t for t in map(title,todo) if t and not t.startswith('File:')]);pick={k:find(k,k in names) for k in todo}
    for l,w in((names,500),(ids,960)):files([pick[k][0] for k in l if k in pick and pick[k][0]],w) # sizes Wikimedia keeps ready
    for k in todo:
        pl=k in names;o=out[0 if pl else 1];o.pop(k,None);name,why=pick[k];d=None
        if name:d,why=details(name)
        if not d:missing.append((k,why));continue
        im,sure=crop(get(d['url']),pl,CROP.get(k));f=slug(k)+'.webp';im.save(R/'photos'/f,quality=80 if pl else 72,method=6)
        o[k]=[f,d['by'],d['lic'],d['licurl'],d['page']]
        print(k,'|',name,'|',d['lic'],'|',d['about'],'' if sure else '| NO FACE FOUND, CHECK CROP',flush=True)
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
    print(f'\n{len(out[0])} of {len(names)} players, {len(out[1])} of {len(ids)} teams');[print('MISSING',*m) for m in missing]
if __name__=='__main__':main()
