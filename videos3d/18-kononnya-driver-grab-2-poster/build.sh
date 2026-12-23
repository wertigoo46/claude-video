#!/bin/sh
# shots.js = Ep2 base kit (four 1 s layers) + QC probe + lib.js + lib2.js + Ep1 helpers + the Ep2 shot helpers + poster.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../18-kononnya-driver-grab-2/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 1, 2, 3, 4];', open(d+'base.js').read(), count=1, flags=re.M)
sp=open(d+'shots_part.js').read(); helpers=sp[:sp.index('// 0. COLD OPEN')]
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read(), open(d+'lib.js').read(), open(d+'lib2.js').read(), open(d+'helpers_ep1.js').read(), helpers, open('poster.js').read()]))
PY
