#!/bin/sh
# shots.js = the video's kit (one 2 s shot) + QC probe + libs + Jumaat kit + sets + the video's shot helpers + cover.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../20-doa-sulaiman-jumaat/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 2];', open(d+'base.js').read(), count=1, flags=re.M)
sp=open(d+'shots_part.js').read(); helpers=sp[:sp.index('\nS(st')]
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(d+f).read() for f in ['lib.js','lib2.js','lib3.js','helpers_ep1.js','jkit.js','sets.js']] + [helpers, open('cover.js').read()]))
PY
