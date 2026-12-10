#!/usr/bin/env python3
"""Clay V2: python3 build_clay2.py --snap t1,t2 | --render"""
import glob, json, sys, shutil
from pathlib import Path
HERE = Path(__file__).resolve().parent
KIT = Path((glob.glob('/root/.claude/plugins/synced/*/animation-skills/kit') or sys.exit('animation-skills plugin not found: /root/.claude/plugins/synced/*/animation-skills/kit'))[0])
sys.path.insert(0, str(KIT)); import anim
spec = json.loads((HERE / 'spec2.json').read_text()); dur = float(spec['duration'])
anim.check_setup(True)
work = HERE / '.work' / 'clay2'
anim.prepare(HERE / 'clay2_scene.html', spec, dur, work, three=True)
a = sys.argv[1:]
if '--snap' in a:
    anim.snapshots(work, [float(x) for x in a[a.index('--snap') + 1].split(',')], HERE / 'snaps')
elif '--render' in a:
    (HERE / 'out').mkdir(exist_ok=True); anim.render(work, HERE / 'out' / 'v2_clay_video.mp4')
