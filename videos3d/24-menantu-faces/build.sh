#!/bin/sh
# Face concept sheet for "Menantu Yang Dihina": the Ep6 character kit (no Ep6 shots) + chars.js (Din, Izzah, Arif, Mak) + faces.js (portraits)
cd "$(dirname "$0")"; E=../23-kononnya-driver-grab-6
python3 - "$E" <<'PY'
import re, sys
E = sys.argv[1]
b = re.sub(r'^const B = \[.*?\];$', 'const B = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];', open(E + '/base.js').read(), count=1, flags=re.M)
libs = ['lib.js','lib2.js','lib3.js','lib4.js','helpers_ep1.js','ep3kit.js','sets4.js','cine.js','sets5.js','lib6.js','sets6.js']
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read()] + [open(E + '/' + f).read() for f in libs] + [open(f).read() for f in ['chars.js','faces.js']]))
PY
