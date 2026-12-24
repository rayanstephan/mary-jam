"""Run before every push: gives the scripts, styles and models a version, so browsers never mix old and new files."""
import hashlib,json,pathlib,re
R=pathlib.Path(__file__).resolve().parent.parent
files=sorted([*R.glob('js/*.js'),R/'style.css',*[f for f in (R/'assets').rglob('*') if f.is_file()],*(R/'photos').glob('*.webp'),*(R/'logos').glob('*.webp')])
h=hashlib.sha256(b''.join(f.read_bytes() for f in files)).hexdigest()[:8]
imports={'three':'./lib/three.module.min.js',**{f'./js/{f.name}':f'./js/{f.name}?v={h}' for f in sorted(R.glob('js/*.js')) if f.name!='main.js'}}
p=R/'index.html';s=p.read_text()
s=re.sub(r'(<script>window\.MJV="[^"]*"</script>\n?)?<script type="importmap">.*?</script>',lambda m:f'<script>window.MJV="?v={h}"</script>\n<script type="importmap">'+json.dumps({'imports':imports},separators=(',',':'))+'</script>',s,count=1,flags=re.S)
s=re.sub(r'href="style\.css[^"]*"',f'href="style.css?v={h}"',s);s=re.sub(r'src="js/main\.js[^"]*"',f'src="js/main.js?v={h}"',s)
p.write_text(s);print(h)
