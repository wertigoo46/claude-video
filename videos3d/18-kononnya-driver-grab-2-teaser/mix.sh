#!/bin/sh
# Teaser mix: the voice up front (same chain as Episod 2), the score ducked under it, the trailer hits loud; -12 LUFS
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice_tz.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]apad=whole_dur=15.0,volume=1.64,highpass=f=80,equalizer=f=200:t=q:w=1:g=-1.5,equalizer=f=3000:t=q:w=1.2:g=4.5,acompressor=threshold=-28dB:ratio=5:attack=4:release=80:makeup=4,volume=3.2,asplit=2[v][sc1];\
[1:a]atrim=0:15.0,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-3,volume=0.95[m];\
[m][sc1]sidechaincompress=threshold=0.05:ratio=4:attack=15:release=300[md];\
[2:a]volume=1.6[s];\
[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-12:TP=-1.2:LRA=9" -ar 48000 -c:a pcm_s16le mix.wav
