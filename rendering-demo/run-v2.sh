#!/bin/sh
# Variant C ("optimized v2": SS 1.5 + output-res lens + light-aware shadow culling) on all four scenes at once (4 processes = 4 cores,
# the same load as wave 1 of run-scenes.sh). Outputs scenes/<name>/optimized-v2-demo.mp4 + .json
cd "$(dirname "$0")"; P=../videos3d/23-kononnya-driver-grab-6
for x in "2 kitchen" "18 agm-crowd" "47 outdoor-golden" "58 night-lockup"; do set -- $x
  node render-demo.js --project $P --shot $1 --variant C --out scenes/$2/optimized-v2-demo.mp4 > scenes/$2/logC.txt 2>&1 & done; wait
