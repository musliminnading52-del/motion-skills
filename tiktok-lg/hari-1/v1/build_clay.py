#!/usr/bin/env python3
"""Claymation V1: python3 build_clay.py --snap t1,t2 | --render"""
import glob, json, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
KIT = Path(glob.glob('/root/.claude/plugins/synced/*/animation-skills/kit')[0])
sys.path.insert(0, str(KIT)); import anim
spec = json.loads((HERE / 'spec.json').read_text()); dur = float(spec['duration'])
anim.check_setup(True)
work = HERE / '.work' / 'clay'
anim.prepare(HERE / 'clay_scene.html', spec, dur, work, three=True)
rb = KIT / 'node_modules' / 'three' / 'examples' / 'jsm' / 'geometries' / 'RoundedBoxGeometry.js'
(work / 'vendor' / 'three' / 'addons' / 'geometries').mkdir(parents=True, exist_ok=True)
shutil.copy(rb, work / 'vendor' / 'three' / 'addons' / 'geometries' / 'RoundedBoxGeometry.js')
a = sys.argv[1:]
if '--snap' in a:
    anim.snapshots(work, [float(x) for x in a[a.index('--snap') + 1].split(',')], HERE / 'snaps_clay')
elif '--render' in a:
    (HERE / 'out').mkdir(exist_ok=True); anim.render(work, HERE / 'out' / 'v1_clay_video.mp4')
