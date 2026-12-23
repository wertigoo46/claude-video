#!/bin/sh
# shots.js = the Episod 2 build (base kit with the Ep2 cut list, libraries, smooth-look pass, helpers, the 36 Ep2 shots),
# with K.shot captured into EP so the teaser can re-cut those shots at any time window, then teaser.js
cd "$(dirname "$0")"
sh ../18-kononnya-driver-grab-2/build.sh
python3 - <<'PY'
src = open('../18-kononnya-driver-grab-2/shots.js').read()
i = src.index('// 0. COLD OPEN')
open('shots.js', 'w').write('\n'.join([src[:i], 'const EP = [], __shot = K.shot; K.shot = d => EP.push(d);', src[i:], 'K.shot = __shot;', open('teaser.js').read()]))
PY
