# slides.py -> deck.html (satu fail), vo.json (teks sebutan), phrases.json (frasa cue)
import re,base64,json,pathlib
from vo_text import say
A=pathlib.Path(__file__).parent; TITLE='Papercut deck'
rm=lambda n:f'RM{n:,}'; n=lambda v:f'{v:,}'
OK='<svg class="ic" viewBox="0 0 46 46"><path fill="#17161A" d="M23 2 42 9 44 28 31 44 12 42 2 24 9 7Z"/><path d="m12 24 8 8 15-18" fill="none" stroke="#fff" stroke-width="6"/></svg>'
NO='<svg class="ic" viewBox="0 0 46 46"><path fill="#C40018" d="M23 2 42 9 44 28 31 44 12 42 2 24 9 7Z"/><path d="m14 14 18 18m0-18L14 32" fill="none" stroke="#fff" stroke-width="6"/></svg>'
WARN='<svg class="ic" viewBox="0 0 46 46" {}><path fill="#FFD23F" d="M23 2 45 43H1Z"/><path d="M23 15v14m0 5v5" stroke="#17161A" stroke-width="5"/></svg>'.format('')
ARR=lambda w=90,c='#C40018',st='':f'<svg width="{w}" height="64" viewBox="0 0 90 64" style="flex:none;filter:drop-shadow(0 5px 4px rgba(60,0,10,.35));{st}"><path fill="{c}" d="M2 22 50 20 48 3 88 33 50 61 51 43 3 45Z"/></svg>'
# ilustrasi potongan kertas
WP='<svg viewBox="0 0 120 190" width="{w}" style="filter:drop-shadow(0 8px 7px rgba(40,0,10,.32))"><path fill="#fff" d="M14 8Q14 2 22 2H98Q106 2 106 8V188H14Z"/><path fill="#E7E6E8" d="M24 14H96V62H24Z"/><path fill="#17161A" d="M24 72H96V142H24Z"/><path fill="#C40018" d="M50 62H70V84H50Z"/><path fill="#9fd4ec" d="M42 112H78L74 142H46Z"/><path fill="#F3B9BF" d="M24 152H96V176H24Z"/><circle cx="60" cy="38" r="9" fill="#C40018"/></svg>'
WM='<svg viewBox="0 0 150 190" width="{w}" style="filter:drop-shadow(0 8px 7px rgba(40,0,10,.32))"><path fill="#fff" d="M6 4H144V188H6Z"/><path fill="#E7E6E8" d="M16 14H134V46H16Z"/><circle cx="75" cy="116" r="54" fill="#17161A"/><circle cx="75" cy="116" r="40" fill="#9fd4ec"/><path fill="#fff" d="M38 122q18-16 37 0t38 0q-6 34-38 34t-37-34"/><circle cx="118" cy="30" r="8" fill="#C40018"/></svg>'
FR='<svg viewBox="0 0 150 210" width="{w}" style="filter:drop-shadow(0 8px 7px rgba(40,0,10,.32))"><path fill="#fff" d="M6 4H144V206H6Z"/><path fill="#E7E6E8" d="M14 12H72V134H14ZM78 12H136V134H78ZM14 142H136V198H14Z"/><path fill="#C40018" d="M64 58H70V104H64ZM80 58H86V104H80ZM50 150H100V156H50Z"/></svg>'
def ban(t,y,s='',k='',x=-30,w=''): return f'<div class="ban {k} {"lr" if s else "go lr"}" {f"data-s={s}" if s else "style=--d:7"}><div>{t}</div></div>'.replace('class="ban',f'data-y class="ban',1).replace('data-y',f'data-y="{y}"')
S=[]
def slide(title,body,script,pose=1,pal='red',wipe='kiri red',src='',per='',vis='',tr='',raw=False,cue=()):
    S.append(dict(title=re.sub('<[^>]+>','',title),vis=vis,tr=tr,cue=list(cue),say=[say(p.strip()) for p in script.strip().split(chr(10)) if p.strip()]))
    h='' if raw else f'<h1 class="go" style="--d:1">{title}</h1>'+(f'<div class="per go" style="--d:2">{per}</div>' if per else '')
    who=f'<img class="who m{pose}" src="a/m{pose}.webp" alt="Muslimin, LG Subscribe Pioneer Management">'
    S[-1]['html']=f'<section class="slide" data-pal="{pal}" data-wipe="{wipe}" data-src="{src}">{h}{who}{body if raw else "<div class=c>"+body+"</div>"}<aside>{"".join("<p>"+p.strip()+"</p>" for p in script.strip().split(chr(10)) if p.strip())}</aside></section>'
exec((A/'slides.py').read_text())
for i,s in enumerate(S,1):
    n_=max([0,*map(int,re.findall(r'data-s="?(\d+)',s['html']))]); assert n_==len(s['cue']),f'slide {i}: {n_} langkah, {len(s["cue"])} cue'
body=''.join(s['html'] for s in S); body=re.sub(r'data-y="(\d+)" class="ban',r'data-y="\1" class="ban',body)
body=re.sub(r'<div data-y="(\d+)" class="(ban[^"]*)" (style=--d:7)?',r'<div class="\2" style="top:\1px;--d:7" ',body)
html=f'''<!doctype html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TITLE}</title><style>{(A/"style.css").read_text()}</style></head><body><main id="stage">{body}<div id="wipe"><i></i></div></main><div id="notes" aria-live="polite"></div><nav id="bar"><button id="bk" aria-label="Sebelum">◀</button><button id="nx" aria-label="Seterusnya">▶</button><button id="nt">Skrip</button><button id="fs">Skrin penuh</button></nav><script>{(A/"app.js").read_text()}</script></body></html>'''
mime=dict(webp='image/webp',png='image/png',woff2='font/woff2')
# imej sekali sahaja: tex.png jadi CSS var, presenter & logo di-inline
b=lambda f:f'data:{mime[f.split(".")[-1]]};base64,'+base64.b64encode((A/'a'/f).read_bytes()).decode()
html=html.replace('url(a/tex.png)','var(--tex)').replace(':root{',f':root{{--tex:url({b("tex.png")});',1).replace('url(a/f.woff2)',f'url({b("f.woff2")})')
for i in '1234':
    html=html.replace(f'src="a/m{i}.webp"',f'data-m="{i}"')
html=html.replace('src="a/logo.png"',f'src="{b("logo.png")}"').replace('<script>','<script>const M={'+','.join(f'{i}:"{b(f"m{i}.webp")}"' for i in '1234')+'};document.querySelectorAll("[data-m]").forEach(e=>e.src=M[e.dataset.m]);\n',1)
assert 'a/' not in re.findall(r'(?:src=|url\()"?(a/[^")]*)',html)
for f,k in (('vo','say'),('phrases','cue')): (A/f'{f}.json').write_text(json.dumps({i:s[k] for i,s in enumerate(S,1)},ensure_ascii=False,indent=1))
(A/'deck.html').write_text(html); print(len(html)//1024,'KB')
