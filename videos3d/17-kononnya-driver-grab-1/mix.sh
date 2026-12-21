#!/bin/sh
# Mix: voice lifted hard (source at -24.4 LUFS, lifted to match the Ponteng episodes, then compressed so whispers carry on a phone speaker),
# the cut score (clear, ducked under the voice), SFX loud and not ducked; loudnorm to -14 LUFS for TikTok.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]apad=whole_dur=139.0,volume=1.64,highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=3.5,acompressor=threshold=-26dB:ratio=4:attack=5:release=90:makeup=3,volume=2.6,asplit=2[v][sc1];\
[1:a]atrim=0:139.0,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-1.5,volume=1.3[m];\
[m][sc1]sidechaincompress=threshold=0.08:ratio=3:attack=20:release=300[md];\
[2:a]volume=2.1[s];\
[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a pcm_s16le mix.wav
