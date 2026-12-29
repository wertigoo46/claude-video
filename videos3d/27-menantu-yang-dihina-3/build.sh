#!/bin/sh
# shots.js = Driver Grab base kit (cuts.txt) + QC probe + the Driver Grab libraries + Ep6 shared helpers
#          + the Menantu cast (24-menantu-faces/chars.js) + Ep1 kit + Ep1 hall helpers (shots1a.js, shots stripped) + this episode's kit + shots
cd "$(dirname "$0")"; E=../23-kononnya-driver-grab-6; P1=../25-menantu-yang-dihina-1
python3 - "$E" "$P1" "${1:-}" <<'PY'
import re, sys, os
E, P1, test = sys.argv[1], sys.argv[2], sys.argv[3]
B = open('cuts.txt').read().strip() if not test else '0, 1, 2, 3, 4, 5, 6, 7, 8'
b = re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open(E + '/base.js').read(), count=1, flags=re.M)
libs = ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js','lib6.js','sets6.js']
shared = open(E + '/shots_a.js').read().split('// ---------- the kitchen (tonight)')[0]
h1 = re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(P1 + '/shots1a.js').read(), flags=re.M)
shots = [test] if test else [f for f in ["shots3a.js", "shots3b.js", "shots3c.js"] if os.path.exists(f)]
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(E + '/' + f).read() for f in libs] + [shared, open('../24-menantu-faces/chars.js').read(), open(P1 + '/kit1.js').read(), h1, open('../../studio3d/tex_recipe.js').read(), open('../26-menantu-yang-dihina-2/kit2.js').read(), open('kit3.js').read()] + [open(f).read() for f in shots]))
PY
