#!/usr/bin/env python3
"""Hari 3: python3 build.py v5|v6 --snap t1,t2 | --render"""
import glob, json, sys, base64
from pathlib import Path
HERE = Path(__file__).resolve().parent
KIT = Path((glob.glob('/root/.claude/plugins/synced/*/animation-skills/kit') or sys.exit('animation-skills plugin not found: /root/.claude/plugins/synced/*/animation-skills/kit'))[0])
sys.path.insert(0, str(KIT)); import anim
v = sys.argv[1]
spec = json.loads((HERE / f'spec_{v}.json').read_text()); dur = float(spec['duration'])
b64 = lambda p: 'data:image/png;base64,' + base64.b64encode((HERE / 'assets' / p).read_bytes()).decode()
sf = HERE / f'scene_{v}.html'; html = (sf if sf.exists() else HERE / 'scene.html').read_text().replace('__HERO__', b64('hero_cut.png')).replace('__WT__', b64('wt25_cut.png'))
tpl = HERE / '.work' / f'{v}_tpl.html'; tpl.parent.mkdir(exist_ok=True); tpl.write_text(html)
anim.check_setup(True)
work = HERE / '.work' / v
anim.prepare(tpl, spec, dur, work, three=False)
a = sys.argv[2:]
if '--snap' in a:
    anim.snapshots(work, [float(x) for x in a[a.index('--snap') + 1].split(',')], HERE / f'snaps_{v}')
elif '--render' in a:
    (HERE / 'out').mkdir(exist_ok=True); anim.render(work, HERE / 'out' / f'{v}_video.mp4')
