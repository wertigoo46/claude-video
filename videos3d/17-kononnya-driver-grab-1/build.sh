#!/bin/sh
# shots.js = base kit (with this episode's cut list) + lib.js + shots_part.js
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B='const B = [0, 6.2, 12.6, 20.6, 29.3, 35.6, 40.2, 44.5, 52.7, 55.5, 60.3, 69.2, 71.2, 78.9, 82.6, 90.7, 95.3, 103.7, 108.9, 114.9, 118.5, 123.8, 127.0, 130.7, 132.4, 139.0];'
b=re.sub(r'^const B = \[.*?\];$', B, open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write(b+'\n'+open('lib.js').read()+'\n'+open('shots_part.js').read())
PY
