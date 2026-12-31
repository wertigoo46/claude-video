#!/bin/sh
# Special Jumaat final: join the rendered shots (each already filmed through the lens pass: depth of field with round bokeh, bloom,
# a soft streak), then a warm golden grade (cool-teal shadows, warm highlights, a soft S-curve, a little saturation, a gentle vignette),
# mux the mix, encode. No temporal grain (it flickers on flat colours). CRF 18, high profile, faststart.
cd "$(dirname "$0")"
T="Special Jumaat - Doa Nabi Musa"
GRADE="colorbalance=rs=-.05:gs=-.01:bs=.07:rm=.02:gm=0:bm=-.03:rh=.06:gh=.03:bh=-.06,curves=master='0/0.012 0.25/0.22 0.5/0.505 0.75/0.79 1/0.985',eq=saturation=1.06,vignette=angle=PI/5.2"
(cd out/shots && ls shot*.mp4 | grep -v tmp | sort | sed "s/.*/file '&'/" > list.txt && ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy -movflags +faststart ../render.mp4)
ffmpeg -v error -y -i out/render.mp4 -i mix.wav -map 0:v -map 1:a -vf "fps=30,$GRADE,format=yuv420p" -c:v libx264 -profile:v high -preset slow -crf 18 -maxrate 14M -bufsize 28M \
  -c:a aac -b:a 192k -shortest -movflags +faststart -metadata title="$T" "$T.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$T.mp4"
