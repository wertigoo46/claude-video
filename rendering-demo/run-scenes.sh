#!/bin/sh
# Multi-scene A/B: each pair (A original, B optimized) renders at the same time so both see the same machine load.
# Wave 1: AGM crowd (18) + outdoor golden hour (47); wave 2: night lockup (58). Outputs: scenes/<name>/{original,optimized}-demo.mp4 + .json
cd "$(dirname "$0")"; P=../videos3d/23-kononnya-driver-grab-6
pair() { mkdir -p scenes/$2; node render-demo.js --project $P --shot $1 --variant A --out scenes/$2/original-demo.mp4 > scenes/$2/logA.txt 2>&1 &
         node render-demo.js --project $P --shot $1 --variant B --out scenes/$2/optimized-demo.mp4 > scenes/$2/logB.txt 2>&1 & }
pair 18 agm-crowd; pair 47 outdoor-golden; wait
pair 58 night-lockup; wait
