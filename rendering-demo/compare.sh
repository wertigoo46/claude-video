#!/bin/sh
# Compares original-demo.mp4 (A) and optimized-demo.mp4 (B): per-frame SSIM + PSNR logs, a labelled side-by-side
# (full frame, then the same 5.4 s at 2x zoom on the lamp / Rina / the table), a difference still. Reads only the two demo files.
cd "$(dirname "$0")"
F=/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf
ffmpeg -v error -i optimized-demo.mp4 -i original-demo.mp4 -lavfi "[0][1]ssim=stats_file=ssim-per-frame.log" -f null -
ffmpeg -v error -i optimized-demo.mp4 -i original-demo.mp4 -lavfi "[0][1]psnr=stats_file=psnr-per-frame.log" -f null -
LA="A  ORIGINAL   (SS 2, current pipeline)"; LB="B  OPTIMIZED   (SS 1.5, lens at output res, shadow culling)"
lab() { echo "drawbox=x=0:y=0:w=iw:h=92:color=black@0.62:t=fill,drawtext=fontfile=$F:text='$1':fontcolor=0xffd24a:fontsize=34:x=(w-tw)/2:y=30"; }
CROP="crop=540:960:480:330,scale=1080:1920:flags=neighbor"
ffmpeg -v error -y -i original-demo.mp4 -i optimized-demo.mp4 -filter_complex "\
[0:v]split[a0][a1];[1:v]split[b0][b1];\
[a0]$(lab "$LA")[fa];[b0]$(lab "$LB")[fb];[fa][fb]hstack,drawbox=x=1078:y=0:w=4:h=ih:color=white@0.8:t=fill[full];\
[a1]$CROP,$(lab "A  ORIGINAL   2x zoom")[za];[b1]$CROP,$(lab "B  OPTIMIZED   2x zoom")[zb];[za][zb]hstack,drawbox=x=1078:y=0:w=4:h=ih:color=white@0.8:t=fill[zoom];\
[full][zoom]concat=n=2:v=1:a=0,format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 16 -preset slow -r 30 -movflags +faststart side-by-side-comparison.mp4
# difference still at the middle frame, amplified x8 so even tiny changes show
ffmpeg -v error -y -ss 2.7 -i original-demo.mp4 -ss 2.7 -i optimized-demo.mp4 -filter_complex "[0][1]blend=all_mode=difference,curves=all='0/0 0.125/1 1/1',scale=540:-1" -frames:v 1 difference-x8.png
for f in original-demo.mp4 optimized-demo.mp4 side-by-side-comparison.mp4; do echo "$f $(stat -c %s $f) $(ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,nb_frames -of csv=p=0 $f)"; done
