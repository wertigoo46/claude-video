#!/bin/sh
# shots.js = Ep4 base kit (one 2 s shot) + QC probe + libs + Ep4 sets + Ep4 shot helpers (shots stripped) + cover.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../21-kononnya-driver-grab-4/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 2];', open(d+'base.js').read(), count=1, flags=re.M)
sp=re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(d+'shots_part.js').read(), flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(d+f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js']] + [sp, open('cover.js').read()]))
PY
