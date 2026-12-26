#!/bin/sh
# shots.js = Ep5 base kit (four 1 s layers) + QC probe + libs + Ep5 sets + lens pass + Ep5 shot helpers (shots stripped) + poster.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../22-kononnya-driver-grab-5/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 1, 2, 3, 4];', open(d+'base.js').read(), count=1, flags=re.M)
sp=re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(d+'shots_part.js').read(), flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(d+f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js']] + [sp, open('poster.js').read()]))
PY
