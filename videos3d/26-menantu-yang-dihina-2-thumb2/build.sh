#!/bin/sh
# shots.js = the Episod 2 build (cast, kits, hall helpers from shots2a.js with its shots stripped) + glyphs.js + thumb.js
cd "$(dirname "$0")"; P=../26-menantu-yang-dihina-2
python3 - "$P" <<'PY'
import re, sys
P = sys.argv[1]
helpers = re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(P + '/shots2a.js').read(), flags=re.M)
open('thumb_all.js', 'w').write(helpers + '\n' + open('glyphs.js').read() + '\n' + open('thumb.js').read())
PY
(cd $P && sh build.sh ../26-menantu-yang-dihina-2-thumb2/thumb_all.js && mv shots.js ../26-menantu-yang-dihina-2-thumb2/shots.js && sh build.sh)
cp $P/envelope.json . 2>/dev/null; rm -f thumb_all.js
