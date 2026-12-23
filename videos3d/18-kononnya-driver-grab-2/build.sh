#!/bin/sh
# shots.js = base kit (with this episode's cut list) + QC probe + Ep1 library + Ep2 library + smooth-look pass + shot helpers + Ep2 shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B='const B = [0, 5.1, 7.3, 11.6, 13.6, 16.4, 20.3, 23.85, 26.2, 29.95, 33.0, 36.05, 38.1, 40.85, 44.5, 47.3, 48.6, 51.25, 53.15, 55.1, 57.6, 61.1, 65.0, 67.8, 69.7, 76.25, 78.3, 83.2, 86.3, 89.1, 94.3, 96.6, 98.7, 100.75, 102.0, 105.4, 111.0];'
b=re.sub(r'^const B = \[.*?\];$', B, open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read(), open('lib.js').read(), open('lib2.js').read(), open('lib3.js').read(), open('helpers_ep1.js').read(), open('shots_part.js').read()]))
PY
