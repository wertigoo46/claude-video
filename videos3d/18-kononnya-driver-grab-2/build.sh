#!/bin/sh
# shots.js = base kit (with this episode's cut list) + QC probe + Ep1 library + Ep2 library + shot helpers + Ep2 shots
cd "$(dirname "$0")"
python3 - <<'PY'
import re
B='const B = [0, 5.5, 9.9, 14.1, 15.9, 19.2, 24.4, 29.0, 31.1, 34.5, 37.2, 39.1, 42.5, 47.7, 51.35, 53.9, 55.6, 57.0, 58.4, 61.6, 65.9, 70.85, 73.5, 75.6, 79.35, 82.6, 86.9, 88.85, 90.45, 92.2, 96.8, 100.6, 105.7, 113.5];'
b=re.sub(r'^const B = \[.*?\];$', B, open('base.js').read(), count=1, flags=re.M)
open('shots.js','w').write('\n'.join([b, open('../../studio3d/qcprobe.js').read(), open('lib.js').read(), open('lib2.js').read(), open('helpers_ep1.js').read(), open('shots_part.js').read()]))
PY
