#!/bin/sh
# shots.js = Driver Grab base kit (cuts.txt) + QC probe + the Driver Grab libraries + Ep6 shared helpers + the Menantu cast
#          + Ep1 kit + Ep1 hall helpers + Ep2 kit + Ep3 kit and shot helpers + Ep4 kit and shot helpers (their S() shots stripped)
#          + this episode's kit + shots
cd "$(dirname "$0")"; E=../23-kononnya-driver-grab-6; P1=../25-menantu-yang-dihina-1; P3=../27-menantu-yang-dihina-3; P4=../29-menantu-yang-dihina-4
python3 - "$E" "$P1" "$P3" "$P4" "${1:-}" <<'PY'
import re, sys, os
E, P1, P3, P4, test = sys.argv[1:6]
B = open('cuts.txt').read().strip()
b = re.sub(r'^const B = \[.*?\];$', 'const B = [' + B + '];', open(E + '/base.js').read(), count=1, flags=re.M)
libs = ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js','lib6.js','sets6.js']
shared = open(E + '/shots_a.js').read().split('// ---------- the kitchen (tonight)')[0]
strip = lambda f: re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(f).read(), flags=re.M)
h1 = strip(P1 + '/shots1a.js'); h3 = [strip(P3 + '/' + f) for f in ['shots3a.js', 'shots3b.js', 'shots3c.js']]
h4 = [strip(P4 + '/' + f) for f in ['shots4a.js', 'shots4b.js', 'shots4c.js']]
shots = [test] if test else [f for f in ['shots5a.js', 'shots5b.js', 'shots5c.js'] if os.path.exists(f)]
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(E + '/' + f).read() for f in libs] + [shared, open('../24-menantu-faces/chars.js').read(), open(P1 + '/kit1.js').read(), h1, open('../../studio3d/tex_recipe.js').read(), open('../26-menantu-yang-dihina-2/kit2.js').read(), open(P3 + '/kit3.js').read()] + h3 + [open(P4 + '/kit4.js').read()] + h4 + [open('kit5.js').read()] + [open(f).read() for f in shots]))
PY
