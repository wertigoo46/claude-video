#!/bin/sh
# Episod 6 mix: voice-forward, as in Episod 5. The voice is lifted, EQ'd for presence and compressed so every word carries on a phone
# speaker; the stinger's voice (voice_lokap.wav, matched -1.4 dB) comes in at 142.5 after TAMAT; the score (series cue + the comeback cue in the AGM) is ducked smoothly in sound.py; the hits sit under the voice; loudnorm -11.5 LUFS.
cd "$(dirname "$0")"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -i voice_lokap.wav -filter_complex "\
[3:a]aresample=48000,volume=0.85,adelay=142500|142500[v7];[0:a]aresample=48000,apad=whole_dur=153.0[v6];[v6][v7]amix=inputs=2:normalize=0:duration=first,volume=1.1,highpass=f=80,equalizer=f=200:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.2:g=5,equalizer=f=6500:t=q:w=1.5:g=1.5,acompressor=threshold=-26dB:ratio=5:attack=4:release=80:makeup=4,volume=3.7[v];\
[1:a]atrim=0:153.0,asetpts=PTS-STARTPTS,aresample=48000,equalizer=f=2500:t=q:w=1.5:g=-4,volume=0.8[m];\
[2:a]volume=1.4[s];\
[v][m][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-11.5:TP=-1.0:LRA=8" -ar 48000 -c:a pcm_s16le mix.wav
