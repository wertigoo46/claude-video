#!/usr/bin/env bash
# TikTok upload master: mixes voice + background music (standard What If levels) and encodes
# 1080x1920, 30 fps CFR, H.264 High@4.2, 2-pass ~10 Mbps (max 14), yuv420p bt709, AAC 256k 48 kHz, faststart.
# TikTok always re-encodes; a clean, high-bitrate standard-format source gives the least visible loss.
# Voice is levelled first (loudnorm -15 LUFS, LRA 7) so it sits clearly above the music (-9.5 dB, ducked).
# Usage: tools/tiktok_encode.sh <render.mp4> <voice.wav> <music.mp3|-> "<Title>" <out-dir>
#   -> "<out-dir>/<Title>.mp4"
set -euo pipefail
video="$1"; voice="$2"; music="$3"; title="$4"; outdir="$5"
abs() { [ "$1" = "-" ] && echo - || echo "$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; }
video=$(abs "$video"); voice=$(abs "$voice"); music=$(abs "$music"); outdir=$(cd "$outdir" && pwd)
out="$outdir/$title.mp4"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")
fo=$(python3 -c "print(max(0, $dur - 1.7))")

if [ "$music" != "-" ]; then
  ffmpeg -y -v error -i "$voice" -stream_loop -1 -i "$music" -filter_complex \
    "[0:a]highpass=f=70,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,apad,atrim=0:$dur,asplit[v][sc];
     [1:a]atrim=0:$dur,asetpts=N/SR/TB,volume=-9.5dB,afade=t=in:d=1.0,afade=t=out:st=$fo:d=1.7[m];
     [m][sc]sidechaincompress=threshold=0.04:ratio=3:attack=30:release=400[md];
     [v][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" \
    -c:a pcm_s16le "$tmp/mix.wav"
else
  ffmpeg -y -v error -i "$voice" -af "apad,atrim=0:$dur,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" \
    -c:a pcm_s16le "$tmp/mix.wav"
fi

V=(-vf "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p" -c:v libx264 -preset slow -tune animation
   -profile:v high -level:v 4.2 -b:v 10M -maxrate 14M -bufsize 20M -g 30 -keyint_min 15
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
( cd "$tmp" && ffmpeg -y -v error -i "$video" "${V[@]}" -pass 1 -an -f mp4 /dev/null )
( cd "$tmp" && ffmpeg -y -v error -i "$video" -i "$tmp/mix.wav" -map 0:v -map 1:a "${V[@]}" -pass 2 \
    -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -metadata title="$title" -movflags +faststart "$out" )
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,bit_rate -show_entries format=duration,size \
  -of compact "$out"
