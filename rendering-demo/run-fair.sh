#!/bin/sh
# Fair-load timing re-run: A and C for kitchen + lockup together (4 processes), matching the load the AGM/outdoor pairs and the C run had.
# Video goes to a scratch dir (only the timing JSON is kept): scenes/<name>/fair-{original,optimized-v2}.json
cd "$(dirname "$0")"; P=../videos3d/23-kononnya-driver-grab-6; T=${TMPDIR:-/tmp}/fair; mkdir -p $T
for x in "2 kitchen" "58 night-lockup"; do set -- $x
  node render-demo.js --project $P --shot $1 --variant A --out $T/$2-A.mp4 > scenes/$2/logFA.txt 2>&1 &
  node render-demo.js --project $P --shot $1 --variant C --out $T/$2-C.mp4 > scenes/$2/logFC.txt 2>&1 & done; wait
for n in kitchen night-lockup; do cp $T/$n-A.json scenes/$n/fair-original.json; cp $T/$n-C.json scenes/$n/fair-optimized-v2.json; done
