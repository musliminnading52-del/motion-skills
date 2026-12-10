#!/usr/bin/env python3
"""V1 builder: scene_body.js + helpers from the low-poly skill template -> scene.html -> HyperFrames render.

    python3 build.py --snap 1.5,9,18.8     quick PNG snapshots into ./snaps
    python3 build.py --render              full render -> out/v1_video.mp4 (no audio)
"""
import glob
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT = Path((glob.glob('/root/.claude/plugins/synced/*/animation-skills/kit') or sys.exit('animation-skills plugin not found: /root/.claude/plugins/synced/*/animation-skills/kit'))[0])
SKILL_TPL = Path((glob.glob('/root/.claude/plugins/synced/*/animation-skills/skills/low-poly/template.html') or sys.exit('animation-skills plugin not found: /root/.claude/plugins/synced/*/animation-skills/skills/low-poly/template.html'))[0])
sys.path.insert(0, str(KIT))
import anim  # noqa: E402

HEAD = """<!doctype html>
<html lang="ms"><head><meta charset="utf-8">
<style>
@font-face{font-family:'Inter';font-weight:700;src:url(fonts/inter-700-normal.woff2) format('woff2')}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#10162b}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#10162b;font-family:'Inter',sans-serif}
#c{position:absolute;left:0;top:0;width:1080px;height:1920px;display:block;image-rendering:pixelated;image-rendering:crisp-edges}
#cap{position:absolute;left:70px;width:940px;top:1250px;text-align:center;font:700 62px/1.12 'Inter';color:#fff21a;letter-spacing:.03em;
  visibility:hidden;
  text-shadow:-4px -4px 0 #000,4px -4px 0 #000,-4px 4px 0 #000,4px 4px 0 #000,0 -4px 0 #000,0 5px 0 #000,-4px 0 0 #000,4px 0 0 #000}
</style>
<script type="importmap">{"imports":{"three":"./vendor/three/three.module.js","three/addons/":"./vendor/three/addons/"}}</script>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DURATION__" data-fps="30" data-width="1080" data-height="1920">
<canvas id="c" width="360" height="640"></canvas>
<div id="cap"></div>
<script type="module">
import * as THREE from "three";
"""
TAIL = "\n</script>\n</div>\n</body></html>\n"


def assemble():
    tpl = SKILL_TPL.read_text().splitlines()
    text = '\n'.join(tpl)
    i0 = text.index('// ------------------------------------------------------------ PS1 shader patch')
    i1 = text.index('// ------------------------------------------------------------ pixel textures')
    i2 = text.index('const T = {};')
    j0 = text.index('// --- bitmap font')
    j1 = text.index('T.sign = tex(')
    ps1 = text[i0:i1]
    texhelp = text[i1:i2]
    font = text[j0:j1]
    body = (HERE / 'scene_body.js').read_text()
    marker = '// ------------------------------------------------------------ textures'
    pre, post = body.split(marker, 1)
    html = HEAD + pre + ps1 + texhelp + font + marker + post + TAIL
    (HERE / 'scene.html').write_text(html)
    return HERE / 'scene.html'


def main():
    args = sys.argv[1:]
    spec = json.loads((HERE / 'spec.json').read_text())
    dur = float(spec['duration'])
    tpl = assemble()
    anim.check_setup(True)
    work = HERE / '.work' / 'v1'
    anim.prepare(tpl, spec, dur, work, three=True)
    if '--snap' in args:
        times = [float(x) for x in args[args.index('--snap') + 1].split(',')]
        anim.snapshots(work, times, HERE / 'snaps')
    elif '--render' in args:
        (HERE / 'out').mkdir(exist_ok=True)
        anim.render(work, HERE / 'out' / 'v1_video.mp4')
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
