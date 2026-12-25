#!/bin/sh
# shots.js = Ep4 base kit (four 1 s layers) + QC probe + libs + Ep4 sets + Ep4 shot helpers (shots stripped) + poster.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../21-kononnya-driver-grab-4/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 1, 2, 3, 4];', open(d+'base.js').read(), count=1, flags=re.M)
sp=re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(d+'shots_part.js').read(), flags=re.M)
sp=re.sub(r'^pageShot\(.*\n', '', sp, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(d+f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js']] + [sp, open('poster.js').read()]))
PY
