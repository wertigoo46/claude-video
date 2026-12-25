#!/bin/sh
# Episod 4 mix: voice-forward. The voice (source -19.6 LUFS) is lifted, EQ'd for presence and compressed so every word carries on a
# phone speaker; the score is already low and ducked smoothly in sound.py; the hits sit under the voice; loudnorm to -11.5 LUFS.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "\
[0:a]apad=whole_dur=150.3,volume=1.1,highpass=f=80,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.2:g=5,equalizer=f=6500:t=q:w=1.5:g=1.5,acompressor=threshold=-26dB:ratio=5:attack=4:release=80:makeup=4,volume=3.7[v];\
[1:a]atrim=0:150.3,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-4,volume=0.8[m];\
[2:a]volume=1.4[s];\
[v][m][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-11.5:TP=-1.0:LRA=8" -ar 48000 -c:a pcm_s16le mix.wav
