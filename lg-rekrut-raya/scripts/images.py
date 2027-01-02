"""python3 -I scripts/images.py <folder with 1..2.webp logos and 3..6.webp presenter photos>
-> public/img/{p3..p6,logo,logo-white,paper,news}.png. The presenter's pixels are only cut out and enlarged, never repainted."""
import random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from rembg import new_session, remove

SRC, OUT = Path(sys.argv[1]), Path(__file__).resolve().parents[1] / 'public/img'
OUT.mkdir(parents=True, exist_ok=True)
s = new_session('isnet-general-use')
for n in (3, 4, 5, 6):
    im = Image.open(SRC / f'{n}.webp').convert('RGBA')
    im = Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB')
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    a = remove(im, session=s, post_process_mask=True).getchannel('A').point(lambda v: 0 if v < 60 else v)
    box = a.point(lambda v: 255 * (v > 128)).getbbox()
    im, a = im.crop(box), a.crop(box)
    pad = 20
    m = Image.new('L', (im.width + 2 * pad, im.height + 2 * pad)); m.paste(a, (pad, pad))
    edge = m
    for _ in range(4): edge = edge.filter(ImageFilter.MaxFilter(9))          # white sticker border
    out = Image.new('RGBA', m.size, (255, 255, 255, 0))
    out.putalpha(edge.filter(ImageFilter.GaussianBlur(3)).point(lambda v: max(0, min(255, (v - 90) * 4))))
    out.paste(im, (pad, pad), a)
    out.save(OUT / f'p{n}.png'); print(n, out.size)
Image.open(SRC / '2.webp').convert('RGBA').resize((1000, 205), Image.LANCZOS).save(OUT / 'logo.png')
w = Image.open(SRC / '1.webp').convert('RGBA'); w = w.crop(w.getchannel('A').getbbox()); w.thumbnail((900, 900)); w.save(OUT / 'logo-white.png'); print('white logo', w.size)
rng = np.random.default_rng(27)                                             # paper fibre, multiplied over the flat colours
g = sum(np.asarray(Image.fromarray((rng.random((1920 // d, 1080 // d)) * 255).astype('uint8')).resize((1080, 1920), Image.BICUBIC), float) * w for d, w in ((1, .5), (4, .3), (40, .2)))
Image.fromarray(np.clip(244 + (g - g.mean()) * .28, 0, 255).astype('uint8')).save(OUT / 'paper.png')

# newsprint collage for the backgrounds: our own words, no real newspaper
random.seed(7); W, H = 1080, 1920; c = Image.new('L', (W, H), 255)
font = lambda size, bold=True: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSerif{'-Bold' if bold else ''}.ttf", size)
HEADS = ['DUIT RAYA', 'PELUANG BARU', 'JOM SERTAI', 'TEAM LG SUBSCRIBE', 'RAYA 2027', 'KIPMALL BANGI', 'PIONEER GROUP', 'JANA INCOME', 'WORLD TOUR', 'SATU KELUARGA']
WORDS = 'jom sertai team kami cari peluang baru raya bersama keluarga usaha jualan komisen kerja part time travel gathering support team bangi'.split()
for k in range(30):
    w, h = random.randint(300, 560), random.randint(260, 480); p = Image.new('L', (w, h), random.randint(215, 250)); d = ImageDraw.Draw(p); d.rectangle((0, 0, w - 1, h - 1), outline=120)
    d.text((16, 10), random.choice(HEADS), font=font(random.randint(34, 54)), fill=25)
    for cx in range(16, w - 60, 150):
        for y in range(84, h - 10, 15): d.text((cx, y), ' '.join(random.choices(WORDS, k=3))[:22], font=font(11, False), fill=90)
    m = Image.new('L', (w, h), 255); r = random.uniform(-24, 24); p = p.rotate(r, expand=True, resample=Image.BICUBIC); m = m.rotate(r, expand=True, resample=Image.BICUBIC)
    c.paste(p, (random.randint(-150, W - 200), int((k % 10) / 10 * H) - 80 + random.randint(-40, 40)), m)
c.save(OUT / 'news.png')
