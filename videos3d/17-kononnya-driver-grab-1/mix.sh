#!/bin/sh
# Mix: voice first and loud (source at -24.4 LUFS: lifted, EQ'd for presence and compressed so every line carries on a quiet phone speaker),
# the score sits well under it (sidechain-ducked hard while she speaks), SFX and the laughter clear but below the voice;
# loudnorm to -12 LUFS for a louder TikTok upload.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]apad=whole_dur=139.0,volume=1.64,highpass=f=80,equalizer=f=200:t=q:w=1:g=-1.5,equalizer=f=3000:t=q:w=1.2:g=4.5,acompressor=threshold=-28dB:ratio=5:attack=4:release=80:makeup=4,volume=3.2,asplit=2[v][sc1];\
[1:a]atrim=0:139.0,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-3,volume=0.85[m];\
[m][sc1]sidechaincompress=threshold=0.05:ratio=5:attack=15:release=350[md];\
[2:a]volume=1.7[s];\
[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-12:TP=-1.2:LRA=9" -ar 48000 -c:a pcm_s16le mix.wav
