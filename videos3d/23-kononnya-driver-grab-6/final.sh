#!/bin/sh
# Episod 6 final: join the rendered shots, put the 2.6 s Episod 5 flashback ("Haziq… mak cik boleh terangkan.", graded, white fade) in
# front, mux the mix, encode. No temporal noise filter (it flickers on flat colours); CRF 18, high profile, faststart.
cd "$(dirname "$0")"
T="Kononnya Driver Grab - Episod 6"
E5="../22-kononnya-driver-grab-5/Kononnya Driver Grab - Episod 5.mp4"
F=/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf
FB=2.6
[ -f out/flashback.mov ] || ffmpeg -v error -y -ss 133.9 -t $FB -i "$E5" -filter_complex "[0:v]fps=30,eq=saturation=0.3:contrast=1.06:brightness=-0.03,colorbalance=rm=.04:gm=.01:bm=-.05,vignette=angle=PI/3.6,drawtext=fontfile=$F:text='Episod 5…':fontcolor=0xf6f0e2:fontsize=46:x=(w-tw)/2:y=h*0.075:alpha='min(1,t/0.3)',fade=t=in:st=0:d=0.2,fade=t=out:st=2.3:d=0.3:color=white,format=yuv420p[v];[0:a]aresample=48000,afade=t=in:d=0.12,afade=t=out:st=2.25:d=0.35,aecho=0.8:0.5:60:0.25[a]" -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 15 -c:a pcm_s16le out/flashback.mov
(cd out/shots && ls shot*.mp4 | sort | sed "s/.*/file '&'/" > list.txt && ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy -movflags +faststart ../render.mp4)
ffmpeg -v error -y -i out/flashback.mov -i out/render.mp4 -i mix.wav -filter_complex "\
[0:v]trim=0:$FB,setpts=PTS-STARTPTS,fps=30,format=yuv420p[fv];[1:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS[mv];[fv][mv]concat=n=2:v=1:a=0[v];\
[0:a]atrim=0:$FB,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo[fa];[2:a]aformat=sample_rates=48000:channel_layouts=stereo[ma];[fa][ma]concat=n=2:v=0:a=1,volume=1.07,alimiter=limit=0.89:level=disabled:attack=1:release=60[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -profile:v high -preset slow -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -metadata title="$T" "$T.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$T.mp4"
