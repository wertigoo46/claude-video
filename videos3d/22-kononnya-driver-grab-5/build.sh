#!/bin/sh
# shots.js = base kit (this episode's cut list) + QC probe + Ep1-Ep3 libraries + Ep3 board-room kit + Ep4 sets + cinematic lens pass + Ep5 sets + Ep5 shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B=open('cuts.txt').read().strip()
b=re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js','shots_part.js']]))
PY
