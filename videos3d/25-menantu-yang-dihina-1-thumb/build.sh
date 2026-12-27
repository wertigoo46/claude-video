#!/bin/sh
# shots.js = the Episod 1 build (cast, kit, hall helpers from shots1a.js with its shots stripped) + cover.js
cd "$(dirname "$0")"; P=../25-menantu-yang-dihina-1
python3 - "$P" <<'PY'
import re, sys
P = sys.argv[1]
src = open(P + '/shots1a.js').read(); helpers = re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', src, flags=re.M)
open('cover_all.js', 'w').write(helpers + '\n' + open('cover.js').read())
PY
(cd $P && sh build.sh ../25-menantu-yang-dihina-1-thumb/cover_all.js && mv shots.js ../25-menantu-yang-dihina-1-thumb/shots.js && sh build.sh)
cp $P/envelope.json . 2>/dev/null; rm -f cover_all.js
