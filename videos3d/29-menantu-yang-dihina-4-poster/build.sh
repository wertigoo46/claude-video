#!/bin/sh
# shots.js = the Episod 4 build (cast, kits, board-room helpers from shots4a.js with its shots stripped) + poster.js
cd "$(dirname "$0")"; P=../29-menantu-yang-dihina-4
python3 - "$P" <<'PY'
import re, sys
P = sys.argv[1]
helpers = re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(P + '/shots4a.js').read(), flags=re.M)
open('poster_all.js', 'w').write(helpers + '\n' + open('poster.js').read())
PY
(cd $P && sh build.sh ../29-menantu-yang-dihina-4-poster/poster_all.js && mv shots.js ../29-menantu-yang-dihina-4-poster/shots.js && sh build.sh)
cp $P/envelope.json . 2>/dev/null; rm -f poster_all.js
