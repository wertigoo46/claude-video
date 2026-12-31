#!/bin/sh
# poster: the video's kit with poster.js instead of the shot list, then the type (poster.py)
cd "$(dirname "$0")"
python3 - <<'PY'
M='../28-doa-nabi-musa-jumaat/'
fs=[M+f for f in ['base.js','../../studio3d/qcprobe.js','lib.js','lib2.js','lib3.js','helpers_ep1.js','jkit.js','sets.js','../../studio3d/tex_recipe.js','cine.js','sets2.js','doa_helpers.js']]+['poster.js']
open('shots.js','w').write('\n'.join(open(f).read() for f in fs))
PY
KAZ_SS=2 node ../../studio3d/render.js . --stills --at .5 --size 1080x1920
python3 poster.py stills/shot000.jpg "../28-doa-nabi-musa-jumaat/Poster Story - Special Jumaat Doa Nabi Musa (hari ini).jpg" "HARI INI  ·  2 PETANG"
