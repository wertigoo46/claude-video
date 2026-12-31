#!/bin/sh
# shots.js = base kit (this video's cut list) + QC probe + Ep1/Ep2 libraries + Jumaat kits (Sulaiman video) + texture painters + lens pass + new sets + doa card + shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B=open('cuts.txt').read().strip()
b=re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open('base.js').read(), count=1, flags=re.M)
fs=['lib.js','lib2.js','lib3.js','helpers_ep1.js','jkit.js','sets.js','../../studio3d/tex_recipe.js','cine.js','sets2.js','doa_helpers.js','shots_part.js']
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(f).read() for f in fs]))
PY
