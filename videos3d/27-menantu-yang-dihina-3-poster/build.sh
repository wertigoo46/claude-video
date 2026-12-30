#!/bin/sh
# shots.js = the Episod 3 build (cast, kits, rain helpers from shots3a.js with its shots stripped) + poster.js
cd "$(dirname "$0")"; P=../27-menantu-yang-dihina-3
python3 - "$P" <<'PY'
import re, sys
P = sys.argv[1]
helpers = re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(P + '/shots3a.js').read(), flags=re.M)
open('poster_all.js', 'w').write(helpers + '\n' + open('poster.js').read())
PY
(cd $P && sh build.sh ../27-menantu-yang-dihina-3-poster/poster_all.js && mv shots.js ../27-menantu-yang-dihina-3-poster/shots.js && sh build.sh)
cp $P/envelope.json . 2>/dev/null; rm -f poster_all.js
