#!/bin/sh
# usage: sh compare-scene.sh scenes/<name> "<crop x>:<crop y>" "<label>" [optimized file, default optimized-demo.mp4]
# Per-scene A/B: SSIM + PSNR per frame, labelled side-by-side (full frame, then a 2x zoom on the 540x960 region at x:y), x8 difference still.
cd "$(dirname "$0")/$1" || exit 1; XY=${2:-270:480}; NAME=${3:-scene}; OPT=${4:-optimized-demo.mp4}; SUF=$(echo $OPT | sed -e "s/optimized//" -e "s/-demo.mp4//"); TAG=B; [ -n "$SUF" ] && TAG="C  OPTIMIZED v2" || TAG="B  OPTIMIZED"
F=/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf
ffmpeg -v error -i $OPT -i original-demo.mp4 -lavfi "[0][1]ssim=stats_file=ssim-per-frame$SUF.log" -f null -
ffmpeg -v error -i $OPT -i original-demo.mp4 -lavfi "[0][1]psnr=stats_file=psnr-per-frame$SUF.log" -f null -
lab() { echo "drawbox=x=0:y=0:w=iw:h=92:color=black@0.62:t=fill,drawtext=fontfile=$F:text='$1':fontcolor=0xffd24a:fontsize=34:x=(w-tw)/2:y=30"; }
CROP="crop=540:960:$XY,scale=1080:1920:flags=neighbor"
ffmpeg -v error -y -i original-demo.mp4 -i $OPT -filter_complex "\
[0:v]split[a0][a1];[1:v]split[b0][b1];\
[a0]$(lab "A  ORIGINAL   $NAME")[fa];[b0]$(lab "$TAG   $NAME")[fb];[fa][fb]hstack,drawbox=x=1078:y=0:w=4:h=ih:color=white@0.8:t=fill[full];\
[a1]$CROP,$(lab "A  ORIGINAL   2x zoom")[za];[b1]$CROP,$(lab "$TAG   2x zoom")[zb];[za][zb]hstack,drawbox=x=1078:y=0:w=4:h=ih:color=white@0.8:t=fill[zoom];\
[full][zoom]concat=n=2:v=1:a=0,format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 16 -preset slow -r 30 -movflags +faststart side-by-side-comparison$SUF.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 original-demo.mp4); M=$(python3 -c "print($D/2)")
ffmpeg -v error -y -ss $M -i original-demo.mp4 -ss $M -i $OPT -filter_complex "[0][1]blend=all_mode=difference,curves=all='0/0 0.125/1 1/1',scale=540:-1" -frames:v 1 difference-x8$SUF.png
ffmpeg -i $OPT -i original-demo.mp4 -lavfi ssim -f null - 2>&1 | grep -o "All:[0-9.]*"
ffmpeg -i $OPT -i original-demo.mp4 -lavfi psnr -f null - 2>&1 | grep -o "average:[0-9.]*"
python3 -c "
import re
v=[float(re.search(r'All:([\d.]+)',l).group(1)) for l in open('ssim-per-frame$SUF.log')]
print('ssim_min', min(v), 'at frame', v.index(min(v)))"
for f in original-demo.mp4 $OPT side-by-side-comparison$SUF.mp4; do echo "$f $(stat -c %s $f)"; done
