#!/bin/sh
# Episod 5 final: join the rendered shots, a cinematic grade (teal shadows, warm highlights and skin, a soft S-curve, a little
# saturation and a gentle vignette), mux the mix, encode. No temporal grain (it flickers on flat colours). CRF 18, high profile, faststart.
cd "$(dirname "$0")"
T="Menantu Yang Dihina - Episod 5"
GRADE="colorbalance=rs=-.07:gs=-.01:bs=.10:rm=.01:gm=0:bm=-.02:rh=.06:gh=.025:bh=-.05,curves=master='0/0.015 0.25/0.215 0.5/0.5 0.75/0.785 1/0.985',eq=saturation=1.07,vignette=angle=PI/5.5"
(cd out/shots && ls shot*.mp4 | grep -v tmp | sort | sed "s/.*/file '&'/" > list.txt && ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy -movflags +faststart ../render.mp4)
ffmpeg -v error -y -i out/render.mp4 -i mix.wav -map 0:v -map 1:a -vf "fps=30,$GRADE,format=yuv420p" -c:v libx264 -profile:v high -preset slow -crf 18 -maxrate 14M -bufsize 28M \
  -af "alimiter=limit=0.76:attack=1:release=60:level=disabled" -c:a aac -b:a 192k -shortest -movflags +faststart -metadata title="$T" "$T.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$T.mp4"
