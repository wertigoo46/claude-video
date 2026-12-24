#!/bin/sh
# Special Jumaat (Doa Nabi Sulaiman) mix: the voice leads, lifted and EQ'd for presence so every word carries on a phone speaker;
# the calm score sits underneath, gently ducked by the voice and near silent under the recitation (done in sound.py); loudnorm -11.5 LUFS.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]apad=whole_dur=93.6,volume=1.1,highpass=f=80,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.2:g=4.5,equalizer=f=6500:t=q:w=1.5:g=1.5,acompressor=threshold=-26dB:ratio=4.5:attack=4:release=90:makeup=4,volume=3.4,asplit=2[v][sc];\
[1:a]atrim=0:93.6,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-4,volume=1.3[m];\
[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=30:release=500[md];\
[2:a]volume=1.4[s];\
[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-11.5:TP=-1.0:LRA=8" -ar 48000 -c:a pcm_s16le mix.wav
