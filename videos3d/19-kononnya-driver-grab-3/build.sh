#!/bin/sh
# shots.js = base kit (with this episode's cut list) + QC probe + Ep1 library + Ep2 library + smooth-look pass + Ep3 board room & cast + shot helpers + Ep3 shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B=open('cuts.txt').read().strip()
b=re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read(), open('lib.js').read(), open('lib2.js').read(), open('lib3.js').read(), open('lib4.js').read(), open('helpers_ep1.js').read(), open('shots_part.js').read()]))
PY
