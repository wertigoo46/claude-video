#!/bin/sh
# shots.js = base kit (this video's cut list) + QC probe + Ep1/Ep2 libraries + smooth-look pass + Jumaat kit (from 12-doa-hutang-jumaat) + this video's sets + shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B=open('cuts.txt').read().strip()
b=re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(f).read() for f in ['lib.js','lib2.js','lib3.js','helpers_ep1.js','jkit.js','sets.js','shots_part.js']]))
PY
