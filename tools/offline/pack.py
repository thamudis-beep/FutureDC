"""Orbital compute as one HTML file that opens from a disk, with no server and no network.
  python3 tools/offline/pack.py        writes public/download/orbital-compute.html
Run it after any change to the film: the modules, pictures, footage and type are all inside the file."""
import base64,json,re,pathlib
P=pathlib.Path(__file__).resolve().parents[2]/'public'
rd=lambda p:(P/p).read_text();b64=lambda b:base64.b64encode(b).decode()
MIME={'jpg':'image/jpeg','png':'image/png','json':'application/json','mp4':'video/mp4','woff2':'font/woff2'}
MODS={'three':'vendor/three/three.module.min.js','three-core':'vendor/three/three.core.min.js','rounded-box':'vendor/three/RoundedBoxGeometry.js','buffer-utils':'vendor/three/BufferGeometryUtils.js',
      'film-engine':'films/engine.js','film-satellite':'films/satellite.js','film-earth':'films/earth.js','film-starship':'films/starship.js','film-space':'films/space.js'}
NAME={pathlib.PurePosixPath(v).name:k for k,v in MODS.items()};assets=set()
def module(p):
    s=rd(p);s=re.sub(r'(from\s*)(["\'])(\.[^"\']+)\2',lambda m:m[1]+m[2]+NAME[m[3].split('/')[-1]]+m[2],s)
    if p.startswith('films/'):
        assets.update(re.findall(r"base\+'([^']+)'",s));assets.update(re.findall(r"\bload\('([^']+)'",s))
        s=re.sub(r"base\+('[^']+')",r'ASSET(\1)',s).replace('TL.load(base+u','TL.load(ASSET(u)')
    assert not re.search(r'(from|import)\s*["\']\.',s),p
    return 'data:text/javascript;base64,'+b64(s.encode())
imports={k:module(v) for k,v in MODS.items()}
data='\n'.join(f'<script type="text/plain" data-a="{a}" data-m="{MIME[a.rsplit(".",1)[1]]}">{b64((P/a).read_bytes())}</script>' for a in sorted(assets))
font=lambda n,w,f:f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b64((P/'vendor/fonts'/f).read_bytes())}) format('woff2')}}"
ix=rd('index.html');after='\n'.join(l for l in ix.split('\n') if l.startswith('  .after') or '.film-ui.ended) .after' in l)
html=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Orbital compute</title>
<style>{font('Geist','100 900','geist.woff2')}{font('IBM Plex Mono','500','plex-mono-500.woff2')}
*{{box-sizing:border-box}}html,body{{margin:0;height:100%;background:#000;overflow:hidden;color:#f1f4f9;font-family:'Geist',system-ui,sans-serif}}#stage{{position:fixed;inset:0}}
{rd('films/film.css')}
{after}</style>
<script type="importmap">{json.dumps({'imports':imports})}</script></head>
<body><!--
{rd('credits.txt').replace('--','- -')}--><section id="stage"><div class="film"></div><div class="after"><button type="button">Play again</button></div></section>
{data}
<script>
/* pictures and data as data: links, footage as a blob, which every browser will play */
const ASSET=p=>{{const e=document.querySelector('[data-a="'+p+'"]'),s=e.textContent,m=e.dataset.m;if(m!=='video/mp4')return 'data:'+m+';base64,'+s;
  const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([u],{{type:m}}));}};
</script>
<script type="module">
import {{createFilm}} from 'film-engine';import film from 'film-space';
try{{localStorage.removeItem('film-rate');}}catch(e){{}}   /* the file always opens at the film's own speed */
const f=createFilm(document.querySelector('.film'),film(''));document.querySelector('.after button').onclick=()=>f.play();
</script></body></html>
'''
assert len(assets)==6,assets
o=P/'download/orbital-compute.html';o.write_text(html);print(o,round(len(html)/1e6,1),'MB',sorted(assets))
