#!/bin/sh
# thumbnail: the video's kit (base + libs + sets + lens pass) with thumb.js instead of the shot list
cd "$(dirname "$0")"; M=../28-doa-nabi-musa-jumaat
python3 - <<'PY'
M='../28-doa-nabi-musa-jumaat/'
fs=[M+f for f in ['base.js','../../studio3d/qcprobe.js','lib.js','lib2.js','lib3.js','helpers_ep1.js','jkit.js','sets.js','../../studio3d/tex_recipe.js','cine.js','sets2.js','doa_helpers.js']]+['thumb.js']
open('shots.js','w').write('\n'.join(open(f).read() for f in fs))
PY
KAZ_SS=2 node ../../studio3d/render.js . --stills --at .5 --size 1080x1920
python3 thumbpost.py stills/shot000.jpg "../28-doa-nabi-musa-jumaat/Thumbnail - Special Jumaat Doa Nabi Musa.jpg"
