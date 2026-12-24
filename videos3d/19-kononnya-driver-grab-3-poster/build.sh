#!/bin/sh
# shots.js = Ep3 base kit (four 1 s layers) + QC probe + libs + Ep3 shot helpers + poster.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../19-kononnya-driver-grab-3/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 1, 2, 3, 4];', open(d+'base.js').read(), count=1, flags=re.M)
sp=open(d+'shots_part.js').read(); i=sp.index('\nS(st'); helpers=sp[:i]
# keep every helper function defined between shots too
rest=sp[i:]; fns=re.findall(r'^(?:/\*\*.*?\*/\n)?function [\s\S]*?(?=^\S)', rest+'\n//', flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(d+f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js']] + [helpers] + fns + [open('poster.js').read()]))
PY
