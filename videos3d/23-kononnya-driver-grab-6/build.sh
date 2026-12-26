#!/bin/sh
# shots.js = base kit (this episode's cut list) + QC probe + Ep1-Ep5 libraries + Ep6 shoulder fix + Ep6 sets + Ep6 shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B=open('cuts.txt').read().strip()
b=re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(f).read() for f in ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js','lib6.js','sets6.js']] + [open(f).read() for f in ['shots_a.js','shots_b.js','shots_c.js'] if __import__('os').path.exists(f)]))
PY
