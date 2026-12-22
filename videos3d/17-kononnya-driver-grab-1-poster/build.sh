#!/bin/sh
# shots.js = Ep1 base kit (one 2 s shot) + lib.js + the Ep1 shot helpers + poster.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
d='../17-kononnya-driver-grab-1/'
b=re.sub(r'^const B = \[.*?\];$', 'const B = [0, 2];', open(d+'base.js').read(), count=1, flags=re.M)
sp=open(d+'shots_part.js').read(); helpers=sp[:sp.index('// 0. COLD OPEN')]
open('shots.js','w').write(b+'\n'+open(d+'lib.js').read()+'\n'+helpers+'\n'+open('poster.js').read())
PY
