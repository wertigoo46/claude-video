#!/bin/sh
# Episod 5 mix: the voice louder than Episod 4 (the user asked). The voice is lifted, EQ'd for presence and compressed so every word
# carries on a phone speaker, and sits clearly above the score (ducked smoothly in sound.py); loudnorm -10.5 LUFS.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]aresample=48000,apad=whole_dur=194.4,highpass=f=80,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.2:g=5,equalizer=f=6500:t=q:w=1.5:g=1.5,acompressor=threshold=-24dB:ratio=4:attack=4:release=80:makeup=4,volume=${VGAIN:-1.9}[v];\
[1:a]atrim=0:194.4,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-3,volume=${MGAIN:-0.9}[m];\
[2:a]volume=1.3[s];\
[v][m][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-10.5:TP=-1.0:LRA=8" -ar 48000 -c:a pcm_s16le mix.wav
