#!/bin/sh
# shots.js = Ep6 base kit (one 2 s shot) + QC probe + libs + Ep6 sets + Ep6 shot helpers (shots stripped) + cover.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../23-kononnya-driver-grab-6/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 2];', open(d+'base.js').read(), count=1, flags=re.M)
strip=lambda s: re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', s, flags=re.M)
parts=[open(d+f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js','lib6.js','sets6.js']]
sp=[strip(open(d+f).read()) for f in ['shots_a.js','shots_b.js','shots_c.js']]
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + parts + sp + [open('cover.js').read()]))
PY
