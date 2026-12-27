#!/bin/sh
# shots.js = the Episod 1 build (cast, kit, hall helpers from shots1a.js with its shots stripped) + teaser.js
cd "$(dirname "$0")"; P=../25-menantu-yang-dihina-1
python3 - "$P" <<'PY'
import re, sys
P = sys.argv[1]
helpers = re.sub(r'^S\(st[\s\S]*?^\} \}\)\);\n', '', open(P + '/shots1a.js').read(), flags=re.M)
open('teaser_all.js', 'w').write(helpers + '\n' + open('teaser.js').read())
PY
(cd $P && sh build.sh ../25-menantu-yang-dihina-1-teaser/teaser_all.js && mv shots.js ../25-menantu-yang-dihina-1-teaser/shots.js && sh build.sh)
cp $P/envelope.json . 2>/dev/null; rm -f teaser_all.js
