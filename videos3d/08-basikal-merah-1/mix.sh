#!/bin/sh
# Mix voice (lifted), horror score (ducked under voice) and SFX (not ducked), then loudnorm to -14 LUFS for TikTok.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]apad=whole_dur=100.5,highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=3,acompressor=threshold=-22dB:ratio=3.5:attack=5:release=90:makeup=2,volume=1.6,asplit=2[v][sc1];\
[1:a]atrim=0:100.5,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-3,volume=1.45,afade=t=in:d=0.2,afade=t=out:st=100.0:d=0.5[m];\
[m][sc1]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=300[md];\
[2:a]volume=1.9[s];\
[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a pcm_s16le mix.wav
